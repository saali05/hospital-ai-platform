from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from accounts.models import UserRole
from patients.models import Patient
from doctors.models import Doctor
from .models import LabTest, LabReport, TestStatusChoices
from .serializers import LabTestSerializer, LabReportSerializer
from .services import LabTestService, LabReportService
from .permissions import IsLabTestPermission, IsLabReportPermission


class LabTestViewSet(viewsets.ModelViewSet):
    queryset = LabTest.objects.all()
    serializer_class = LabTestSerializer
    permission_classes = [IsLabTestPermission]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return LabTest.objects.none()

        if user.role in [UserRole.ADMIN, UserRole.LAB_TECHNICIAN, UserRole.LABORATORY]:
            return LabTest.objects.all()
        elif user.role == UserRole.DOCTOR:
            return LabTest.objects.filter(doctor__user=user)
        elif user.role == UserRole.PATIENT:
            return LabTest.objects.filter(patient__user=user)

        return LabTest.objects.none()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lab_test = LabTestService.create_lab_test(serializer.validated_data)
        response_serializer = self.get_serializer(lab_test)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        lab_test = LabTestService.update_lab_test(instance, serializer.validated_data)
        response_serializer = self.get_serializer(lab_test)
        return Response(response_serializer.data)

    @action(detail=False, methods=["get"], url_path="patient")
    def patient(self, request):
        user = request.user
        if user.role == UserRole.PATIENT:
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

        tests = LabTest.objects.filter(patient=patient).order_by("-ordered_date")
        page = self.paginate_queryset(tests)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(tests, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="doctor")
    def doctor(self, request):
        user = request.user
        if user.role != UserRole.DOCTOR:
            return Response({"detail": "Only doctors can access this endpoint."}, status=status.HTTP_403_FORBIDDEN)

        try:
            doctor = Doctor.objects.get(user=user)
        except Doctor.DoesNotExist:
            return Response({"detail": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)

        tests = LabTest.objects.filter(doctor=doctor).order_by("-ordered_date")
        page = self.paginate_queryset(tests)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(tests, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="pending")
    def pending(self, request):
        user = request.user
        if user.role not in [UserRole.ADMIN, UserRole.LAB_TECHNICIAN, UserRole.LABORATORY, UserRole.DOCTOR]:
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        tests = LabTest.objects.filter(status=TestStatusChoices.ORDERED).order_by("-ordered_date")
        page = self.paginate_queryset(tests)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(tests, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="completed")
    def completed(self, request):
        user = request.user
        if user.role not in [UserRole.ADMIN, UserRole.LAB_TECHNICIAN, UserRole.LABORATORY, UserRole.DOCTOR]:
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)

        tests = LabTest.objects.filter(status=TestStatusChoices.COMPLETED).order_by("-ordered_date")
        page = self.paginate_queryset(tests)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(tests, many=True)
        return Response(serializer.data)


class LabReportViewSet(viewsets.ModelViewSet):
    queryset = LabReport.objects.all()
    serializer_class = LabReportSerializer
    permission_classes = [IsLabReportPermission]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return LabReport.objects.none()

        if user.role in [UserRole.ADMIN, UserRole.LAB_TECHNICIAN, UserRole.LABORATORY, UserRole.DOCTOR]:
            return LabReport.objects.all()
        elif user.role == UserRole.PATIENT:
            return LabReport.objects.filter(lab_test__patient__user=user)

        return LabReport.objects.none()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lab_report = LabReportService.create_lab_report(serializer.validated_data)
        response_serializer = self.get_serializer(lab_report)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        lab_report = LabReportService.update_lab_report(instance, serializer.validated_data)
        response_serializer = self.get_serializer(lab_report)
        return Response(response_serializer.data)

    @action(detail=False, methods=["get"], url_path="patient")
    def patient(self, request):
        user = request.user
        if user.role == UserRole.PATIENT:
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

        reports = LabReport.objects.filter(lab_test__patient=patient).order_by("-created_at")
        page = self.paginate_queryset(reports)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(reports, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="doctor")
    def doctor(self, request):
        user = request.user
        if user.role != UserRole.DOCTOR:
            return Response({"detail": "Only doctors can access this endpoint."}, status=status.HTTP_403_FORBIDDEN)

        try:
            doctor = Doctor.objects.get(user=user)
        except Doctor.DoesNotExist:
            return Response({"detail": "Doctor profile not found."}, status=status.HTTP_404_NOT_FOUND)

        reports = LabReport.objects.filter(lab_test__doctor=doctor).order_by("-created_at")
        page = self.paginate_queryset(reports)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(reports, many=True)
        return Response(serializer.data)
