from rest_framework import request, status, viewsets
from rest_framework.permissions import IsAuthenticated
from yaml import serializer

from .models import (
    Doctor,
    DoctorLeave,
    DoctorSchedule,

    Prescription,
)

from .serializers import (
    DoctorSerializer,
    DoctorLeaveSerializer,
    DoctorScheduleSerializer,

    PrescriptionSerializer,
)

from .permissions import IsAdminOnly, IsDoctorOnly
from .services import (
    DoctorService, 
    ScheduleService, 
    PrescriptionService, 
    )

from datetime import datetime

from rest_framework.decorators import action
from rest_framework.response import Response

from django_filters.rest_framework import DjangoFilterBackend

class DoctorViewSet(viewsets.ModelViewSet):
    """
    CRUD operations for doctors.
    Accessible only by Admin users.
    """

    queryset = (
        Doctor.objects
        .select_related(
            "user",
            "department",
        )
        .all()
    )

    serializer_class = DoctorSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["department"]

    def get_permissions(self):
        if self.action in ["list", "retrieve", "availability"]:
            return [IsAuthenticated()]
        return [IsAdminOnly()]

    def perform_create(self, serializer):
        serializer.save(
            doctor_code=DoctorService.generate_doctor_code()
        )

    @action(
        detail=True,
        methods=["get"],
        url_path="availability",
    )
    def availability(self, request, pk=None):

        doctor = self.get_object()

        date_string = request.query_params.get("date")

        if not date_string:
            return Response(
                {
                    "error": "date query parameter is required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            date = datetime.strptime(
                date_string,
                "%Y-%m-%d",
            ).date()

        except ValueError:
            return Response(
                {
                    "error": "Invalid date format. Use YYYY-MM-DD."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = ScheduleService.get_available_slots(
            doctor=doctor,
            date=date,
        )

        return Response(
            data,
            status=status.HTTP_200_OK,
        )

class DoctorScheduleViewSet(viewsets.ModelViewSet):

    queryset = DoctorSchedule.objects.select_related(
        "doctor",
    )

    serializer_class = DoctorScheduleSerializer

    permission_classes = [
        IsAdminOnly,
    ]


class DoctorLeaveViewSet(viewsets.ModelViewSet):

    queryset = DoctorLeave.objects.select_related(
        "doctor",
    )

    serializer_class = DoctorLeaveSerializer

    permission_classes = [
        IsAdminOnly,
    ]

class HospitalHolidayViewSet(viewsets.ModelViewSet):
    queryset = DoctorLeave.objects.filter(
        leave_type="HOLIDAY"
    ).select_related(
        "doctor",
    )

    serializer_class = DoctorLeaveSerializer

    permission_classes = [
        IsAdminOnly,
    ]
#prescription
class PrescriptionViewSet(viewsets.ModelViewSet):
    queryset = Prescription.objects.select_related(
        "appointment",
        "appointment__patient",
        "appointment__doctor",
    )

    serializer_class = PrescriptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return Prescription.objects.none()

        qs = super().get_queryset()
        if user.role == "DOCTOR":
            return qs.filter(appointment__doctor__user=user)
        elif user.role == "PATIENT":
            return qs.filter(appointment__patient__user=user)
        elif user.role in ["PHARMACIST", "PHARMACY", "ADMIN"]:
            return qs
        return Prescription.objects.none()

    def create(
        self,
        request,
        *args,
        **kwargs,
    ):
        if request.user.role not in ["DOCTOR", "ADMIN"]:
            return Response(
                {"detail": "Only doctors can create prescriptions."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = self.get_serializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        prescription = PrescriptionService.create_prescription(
            serializer.validated_data,
        )

        response = self.get_serializer(
            prescription,
        )

        return Response(
            response.data,
            status=status.HTTP_201_CREATED,
        )

    