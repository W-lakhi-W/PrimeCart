from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Order, OrderItem, Product, SupportTicket


class StoreApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="buyer@example.com",
            email="buyer@example.com",
            password="SecurePass!2026",
            first_name="Test Buyer",
        )
        self.product = Product.objects.create(
            title="Demo item",
            description="An item for API tests",
            category="demo",
            price=Decimal("25.50"),
            discount_percentage=Decimal("10.00"),
            rating=Decimal("4.50"),
            stock=5,
            brand="Nova",
            thumbnail="https://example.com/item.png",
            images=["https://example.com/item.png"],
        )

    def test_product_list_matches_frontend_payload(self):
        response = self.client.get(reverse("product-list"), {"limit": 8})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["total"], 1)
        self.assertEqual(response.data["products"][0]["id"], self.product.id)
        self.assertEqual(
            response.data["products"][0]["discountPercentage"],
            "10.00",
        )

    def test_cors_allows_local_frontend_on_alternate_vite_port(self):
        response = self.client.options(
            reverse("product-list"),
            HTTP_ORIGIN="http://localhost:5174",
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="GET",
        )

        self.assertEqual(
            response.headers.get("Access-Control-Allow-Origin"),
            "http://localhost:5174",
        )

    def test_cors_does_not_allow_unconfigured_external_origins(self):
        response = self.client.get(
            reverse("product-list"),
            HTTP_ORIGIN="https://untrusted.example",
        )

        self.assertIsNone(response.headers.get("Access-Control-Allow-Origin"))

    def test_order_uses_database_price_and_decrements_stock(self):
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("order-create"),
            {
                "customer": {
                    "fullName": "Test Buyer",
                    "email": "buyer@example.com",
                    "phone": "1234567890",
                    "address": "1 Demo Street",
                },
                "products": [{"id": self.product.id, "quantity": 2}],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["subtotal"], "51.00")
        self.assertEqual(response.data["shipping"], "10.00")
        self.assertEqual(response.data["total"], "61.00")
        self.assertEqual(response.data["products"][0]["price"], "25.50")
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 3)
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(OrderItem.objects.count(), 1)

    def test_order_rejects_insufficient_stock_without_writing(self):
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("order-create"),
            {
                "customer": {
                    "fullName": "Test Buyer",
                    "email": "buyer@example.com",
                    "phone": "1234567890",
                    "address": "1 Demo Street",
                },
                "products": [{"id": self.product.id, "quantity": 6}],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)
    def test_order_rejects_invalid_email(self):
        self.client.force_authenticate(self.user)
        response = self.client.post(
            reverse("order-create"),
            {
                "customer": {
                    "fullName": "Test Buyer",
                    "email": "not-an-email",
                    "phone": "1234567890",
                    "address": "1 Demo Street",
                },
                "products": [{"id": self.product.id, "quantity": 1}],
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)

    def test_orders_require_authentication(self):
        response = self.client.get(reverse("order-create"))

        self.assertEqual(response.status_code, 401)

    def test_signup_login_and_current_user(self):
        signup = self.client.post(
            reverse("auth-signup"),
            {
                "fullName": "New Shopper",
                "email": "new@example.com",
                "password": "ShopperPass!2026",
            },
            format="json",
        )

        self.assertEqual(signup.status_code, 201)
        self.assertIn("access", signup.data)
        self.assertIn("refresh", signup.data)
        self.assertEqual(signup.data["user"]["fullName"], "New Shopper")
        self.assertFalse(signup.data["user"]["isStaff"])

        login = self.client.post(
            reverse("auth-login"),
            {"email": "new@example.com", "password": "ShopperPass!2026"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {login.data['access']}"
        )
        profile = self.client.get(reverse("auth-me"))
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.data["email"], "new@example.com")

    def test_login_authenticates_matching_account_when_email_is_duplicated(self):
        duplicate_user = get_user_model().objects.create_user(
            username="buyer-alias@example.com",
            email="BUYER@example.com",
            password="SecondBuyerPass!2026",
        )

        response = self.client.post(
            reverse("auth-login"),
            {
                "email": "buyer@example.com",
                "password": "SecondBuyerPass!2026",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["id"], duplicate_user.pk)

    def test_logout_blacklists_refresh_token(self):
        signup = self.client.post(
            reverse("auth-signup"),
            {
                "fullName": "Token User",
                "email": "token@example.com",
                "password": "TokenUserPass!2026",
            },
            format="json",
        )
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {signup.data['access']}"
        )

        logout = self.client.post(
            reverse("auth-logout"),
            {"refresh": signup.data["refresh"]},
            format="json",
        )
        refresh = self.client.post(
            reverse("auth-refresh"),
            {"refresh": signup.data["refresh"]},
            format="json",
        )

        self.assertEqual(logout.status_code, 205)
        self.assertEqual(refresh.status_code, 401)

    def test_user_can_only_access_their_own_orders(self):
        self.client.force_authenticate(self.user)
        create_response = self.client.post(
            reverse("order-create"),
            {
                "customer": {
                    "fullName": "Test Buyer",
                    "email": "buyer@example.com",
                    "phone": "1234567890",
                    "address": "1 Demo Street",
                },
                "products": [{"id": self.product.id, "quantity": 1}],
            },
            format="json",
        )
        order_code = create_response.data["orderId"]

        other_user = get_user_model().objects.create_user(
            username="other@example.com",
            email="other@example.com",
            password="OtherPass!2026",
        )
        self.client.force_authenticate(other_user)
        response = self.client.get(
            reverse("order-detail", kwargs={"order_code": order_code})
        )

        self.assertEqual(response.status_code, 404)

    def test_cancelling_order_restores_inventory(self):
        self.client.force_authenticate(self.user)
        create_response = self.client.post(
            reverse("order-create"),
            {
                "customer": {
                    "fullName": "Test Buyer",
                    "email": "buyer@example.com",
                    "phone": "1234567890",
                    "address": "1 Demo Street",
                },
                "products": [{"id": self.product.id, "quantity": 2}],
            },
            format="json",
        )
        response = self.client.patch(
            reverse(
                "order-detail",
                kwargs={"order_code": create_response.data["orderId"]},
            ),
            {},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "Cancelled")
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

    def test_staff_can_manage_products_and_homepage_placement(self):
        admin = get_user_model().objects.create_user(
            username="admin@example.com",
            email="admin@example.com",
            password="AdminPass!2026",
            is_staff=True,
        )
        self.client.force_authenticate(admin)
        response = self.client.patch(
            reverse(
                "admin-product-detail",
                kwargs={"product_id": self.product.id},
            ),
            {"featured": True, "trending": True},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["featured"])
        self.assertTrue(response.data["trending"])

        featured = self.client.get(
            reverse("product-list"),
            {"featured": "true"},
        )
        self.assertEqual(featured.data["total"], 1)

    def test_staff_can_activate_and_deactivate_customers(self):
        admin = get_user_model().objects.create_user(
            username="customer-admin@example.com",
            email="customer-admin@example.com",
            password="CustomerAdminPass!2026",
            is_staff=True,
        )
        self.client.force_authenticate(admin)
        url = reverse(
            "admin-customer-detail",
            kwargs={"customer_id": self.user.pk},
        )

        for is_active in (False, True):
            response = self.client.patch(
                url,
                {"isActive": is_active},
                format="json",
            )

            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data["isActive"], is_active)
            self.user.refresh_from_db()
            self.assertEqual(self.user.is_active, is_active)

    def test_customer_activation_requires_staff_and_boolean_value(self):
        url = reverse(
            "admin-customer-detail",
            kwargs={"customer_id": self.user.pk},
        )
        self.client.force_authenticate(self.user)
        unauthorized = self.client.patch(
            url,
            {"isActive": False},
            format="json",
        )
        self.assertEqual(unauthorized.status_code, 403)

        admin = get_user_model().objects.create_user(
            username="customer-admin-validation@example.com",
            email="customer-admin-validation@example.com",
            password="CustomerAdminPass!2026",
            is_staff=True,
        )
        self.client.force_authenticate(admin)
        invalid = self.client.patch(
            url,
            {"isActive": "false"},
            format="json",
        )
        self.assertEqual(invalid.status_code, 400)

    def test_staff_cancelling_order_restores_inventory(self):
        self.client.force_authenticate(self.user)
        order = self.client.post(
            reverse("order-create"),
            {
                "customer": {
                    "fullName": "Test Buyer",
                    "email": "buyer@example.com",
                    "phone": "1234567890",
                    "address": "1 Demo Street",
                },
                "products": [{"id": self.product.id, "quantity": 2}],
            },
            format="json",
        )
        admin = get_user_model().objects.create_user(
            username="fulfillment@example.com",
            email="fulfillment@example.com",
            password="FulfillmentPass!2026",
            is_staff=True,
        )
        self.client.force_authenticate(admin)

        response = self.client.patch(
            reverse(
                "admin-order-detail",
                kwargs={"order_code": order.data["orderId"]},
            ),
            {"status": "Cancelled"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 5)

    def test_regular_customer_cannot_access_admin_api(self):
        self.client.force_authenticate(self.user)

        response = self.client.get(reverse("admin-dashboard"))

        self.assertEqual(response.status_code, 403)

    def test_staff_dashboard_includes_order_and_revenue_chart_data(self):
        self.client.force_authenticate(self.user)
        order_payload = {
            "customer": {
                "fullName": "Test Buyer",
                "email": "buyer@example.com",
                "phone": "1234567890",
                "address": "1 Demo Street",
            },
            "products": [{"id": self.product.id, "quantity": 1}],
        }
        packed_order = self.client.post(
            reverse("order-create"),
            order_payload,
            format="json",
        )
        cancelled_order = self.client.post(
            reverse("order-create"),
            order_payload,
            format="json",
        )
        self.assertEqual(packed_order.status_code, 201)
        self.assertEqual(cancelled_order.status_code, 201)
        Order.objects.filter(order_code=packed_order.data["orderId"]).update(
            status=Order.Status.PACKED
        )
        Order.objects.filter(order_code=cancelled_order.data["orderId"]).update(
            status=Order.Status.CANCELLED
        )

        admin = get_user_model().objects.create_user(
            username="dashboard@example.com",
            email="dashboard@example.com",
            password="DashboardPass!2026",
            is_staff=True,
        )
        self.client.force_authenticate(admin)
        response = self.client.get(reverse("admin-dashboard"))

        self.assertEqual(response.status_code, 200)
        status_counts = {
            entry["status"]: entry["count"]
            for entry in response.data["orderStatusDistribution"]
        }
        self.assertEqual(status_counts[Order.Status.PACKED], 1)
        self.assertEqual(status_counts[Order.Status.CANCELLED], 1)
        self.assertEqual(len(response.data["revenueOverview"]), 6)
        current_month = timezone.localdate().strftime("%Y-%m")
        current_month_revenue = next(
            entry
            for entry in response.data["revenueOverview"]
            if entry["month"] == current_month
        )
        self.assertEqual(current_month_revenue["revenue"], Decimal("35.50"))

    def test_customer_ticket_can_be_managed_by_staff(self):
        self.client.force_authenticate(self.user)
        create_response = self.client.post(
            reverse("support-tickets"),
            {
                "subject": "Delivery question",
                "message": "Can you provide an update on this delivery?",
            },
            format="json",
        )
        self.assertEqual(create_response.status_code, 201)
        user_tickets = self.client.get(reverse("support-tickets"))
        self.assertEqual(user_tickets.status_code, 200)
        self.assertEqual(user_tickets.data[0]["subject"], "Delivery question")

        admin = get_user_model().objects.create_user(
            username="support@example.com",
            email="support@example.com",
            password="SupportPass!2026",
            is_staff=True,
        )
        self.client.force_authenticate(admin)
        tickets = self.client.get(reverse("admin-tickets"))
        ticket_id = tickets.data[0]["id"]
        response = self.client.patch(
            reverse("admin-ticket-detail", kwargs={"ticket_id": ticket_id}),
            {"status": "In Progress"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "In Progress")


class DemoDataCommandTests(APITestCase):
    def test_seed_demo_data_creates_products_when_catalog_is_empty(self):
        def import_catalog(command_name, verbosity):
            self.assertEqual(command_name, "import_products")
            for product_id in range(1, 10):
                thumbnail = f"https://images.example.test/{product_id}.jpg"
                Product.objects.update_or_create(
                    id=product_id,
                    defaults={
                        "title": f"Imported product {product_id}",
                        "category": "demo",
                        "price": Decimal("10.00"),
                        "stock": 10,
                        "thumbnail": thumbnail,
                        "images": [thumbnail],
                    },
                )

        with patch(
            "store.management.commands.seed_demo_data.call_command",
            side_effect=import_catalog,
        ) as importer:
            call_command("seed_demo_data", verbosity=0)
            call_command("seed_demo_data", verbosity=0)

        self.assertEqual(importer.call_count, 1)
        self.assertEqual(Product.objects.count(), 9)
        self.assertFalse(
            Product.objects.filter(
                thumbnail__startswith="https://placehold.co/"
            ).exists()
        )
        self.assertEqual(OrderItem.objects.count(), 9)
        self.assertEqual(
            Order.objects.filter(order_code__startswith="DEMO-").count(),
            5,
        )
        self.assertEqual(
            SupportTicket.objects.filter(
                user__email__endswith="@example.test"
            ).count(),
            4,
        )

    def test_seed_demo_data_refreshes_placeholder_product_images(self):
        for product_id in range(1, 10):
            Product.objects.create(
                title=f"Demo placeholder {product_id}",
                category="demo",
                price=Decimal("10.00"),
                stock=10,
                brand="PrimeCart Demo",
                thumbnail=(
                    "https://placehold.co/600x600/png?text=PrimeCart+Product"
                ),
            )

        def refresh_catalog(command_name, verbosity):
            self.assertEqual(command_name, "import_products")
            for product in Product.objects.all():
                thumbnail = f"https://images.example.test/{product.pk}.jpg"
                Product.objects.filter(pk=product.pk).update(
                    brand="Imported Catalog",
                    thumbnail=thumbnail,
                    images=[thumbnail],
                )

        with patch(
            "store.management.commands.seed_demo_data.call_command",
            side_effect=refresh_catalog,
        ) as importer:
            call_command("seed_demo_data", verbosity=0)

        importer.assert_called_once_with("import_products", verbosity=0)
        self.assertFalse(
            Product.objects.filter(
                thumbnail__startswith="https://placehold.co/"
            ).exists()
        )
        self.assertEqual(
            Order.objects.filter(order_code__startswith="DEMO-").count(),
            5,
        )

    def test_seed_demo_data_is_repeatable(self):
        for index in range(9):
            Product.objects.create(
                title=f"Seed product {index}",
                category="demo",
                price=Decimal("10.00"),
                stock=10,
            )

        call_command("seed_demo_data", verbosity=0)
        call_command("seed_demo_data", verbosity=0)

        self.assertEqual(
            get_user_model().objects.filter(
                email__endswith="@example.test"
            ).count(),
            3,
        )
        self.assertEqual(
            Order.objects.filter(order_code__startswith="DEMO-").count(),
            5,
        )
        self.assertEqual(
            SupportTicket.objects.filter(
                user__email__endswith="@example.test"
            ).count(),
            4,
        )
        demo_users = get_user_model().objects.filter(
            email__endswith="@example.test"
        )
        self.assertTrue(all(not user.has_usable_password() for user in demo_users))
