from django.urls import include, path

from rest_framework.routers import DefaultRouter

from .views import (
    DoctorViewSet,
    DoctorLeaveViewSet,
    DoctorScheduleViewSet,
    HospitalHolidayViewSet,

    PrescriptionViewSet
)
router = DefaultRouter()

router.register(
    "doctors",
    DoctorViewSet,
    basename="doctor",
)

router.register(
    "doctor-schedules",
    DoctorScheduleViewSet,
    basename="doctor-schedule",
)

router.register(
    "doctor-leaves",
    DoctorLeaveViewSet,
    basename="doctor-leave",
)
router.register(
    "hospital-holidays",
    HospitalHolidayViewSet,
    basename="hospital-holiday",
)
router.register(
    "prescriptions",
    PrescriptionViewSet,
    basename="prescription",
)
urlpatterns = [
    path("", include(router.urls)),
]
