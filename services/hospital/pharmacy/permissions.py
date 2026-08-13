from rest_framework.permissions import BasePermission
from accounts.models import UserRole


class IsMedicinePermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.role in [UserRole.ADMIN, UserRole.PHARMACIST]:
            return True

        if request.method in ["GET", "HEAD", "OPTIONS"]:
            return request.user.role in [UserRole.DOCTOR, UserRole.PATIENT]

        return False


class IsDispensedMedicinePermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.role in [UserRole.ADMIN, UserRole.PHARMACIST]:
            return True

        if request.method in ["GET", "HEAD", "OPTIONS"]:
            return request.user.role in [UserRole.DOCTOR, UserRole.PATIENT]

        return False

    def has_object_permission(self, request, view, obj):
        if request.user.role in [UserRole.ADMIN, UserRole.PHARMACIST, UserRole.DOCTOR]:
            return True

        if request.user.role == UserRole.PATIENT:
            return obj.prescription.appointment.patient.user == request.user

        return False
