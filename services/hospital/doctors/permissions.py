from rest_framework.permissions import BasePermission

class IsAdminOnly(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_authenticated
            and request.user.role == "ADMIN"
        )
    
class IsDoctorOnly(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_authenticated
            and request.user.role == "DOCTOR"
        )