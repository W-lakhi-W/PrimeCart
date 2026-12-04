from rest_framework import serializers

from .models import Order, OrderItem, Product, SupportTicket


class ProductSerializer(serializers.ModelSerializer):
    discountPercentage = serializers.DecimalField(
        source="discount_percentage",
        max_digits=5,
        decimal_places=2,
    )

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "description",
            "category",
            "price",
            "discountPercentage",
            "rating",
            "stock",
            "brand",
            "thumbnail",
            "images",
            "featured",
            "trending",
        ]


class OrderItemInputSerializer(serializers.Serializer):
    id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    customer = serializers.DictField()
    products = OrderItemInputSerializer(many=True, allow_empty=False)

    def validate_customer(self, customer):
        required_fields = ("fullName", "email", "phone", "address")
        missing_fields = [
            field
            for field in required_fields
            if not str(customer.get(field, "")).strip()
        ]
        if missing_fields:
            raise serializers.ValidationError(
                {field: "This field is required." for field in missing_fields}
            )

        email_field = serializers.EmailField()
        try:
            customer["email"] = email_field.run_validation(customer["email"])
        except serializers.ValidationError as exc:
            raise serializers.ValidationError({"email": exc.detail}) from exc

        return {
            "fullName": str(customer["fullName"]).strip(),
            "email": customer["email"],
            "phone": str(customer["phone"]).strip(),
            "address": str(customer["address"]).strip(),
        }

    def validate_products(self, products):
        product_ids = [item["id"] for item in products]
        if len(product_ids) != len(set(product_ids)):
            raise serializers.ValidationError(
                "A product may only appear once in an order."
            )
        return products


class OrderItemSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source="product_id", read_only=True)
    title = serializers.CharField(source="product.title", read_only=True)
    description = serializers.CharField(
        source="product.description",
        read_only=True,
    )
    category = serializers.CharField(source="product.category", read_only=True)
    price = serializers.DecimalField(
        source="unit_price",
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )
    discountPercentage = serializers.DecimalField(
        source="product.discount_percentage",
        max_digits=5,
        decimal_places=2,
        read_only=True,
    )
    rating = serializers.DecimalField(
        source="product.rating",
        max_digits=4,
        decimal_places=2,
        read_only=True,
    )
    stock = serializers.IntegerField(source="product.stock", read_only=True)
    brand = serializers.CharField(source="product.brand", read_only=True)
    thumbnail = serializers.CharField(
        source="product.thumbnail",
        read_only=True,
    )
    images = serializers.ListField(
        source="product.images",
        child=serializers.CharField(),
        read_only=True,
    )

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "title",
            "description",
            "category",
            "price",
            "discountPercentage",
            "rating",
            "stock",
            "brand",
            "thumbnail",
            "images",
            "quantity",
        ]


class OrderSerializer(serializers.ModelSerializer):
    orderId = serializers.CharField(source="order_code", read_only=True)
    orderDate = serializers.SerializerMethodField()
    customer = serializers.SerializerMethodField()
    products = OrderItemSerializer(source="items", many=True, read_only=True)
    totalItems = serializers.SerializerMethodField()
    paymentStatus = serializers.CharField(
        source="payment_status",
        read_only=True,
    )

    class Meta:
        model = Order
        fields = [
            "orderId",
            "orderDate",
            "customer",
            "products",
            "totalItems",
            "subtotal",
            "shipping",
            "total",
            "paymentStatus",
            "status",
        ]

    def get_orderDate(self, order):
        return order.created_at.date()

    def get_customer(self, order):
        return {
            "fullName": order.full_name,
            "email": order.email,
            "phone": order.phone,
            "address": order.address,
        }

    def get_totalItems(self, order):
        return sum(item.quantity for item in order.items.all())


class SupportTicketCreateSerializer(serializers.ModelSerializer):
    orderId = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    class Meta:
        model = SupportTicket
        fields = ["subject", "message", "orderId"]

    def validate_orderId(self, order_id):
        if not order_id:
            return None
        try:
            order = Order.objects.get(
                order_code=order_id,
                user=self.context["request"].user,
            )
        except Order.DoesNotExist as exc:
            raise serializers.ValidationError(
                "The order was not found on your account."
            ) from exc
        return order

    def create(self, validated_data):
        order = validated_data.pop("orderId", None)
        return SupportTicket.objects.create(
            user=self.context["request"].user,
            order=order,
            **validated_data,
        )


class UserSupportTicketSerializer(serializers.ModelSerializer):
    orderId = serializers.CharField(
        source="order.order_code",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = SupportTicket
        fields = ["id", "subject", "message", "orderId", "status", "created_at"]


class AdminSupportTicketSerializer(serializers.ModelSerializer):
    userName = serializers.SerializerMethodField()
    userEmail = serializers.EmailField(source="user.email", read_only=True)
    orderId = serializers.CharField(
        source="order.order_code",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = SupportTicket
        fields = [
            "id",
            "subject",
            "message",
            "status",
            "created_at",
            "updated_at",
            "userName",
            "userEmail",
            "orderId",
        ]
        read_only_fields = fields

    def get_userName(self, ticket):
        return ticket.user.get_full_name() or ticket.user.email
