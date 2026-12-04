import uuid
from decimal import Decimal

from django.db import transaction
from django.db.models import F, Q
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order, OrderItem, Product
from .serializers import (
    OrderCreateSerializer,
    OrderSerializer,
    ProductSerializer,
)


class ProductListView(APIView):
    def get(self, request):
        products = Product.objects.all()

        search = request.query_params.get("q", "").strip()
        category = request.query_params.get("category", "").strip()
        ordering = request.query_params.get("sort", "").strip()

        if search:
            products = products.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(brand__icontains=search)
            )
        if category and category.lower() != "all":
            products = products.filter(category__iexact=category)
        if request.query_params.get("featured", "").lower() == "true":
            products = products.filter(featured=True)
        if request.query_params.get("trending", "").lower() == "true":
            products = products.filter(trending=True).order_by("-rating")

        ordering_fields = {
            "price": "price",
            "rating": "rating",
            "title": "title",
        }
        if ordering:
            descending = ordering.startswith("-")
            field = ordering[1:] if descending else ordering
            if field not in ordering_fields:
                raise ValidationError(
                    {"sort": "Use price, rating, title, or prefix with '-'."}
                )
            products = products.order_by(
                f"{'-' if descending else ''}{ordering_fields[field]}"
            )

        try:
            limit = int(request.query_params.get("limit", 30))
            skip = int(request.query_params.get("skip", 0))
        except ValueError as exc:
            raise ValidationError(
                {"limit": "limit and skip must be integers."}
            ) from exc

        if limit < 1 or skip < 0:
            raise ValidationError(
                {"limit": "limit must be positive and skip cannot be negative."}
            )

        total = products.count()
        page = products[skip : skip + min(limit, 100)]
        return Response(
            {
                "products": ProductSerializer(page, many=True).data,
                "total": total,
                "skip": skip,
                "limit": min(limit, 100),
            }
        )


class ProductDetailView(APIView):
    def get(self, request, product_id):
        try:
            product = Product.objects.get(pk=product_id)
        except (Product.DoesNotExist, ValueError):
            return Response(
                {"detail": "Product not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(ProductSerializer(product).data)


class CategoryListView(APIView):
    def get(self, request):
        categories = (
            Product.objects.order_by()
            .values_list("category", flat=True)
            .distinct()
        )
        return Response(list(categories))


class OrderCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = (
            Order.objects.filter(user=request.user)
            .prefetch_related("items__product")
        )
        return Response(OrderSerializer(orders, many=True).data)

    @transaction.atomic
    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        requested_items = data["products"]
        products = {
            product.id: product
            for product in Product.objects.select_for_update().filter(
                id__in=[item["id"] for item in requested_items]
            )
        }

        missing_ids = [
            item["id"] for item in requested_items if item["id"] not in products
        ]
        if missing_ids:
            raise ValidationError(
                {"products": f"Unknown product IDs: {missing_ids}."}
            )

        for item in requested_items:
            product = products[item["id"]]
            if product.stock < item["quantity"]:
                raise ValidationError(
                    {
                        "products": (
                            f"Not enough stock for product {product.id} "
                            f"({product.title})."
                        )
                    }
                )

        subtotal = sum(
            (
                products[item["id"]].price * item["quantity"]
                for item in requested_items
            ),
            Decimal("0.00"),
        )
        shipping = Decimal("10.00") if subtotal > 0 else Decimal("0.00")
        customer = data["customer"]
        order = Order.objects.create(
            order_code=f"NV-{uuid.uuid4().hex[:16].upper()}",
            user=request.user,
            full_name=customer["fullName"],
            email=customer["email"],
            phone=customer["phone"],
            address=customer["address"],
            subtotal=subtotal,
            shipping=shipping,
            total=subtotal + shipping,
        )

        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    product=products[item["id"]],
                    quantity=item["quantity"],
                    unit_price=products[item["id"]].price,
                )
                for item in requested_items
            ]
        )
        for item in requested_items:
            Product.objects.filter(pk=item["id"]).update(
                stock=F("stock") - item["quantity"]
            )

        for product in products.values():
            product.refresh_from_db(fields=["stock"])

        order.refresh_from_db()
        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_order(self, request, order_code, lock=False):
        try:
            orders = Order.objects.prefetch_related("items__product")
            if lock:
                orders = orders.select_for_update()
            return orders.get(
                order_code=order_code,
                user=request.user,
            )
        except Order.DoesNotExist:
            return None

    def get(self, request, order_code):
        order = self.get_order(request, order_code)
        if order is None:
            return Response(
                {"detail": "Order not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(OrderSerializer(order).data)

    @transaction.atomic
    def patch(self, request, order_code):
        order = self.get_order(request, order_code, lock=True)
        if order is None:
            return Response(
                {"detail": "Order not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        if order.status != Order.Status.PLACED:
            raise ValidationError(
                {"status": "Only newly placed orders can be cancelled."}
            )
        order.status = Order.Status.CANCELLED
        order.save(update_fields=["status"])
        for item in order.items.all():
            Product.objects.filter(pk=item.product_id).update(
                stock=F("stock") + item.quantity
            )
        return Response(OrderSerializer(order).data)
