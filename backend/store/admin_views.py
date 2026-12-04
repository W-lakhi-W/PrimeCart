from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Count, F, Sum
from django.db.models.deletion import ProtectedError
from django.db.models.functions import TruncMonth
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, serializers, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order, Product, SupportTicket
from .serializers import (
    AdminSupportTicketSerializer,
    OrderSerializer,
    ProductSerializer,
    SupportTicketCreateSerializer,
    UserSupportTicketSerializer,
)


class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        active_orders = Order.objects.exclude(status=Order.Status.CANCELLED)
        today = timezone.localdate()
        month_index = today.year * 12 + today.month - 1
        revenue_months = [
            date((month_index - offset) // 12, (month_index - offset) % 12 + 1, 1)
            for offset in range(5, -1, -1)
        ]
        monthly_revenue = {
            entry["month"].strftime("%Y-%m"): entry["revenue"]
            for entry in active_orders.filter(
                created_at__date__gte=revenue_months[0]
            )
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(revenue=Sum("total"))
        }
        order_status_counts = {
            entry["status"]: entry["count"]
            for entry in Order.objects.values("status").annotate(count=Count("id"))
        }

        return Response(
            {
                "productCount": Product.objects.count(),
                "customerCount": get_user_model().objects.filter(
                    is_staff=False
                ).count(),
                "orderCount": Order.objects.count(),
                "openTicketCount": SupportTicket.objects.exclude(
                    status=SupportTicket.Status.RESOLVED
                ).count(),
                "lowStockCount": Product.objects.filter(stock__lte=5).count(),
                "salesTotal": active_orders.aggregate(
                    total=Sum("total")
                )["total"]
                or Decimal("0.00"),
                "orderStatusDistribution": [
                    {
                        "status": value,
                        "count": order_status_counts.get(value, 0),
                    }
                    for value, _label in Order.Status.choices
                ],
                "revenueOverview": [
                    {
                        "month": month.strftime("%Y-%m"),
                        "label": month.strftime("%b"),
                        "revenue": monthly_revenue.get(
                            month.strftime("%Y-%m"), Decimal("0.00")
                        ),
                    }
                    for month in revenue_months
                ],
                "recentOrders": OrderSerializer(
                    Order.objects.prefetch_related("items__product")[:6],
                    many=True,
                ).data,
            }
        )


class AdminProductListCreateView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        products = Product.objects.all()
        search = request.query_params.get("q", "").strip()
        if search:
            products = products.filter(title__icontains=search)
        return Response(ProductSerializer(products, many=True).data)

    def post(self, request):
        serializer = ProductSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_url_kwarg = "product_id"

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError as exc:
            raise ValidationError(
                {"detail": "Products in existing orders cannot be deleted."}
            ) from exc


class AdminOrderListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        orders = Order.objects.prefetch_related("items__product")
        status_filter = request.query_params.get("status")
        if status_filter:
            orders = orders.filter(status=status_filter)
        return Response(OrderSerializer(orders, many=True).data)


class AdminOrderDetailView(APIView):
    permission_classes = [IsAdminUser]

    @transaction.atomic
    def patch(self, request, order_code):
        order = get_object_or_404(
            Order.objects.select_for_update().prefetch_related("items"),
            order_code=order_code,
        )
        new_status = request.data.get("status")
        valid_statuses = {choice for choice, _ in Order.Status.choices}
        if new_status not in valid_statuses:
            raise ValidationError(
                {"status": f"Choose one of: {', '.join(sorted(valid_statuses))}."}
            )
        if order.status == Order.Status.CANCELLED and new_status != order.status:
            raise ValidationError(
                {"status": "Cancelled orders cannot be reopened."}
            )
        progression = [
            Order.Status.PLACED,
            Order.Status.PACKED,
            Order.Status.SHIPPED,
            Order.Status.OUT_FOR_DELIVERY,
            Order.Status.DELIVERED,
        ]
        if (
            new_status != Order.Status.CANCELLED
            and order.status in progression
            and progression.index(new_status) < progression.index(order.status)
        ):
            raise ValidationError(
                {"status": "Order status cannot move backwards."}
            )
        if (
            new_status == Order.Status.CANCELLED
            and order.status == Order.Status.DELIVERED
        ):
            raise ValidationError(
                {"status": "Delivered orders cannot be cancelled."}
            )
        if order.status != Order.Status.CANCELLED and new_status == Order.Status.CANCELLED:
            for item in order.items.all():
                Product.objects.filter(pk=item.product_id).update(
                    stock=F("stock") + item.quantity
                )
        order.status = new_status
        order.save(update_fields=["status"])
        order.refresh_from_db()
        return Response(
            OrderSerializer(
                order,
                context={"request": request},
            ).data
        )


class AdminCustomerListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        user_model = get_user_model()
        customers = (
            user_model.objects.filter(is_staff=False)
            .annotate(order_count=Count("orders"))
            .order_by("-date_joined")
        )
        search = request.query_params.get("q", "").strip()
        if search:
            customers = customers.filter(email__icontains=search)
        return Response(
            [
                {
                    "id": customer.pk,
                    "fullName": customer.get_full_name() or customer.email,
                    "email": customer.email,
                    "dateJoined": customer.date_joined,
                    "orderCount": customer.order_count,
                    "isActive": customer.is_active,
                }
                for customer in customers
            ]
        )


class AdminCustomerDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, customer_id):
        is_active = request.data.get("isActive")
        if not isinstance(is_active, bool):
            raise ValidationError({"isActive": "A boolean value is required."})

        customer = get_object_or_404(
            get_user_model().objects.filter(is_staff=False),
            pk=customer_id,
        )
        customer.is_active = is_active
        customer.save(update_fields=["is_active"])
        return Response({"id": customer.pk, "isActive": customer.is_active})


class UserSupportTicketListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = SupportTicketCreateSerializer

    def get_serializer_class(self):
        if self.request.method == "GET":
            return UserSupportTicketSerializer
        return super().get_serializer_class()

    def get_queryset(self):
        return SupportTicket.objects.filter(user=self.request.user).select_related(
            "order"
        )

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "request": self.request}


class AdminSupportTicketListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        tickets = SupportTicket.objects.select_related("user", "order")
        status_filter = request.query_params.get("status")
        if status_filter:
            tickets = tickets.filter(status=status_filter)
        return Response(AdminSupportTicketSerializer(tickets, many=True).data)


class AdminSupportTicketDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, ticket_id):
        ticket = get_object_or_404(SupportTicket, pk=ticket_id)
        serializer = serializers.ChoiceField(
            choices=SupportTicket.Status.choices
        )
        ticket_status = serializer.run_validation(
            request.data.get("status")
        )
        ticket.status = ticket_status
        ticket.save(update_fields=["status", "updated_at"])
        return Response(AdminSupportTicketSerializer(ticket).data)
