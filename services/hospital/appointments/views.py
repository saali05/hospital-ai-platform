import datetime
from django.utils import timezone
from datetime import date
from django.shortcuts import render

# Create your views here.
from rest_framework import request, request, status, viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from yaml import serializer

import appointments
from doctors.models import Doctor
from patients.models import Patient
from patients.selectors import PatientSelector

from .models import Appointment, Consultation, AppointmentStatus, ConsultationStatus
from .serializers import AppointmentSerializer, ConsultationSerializer
from .services import AppointmentService

from rest_framework.decorators import action

class AppointmentViewSet(viewsets.ModelViewSet):

    queryset = (
        Appointment.objects
        .select_related(
            "patient",
            "doctor",
        )
        .all()
    )

    serializer_class = AppointmentSerializer

    permission_classes = [
        IsAuthenticated,
    ]

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        if user.role == "DOCTOR":
            return qs.filter(doctor__user=user)
        elif user.role == "PATIENT":
            return qs.filter(patient__user=user)
        return qs

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        patient = PatientSelector.by_user(
            request.user,
        )

        appointment = AppointmentService.book_appointment(
            {
                **serializer.validated_data,
                "patient": patient,
            }
        )

        response_serializer = self.get_serializer(
            appointment,
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )
    
    @action(
        detail=False,
        methods=["get"],
        url_path="history",
    )
    def history(self, request):
        try:
            patient = Patient.objects.get(user=request.user)
        except Patient.DoesNotExist:
            return Response([])

        appointments = Appointment.objects.filter(
            patient=patient,
        ).order_by(
            "-appointment_date",
            "-appointment_time",
        )

        serializer = self.get_serializer(
            appointments,
            many=True,
        )
        return Response(serializer.data)

    @action(
        detail=False,
        methods=["get"],
        url_path="today",
    )
    def today(self, request):
        try:
            doctor = Doctor.objects.get(user=request.user)
        except Doctor.DoesNotExist:
            return Response([])

        appointments = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=date.today(),
        )

        serializer = self.get_serializer(
            appointments,
            many=True,
        )
        return Response(serializer.data)

    @action(
        detail=True,
        methods=["post"],
        url_path="cancel",
    )
    def cancel(self, request, pk=None):
        appointment = self.get_object()

        # Validate Ownership
        if request.user.role == "PATIENT":
            if appointment.patient.user != request.user:
                return Response({"detail": "You do not have permission to cancel this appointment."}, status=status.HTTP_403_FORBIDDEN)

        # Validate Status
        if appointment.status != AppointmentStatus.BOOKED:
            return Response({"detail": "Appointment can no longer be cancelled."}, status=status.HTTP_400_BAD_REQUEST)

        # Validate Time
        now = timezone.localtime(timezone.now())
        appt_datetime = timezone.make_aware(datetime.datetime.combine(appointment.appointment_date, appointment.appointment_time))
        
        if now >= appt_datetime:
            return Response({"detail": "Appointment can no longer be cancelled."}, status=status.HTTP_400_BAD_REQUEST)

        # Execute
        appointment.status = AppointmentStatus.CANCELLED
        appointment.save(update_fields=["status", "updated_at"])

        return Response({"detail": "Appointment cancelled successfully."})

class ConsultationViewSet(viewsets.ModelViewSet):
    queryset = Consultation.objects.all()
    serializer_class = ConsultationSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        consultation = serializer.save()
        
        # Update linked appointment status
        appointment = consultation.appointment
        appointment.status = AppointmentStatus.IN_CONSULTATION
        appointment.save()
        
        return Response(self.get_serializer(consultation).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["get"], url_path="active")
    def active(self, request):
        patient_id = request.query_params.get("patient_id")
        if not patient_id:
            return Response({"detail": "patient_id is required."}, status=400)
        consultation = self.get_queryset().filter(patient_id=patient_id, status=ConsultationStatus.IN_PROGRESS).first()
        if not consultation:
            return Response({"detail": "No active consultation."}, status=404)
        return Response(self.get_serializer(consultation).data)

    @action(detail=True, methods=["post"], url_path="complete")
    def complete(self, request, pk=None):
        consultation = self.get_object()
        from django.utils import timezone
        
        consultation.status = ConsultationStatus.COMPLETED
        consultation.completed_at = timezone.now()
        consultation.save()
        
        appointment = consultation.appointment
        appointment.status = AppointmentStatus.COMPLETED
        appointment.save(update_fields=['status', 'updated_at'])
        
        return Response(self.get_serializer(consultation).data, status=status.HTTP_200_OK)