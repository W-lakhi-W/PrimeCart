from django.urls import path

from .admin_views import (
    AdminCustomerDetailView,
    AdminCustomerListView,
    AdminDashboardView,
    AdminOrderDetailView,
    AdminOrderListView,
    AdminProductDetailView,
    AdminProductListCreateView,
    AdminSupportTicketDetailView,
    AdminSupportTicketListView,
)


urlpatterns = [
    path("dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
    path("products/", AdminProductListCreateView.as_view(), name="admin-products"),
    path(
        "products/<int:product_id>/",
        AdminProductDetailView.as_view(),
        name="admin-product-detail",
    ),
    path("orders/", AdminOrderListView.as_view(), name="admin-orders"),
    path(
        "orders/<str:order_code>/",
        AdminOrderDetailView.as_view(),
        name="admin-order-detail",
    ),
    path("customers/", AdminCustomerListView.as_view(), name="admin-customers"),
    path(
        "customers/<int:customer_id>/",
        AdminCustomerDetailView.as_view(),
        name="admin-customer-detail",
    ),
    path("tickets/", AdminSupportTicketListView.as_view(), name="admin-tickets"),
    path(
        "tickets/<uuid:ticket_id>/",
        AdminSupportTicketDetailView.as_view(),
        name="admin-ticket-detail",
    ),
]
