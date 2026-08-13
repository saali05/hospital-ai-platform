from django.db.models import Q

from .models import Patient


class PatientSelector:

    @staticmethod
    def all():
        return Patient.objects.select_related("user")

    @staticmethod
    def search(query):
        return Patient.objects.filter(
            Q(patient_id__icontains=query)
            | Q(user__username__icontains=query)
            | Q(user__email__icontains=query)
            | Q(phone__icontains=query)
        )

    @staticmethod
    def by_user(user):
        return Patient.objects.get(user=user)