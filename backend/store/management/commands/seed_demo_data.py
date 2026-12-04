from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from store.models import Order, OrderItem, Product, SupportTicket


CUSTOMERS = [
    ("alex.demo@example.test", "Alex", "Morgan", "555-0101"),
    ("jamie.demo@example.test", "Jamie", "Rivera", "555-0102"),
    ("taylor.demo@example.test", "Taylor", "Chen", "555-0103"),
]

ORDER_DATA = [
    ("DEMO-0001", 0, "Delivered", 8, [(0, 1), (1, 1)]),
    ("DEMO-0002", 1, "Shipped", 3, [(2, 1), (3, 1)]),
    ("DEMO-0003", 2, "Order Placed", 1, [(4, 2)]),
    ("DEMO-0004", 0, "Cancelled", 12, [(5, 1), (6, 1)]),
    ("DEMO-0005", 1, "Packed", 5, [(7, 1), (8, 2)]),
]

TICKET_DATA = [
    (
        0,
        "Delivery status",
        "Could you share the latest delivery estimate for my order?",
        SupportTicket.Status.OPEN,
        "DEMO-0002",
    ),
    (
        1,
        "Product information",
        "I would like some more information about the materials used.",
        SupportTicket.Status.IN_PROGRESS,
        None,
    ),
    (
        2,
        "Order change",
        "Please help me update the delivery instructions for this order.",
        SupportTicket.Status.OPEN,
        "DEMO-0003",
    ),
    (
        0,
        "Return request",
        "I received help with my return. Thank you!",
        SupportTicket.Status.RESOLVED,
        "DEMO-0001",
    ),
]


class Command(BaseCommand):
    help = (
        "Ensure the product catalog, then create demo customers, orders, "
        "and support tickets."
    )

    def handle(self, *args, **options):
        products = list(Product.objects.order_by("id")[:9])
        has_placeholder_images = Product.objects.filter(
            brand="PrimeCart Demo",
            thumbnail__startswith=(
                "https://placehold.co/600x600/png?text=PrimeCart+"
            ),
        ).exists()
        if len(products) < 9 or has_placeholder_images:
            call_command("import_products", verbosity=options["verbosity"])
            products = list(Product.objects.order_by("id")[:9])
        if len(products) < 9:
            raise CommandError(
                "The product import must provide at least 9 products "
                "before demo orders can be seeded."
            )

        self._seed_related_data(products)

    @transaction.atomic
    def _seed_related_data(self, products):
        user_model = get_user_model()
        customers = []
        for email, first_name, last_name, phone in CUSTOMERS:
            user, created = user_model.objects.get_or_create(
                username=email,
                defaults={
                    "email": email,
                    "first_name": first_name,
                    "last_name": last_name,
                },
            )
            if created:
                user.set_unusable_password()
                user.save(update_fields=["password"])
            customers.append((user, phone))

        demo_orders = {}
        created_orders = 0
        for code, customer_index, order_status, age_days, line_items in ORDER_DATA:
            user, phone = customers[customer_index]
            items = [
                (products[product_index], quantity)
                for product_index, quantity in line_items
            ]
            subtotal = sum(
                (product.price * quantity for product, quantity in items),
                Decimal("0.00"),
            )
            shipping = Decimal("10.00")
            order, created = Order.objects.get_or_create(
                order_code=code,
                defaults={
                    "user": user,
                    "full_name": user.get_full_name(),
                    "email": user.email,
                    "phone": phone,
                    "address": f"{100 + customer_index} Market Street, Demo City",
                    "subtotal": subtotal,
                    "shipping": shipping,
                    "total": subtotal + shipping,
                    "payment_status": {
                        "Order Placed": "Cash On Delivery",
                        "Packed": "Cash On Delivery",
                        "Shipped": "Cash On Delivery",
                        "Delivered": "Paid",
                        "Cancelled": "Refunded",
                    }[order_status],
                    "status": order_status,
                },
            )
            if created:
                created_orders += 1
                OrderItem.objects.bulk_create(
                    [
                        OrderItem(
                            order=order,
                            product=product,
                            quantity=quantity,
                            unit_price=product.price,
                        )
                        for product, quantity in items
                    ]
                )
                Order.objects.filter(pk=order.pk).update(
                    created_at=timezone.now() - timedelta(days=age_days)
                )
            demo_orders[code] = order

        created_tickets = 0
        for customer_index, subject, message, ticket_status, order_code in TICKET_DATA:
            user, _ = customers[customer_index]
            _, created = SupportTicket.objects.get_or_create(
                user=user,
                subject=subject,
                defaults={
                    "message": message,
                    "status": ticket_status,
                    "order": demo_orders.get(order_code),
                },
            )
            created_tickets += int(created)

        self.stdout.write(
            self.style.SUCCESS(
                f"Demo data ready: {Product.objects.count()} products, "
                f"{len(customers)} customers, {Order.objects.filter(order_code__startswith='DEMO-').count()} demo orders, "
                f"{SupportTicket.objects.filter(user__email__endswith='@example.test').count()} demo tickets "
                f"({created_orders} orders and {created_tickets} tickets added)."
            )
        )
