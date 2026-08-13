from django.urls import path
from rest_framework_simplejwt.views import (

    TokenRefreshView,
)
from .views import (
    CustomTokenObtainPairView,
    RegisterView,
    ProfileView,
    ProfileUpdateView,
    CurrentUserView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),

    path("profile/", ProfileView.as_view(), name="profile"),

    path(
        "profile/update/",
        ProfileUpdateView.as_view(),
        name="profile-update",
    ),

    path("me/", CurrentUserView.as_view(), name="current-user"),

    path(
    "login/",
    CustomTokenObtainPairView.as_view(),
    name="login",
    ),

    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
]
