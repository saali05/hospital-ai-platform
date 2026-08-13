from rest_framework.permissions import BasePermission


class IsAdminOrReceptionist(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in ["ADMIN", "RECEPTIONIST"]
        )


class IsPatientOwner(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class IsDoctorOrAdmin(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in ["ADMIN", "DOCTOR"]
        )


class IsMedicalRecordPermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        # Only doctors can create records
        if view.action == "create":
            return request.user.role == "DOCTOR"

        # Only doctors can update records
        if view.action in ["update", "partial_update"]:
            return request.user.role == "DOCTOR"

        # Only doctors can view doctor-records
        if view.action == "doctor_records":
            return request.user.role == "DOCTOR"

        # Admins, doctors, and patients can view/list
        return request.user.role in ["ADMIN", "DOCTOR", "PATIENT"]

    def has_object_permission(self, request, view, obj):
        # Admin can view all records (and perform any operations)
        if request.user.role == "ADMIN":
            return True

        # Doctor can read any record, but can only update their own record
        if request.user.role == "DOCTOR":
            if view.action in ["update", "partial_update"]:
                return obj.doctor.user == request.user
            return True

        # Patient can only read their own record
        if request.user.role == "PATIENT":
            if view.action in ["retrieve"]:
                return obj.patient.user == request.user
            return False

        return False