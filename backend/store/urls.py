from django.urls import include, path

from .auth_views import (
    CurrentUserView,
    LoginView,
    LogoutView,
    RefreshView,
    SignupView,
)
from .views import (
    CategoryListView,
    OrderCreateView,
    OrderDetailView,
    ProductDetailView,
    ProductListView,
)
from .admin_views import UserSupportTicketListCreateView


urlpatterns = [
    path("admin/", include("store.admin_urls")),
    path("auth/signup/", SignupView.as_view(), name="auth-signup"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshView.as_view(), name="auth-refresh"),
    path("auth/logout/", LogoutView.as_view(), name="auth-logout"),
    path("auth/me/", CurrentUserView.as_view(), name="auth-me"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path(
        "products/<int:product_id>/",
        ProductDetailView.as_view(),
        name="product-detail",
    ),
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path(
        "support/tickets/",
        UserSupportTicketListCreateView.as_view(),
        name="support-tickets",
    ),
    path("orders/", OrderCreateView.as_view(), name="order-create"),
    path(
        "orders/<str:order_code>/",
        OrderDetailView.as_view(),
        name="order-detail",
    ),
]
