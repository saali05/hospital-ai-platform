from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LabTestViewSet, LabReportViewSet

router = DefaultRouter()
router.register("lab-tests", LabTestViewSet, basename="lab-test")
router.register("lab-reports", LabReportViewSet, basename="lab-report")

urlpatterns = [
    path("", include(router.urls)),
]
