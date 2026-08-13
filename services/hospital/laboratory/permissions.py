from rest_framework.permissions import BasePermission
from accounts.models import UserRole


class IsLabTestPermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.role == UserRole.ADMIN:
            return True

        if view.action == "create":
            return request.user.role == UserRole.DOCTOR

        if view.action in ["update", "partial_update"]:
            return request.user.role == UserRole.DOCTOR

        if view.action == "destroy":
            return False

        # Custom actions
        if view.action == "doctor":
            return request.user.role == UserRole.DOCTOR

        if view.action == "patient":
            return request.user.role in [UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN]

        return request.user.role in [
            UserRole.DOCTOR,
            UserRole.PATIENT,
            UserRole.LAB_TECHNICIAN,
            UserRole.LABORATORY,
        ]

    def has_object_permission(self, request, view, obj):
        if request.user.role == UserRole.ADMIN:
            return True

        if request.user.role == UserRole.DOCTOR:
            return obj.doctor.user == request.user

        if request.user.role in [UserRole.LAB_TECHNICIAN, UserRole.LABORATORY]:
            return view.action in ["retrieve"]

        if request.user.role == UserRole.PATIENT:
            return obj.patient.user == request.user and view.action in ["retrieve"]

        return False


class IsLabReportPermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.role == UserRole.ADMIN:
            return True

        if view.action == "create":
            return request.user.role in [UserRole.LAB_TECHNICIAN, UserRole.LABORATORY]

        if view.action in ["update", "partial_update"]:
            return request.user.role in [UserRole.LAB_TECHNICIAN, UserRole.LABORATORY]

        if view.action == "destroy":
            return False

        # Custom actions
        if view.action == "patient":
            return request.user.role in [UserRole.PATIENT, UserRole.DOCTOR, UserRole.ADMIN]

        return request.user.role in [
            UserRole.DOCTOR,
            UserRole.PATIENT,
            UserRole.LAB_TECHNICIAN,
            UserRole.LABORATORY,
        ]

    def has_object_permission(self, request, view, obj):
        if request.user.role == UserRole.ADMIN:
            return True

        if request.user.role in [UserRole.LAB_TECHNICIAN, UserRole.LABORATORY]:
            if view.action in ["update", "partial_update"]:
                return obj.uploaded_by == request.user
            return True

        if request.user.role == UserRole.DOCTOR:
            return obj.lab_test.doctor.user == request.user and view.action in ["retrieve"]

        if request.user.role == UserRole.PATIENT:
            return obj.lab_test.patient.user == request.user and view.action in ["retrieve"]

        return False
