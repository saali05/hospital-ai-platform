from django.db.models import F
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from accounts.models import UserRole
from doctors.models import Prescription, PrescriptionStatus
from doctors.serializers import PrescriptionSerializer
from .models import Medicine, DispensedMedicine
from .serializers import MedicineSerializer, DispensedMedicineSerializer
from .services import MedicineService, DispensedMedicineService
from .permissions import IsMedicinePermission, IsDispensedMedicinePermission


class MedicineViewSet(viewsets.ModelViewSet):
    queryset = Medicine.objects.all()
    serializer_class = MedicineSerializer
    permission_classes = [IsMedicinePermission]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        medicine = MedicineService.create_medicine(serializer.validated_data)
        response_serializer = self.get_serializer(medicine)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        medicine = MedicineService.update_medicine(instance, serializer.validated_data)
        response_serializer = self.get_serializer(medicine)
        return Response(response_serializer.data)

    @action(detail=False, methods=["get"], url_path="in-stock")
    def in_stock(self, request):
        medicines = Medicine.objects.filter(stock_quantity__gt=0, is_active=True)
        page = self.paginate_queryset(medicines)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(medicines, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="low-stock")
    def low_stock(self, request):
        medicines = Medicine.objects.filter(
            stock_quantity__lte=F("reorder_level"), is_active=True
        )
        page = self.paginate_queryset(medicines)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(medicines, many=True)
        return Response(serializer.data)


class DispensedMedicineViewSet(viewsets.ModelViewSet):
    queryset = DispensedMedicine.objects.all()
    serializer_class = DispensedMedicineSerializer
    permission_classes = [IsDispensedMedicinePermission]

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return DispensedMedicine.objects.none()

        if user.role == UserRole.PATIENT:
            return DispensedMedicine.objects.filter(prescription__appointment__patient__user=user)

        return DispensedMedicine.objects.all()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dispensed_medicine = DispensedMedicineService.dispense_medicine(serializer.validated_data)
        response_serializer = self.get_serializer(dispensed_medicine)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        dispensed_medicine = DispensedMedicineService.update_dispensed_medicine(
            instance, serializer.validated_data
        )
        response_serializer = self.get_serializer(dispensed_medicine)
        return Response(response_serializer.data)


class PendingPrescriptionsListView(generics.ListAPIView):
    serializer_class = PrescriptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role not in [UserRole.PHARMACIST, UserRole.DOCTOR, UserRole.ADMIN]:
            raise PermissionDenied("You do not have permission to view pending prescriptions.")

        return Prescription.objects.filter(status=PrescriptionStatus.PENDING).order_by("-created_at")





class PrescriptionDispensedListView(generics.ListAPIView):
    serializer_class = DispensedMedicineSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        prescription_id = self.kwargs.get("pk")
        prescription = get_object_or_404(Prescription, id=prescription_id)

        if user.role == UserRole.PATIENT:
            if prescription.appointment.patient.user != user:
                raise PermissionDenied("You do not have permission to view dispensed medicines for this prescription.")

        return DispensedMedicine.objects.filter(prescription=prescription).order_by("-dispensed_at")
