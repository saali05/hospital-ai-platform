#implement Hoapital Management System (HMS) 
from rest_framework import serializers

from .models import HospitalConsultation


class HospitalConsultationSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = HospitalConsultation

        fields = [
            "id",
            "hospital_appointment_id",
            "hospital_patient_id",
            "hospital_doctor_id",
            "transcription",
            "status",
            "approved_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "transcription",
            "status",
            "approved_at",
            "created_at",
            "updated_at",
        ]