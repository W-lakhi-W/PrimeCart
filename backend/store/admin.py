from django.contrib import admin

from .models import Order, OrderItem, Product, SupportTicket


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "category", "price", "stock")
    list_filter = ("category",)
    search_fields = ("title", "brand", "description")


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "quantity", "unit_price")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_code", "full_name", "email", "total", "status")
    list_filter = ("status", "payment_status", "created_at")
    search_fields = ("order_code", "full_name", "email")
    readonly_fields = (
        "order_code",
        "full_name",
        "email",
        "phone",
        "address",
        "subtotal",
        "shipping",
        "total",
        "payment_status",
        "created_at",
    )
    inlines = [OrderItemInline]


@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ("subject", "user", "order", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("subject", "message", "user__email")
