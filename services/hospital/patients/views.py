from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from patients.services import PatientService, MedicalRecordService

from .models import Patient, MedicalRecord
from .serializers import PatientSerializer, MedicalRecordSerializer
from .selectors import PatientSelector
from .permissions import IsMedicalRecordPermission
from doctors.models import Doctor



class PatientViewSet(viewsets.ModelViewSet):

    queryset = Patient.objects.all()

    serializer_class = PatientSerializer

    permission_classes = [
        IsAuthenticated,
    ]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Patient.objects.none()

        if user.role == "DOCTOR":
            try:
                doctor = Doctor.objects.get(user=user)
                return Patient.objects.filter(appointments__doctor=doctor).distinct()
            except Doctor.DoesNotExist:
                return Patient.objects.none()

        return Patient.objects.all()

    def perform_create(
        self,
        serializer,
    ):

        serializer.save(
            user=self.request.user,
            patient_id=PatientService.generate_patient_id(),
        )
    @action(
        detail=False,
        methods=["get"],
        url_path="my-profile",
    )
    def my_profile(self, request):

        patient = PatientSelector.by_user(request.user)

        serializer = self.get_serializer(patient)

        return Response(serializer.data)


class MedicalRecordViewSet(viewsets.ModelViewSet):
    queryset = MedicalRecord.objects.all()
    serializer_class = MedicalRecordSerializer
    permission_classes = [IsMedicalRecordPermission]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return MedicalRecord.objects.none()

        if user.role == "ADMIN":
            return MedicalRecord.objects.all()
        elif user.role == "DOCTOR":
            return MedicalRecord.objects.all()
        elif user.role == "PATIENT":
            return MedicalRecord.objects.filter(patient__user=user)

        return MedicalRecord.objects.none()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        medical_record = MedicalRecordService.create_medical_record(serializer.validated_data)
        response_serializer = self.get_serializer(medical_record)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        medical_record = MedicalRecordService.update_medical_record(instance, serializer.validated_data)
        response_serializer = self.get_serializer(medical_record)
        return Response(response_serializer.data)

    @action(detail=False, methods=["get"], url_path="patient-history")
    def patient_history(self, request):
        user = request.user

        if user.role == "PATIENT":
            try:
                patient = Patient.objects.get(user=user)
            except Patient.DoesNotExist:
                return Response({"detail": "Patient profile not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            patient_id_param = request.query_params.get("patient_id")
            if not patient_id_param:
                return Response(
                    {"detail": "patient_id query parameter is required for doctors and admins."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            try:
                if patient_id_param.isdigit():
                    patient = Patient.objects.get(id=patient_id_param)
                else:
                    patient = Patient.objects.get(patient_id=patient_id_param)
            except Patient.DoesNotExist:
                return Response({"detail": "Patient not found."}, status=status.HTTP_404_NOT_FOUND)

        records = MedicalRecord.objects.filter(patient=patient).order_by("-created_at")
        page = self.paginate_queryset(records)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(records, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="doctor-records")
    def doctor_records(self, request):
        user = request.user
        if user.role != "DOCTOR":
            return Response({"detail": "Only doctors can access this endpoint."}, status=status.HTTP_403_FORBIDDEN)

        try:
            doctor = Doctor.objects.get(user=user)
        except Doctor.DoesNotExist:
            return Response({"detail": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)

        records = MedicalRecord.objects.filter(doctor=doctor).order_by("-created_at")
        page = self.paginate_queryset(records)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(records, many=True)
        return Response(serializer.data)