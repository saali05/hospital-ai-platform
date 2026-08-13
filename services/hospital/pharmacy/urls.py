from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    MedicineViewSet,
    DispensedMedicineViewSet,
    PendingPrescriptionsListView,
    PrescriptionDispensedListView,
)

router = DefaultRouter()
router.register("medicines", MedicineViewSet, basename="medicine")
router.register(
    "dispensed-medicines",
    DispensedMedicineViewSet,
    basename="dispensed-medicine",
)

urlpatterns = [
    path(
        "prescriptions/pending/",
        PendingPrescriptionsListView.as_view(),
        name="prescriptions-pending",
    ),

    path(
        "prescriptions/<int:pk>/dispensed/",
        PrescriptionDispensedListView.as_view(),
        name="prescription-dispensed-list",
    ),
    path("", include(router.urls)),
]
