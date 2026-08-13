from rest_framework import serializers

from .models import (
    Appointment,
    Queue,
    Consultation,
)


class AppointmentSerializer(serializers.ModelSerializer):

    class Meta:

        model = Appointment

        fields = "__all__"

        read_only_fields = (
            "patient",
            "department",
            "appointment_number",
            "status",
            "created_at",
            "updated_at",
        )

        from rest_framework.validators import UniqueTogetherValidator
        validators = [
            UniqueTogetherValidator(
                queryset=Appointment.objects.all(),
                fields=['doctor', 'appointment_date', 'appointment_time'],
                message="This time slot has already been booked. Please choose another available slot."
            )
        ]

    def validate(self, attrs):

        appointment_date = attrs.get("appointment_date")
        appointment_time = attrs.get("appointment_time")

        if appointment_date is None:
            raise serializers.ValidationError(
                {
                    "appointment_date": "Appointment date is required."
                }
            )

        if appointment_time is None:
            raise serializers.ValidationError(
                {
                    "appointment_time": "Appointment time is required."
                }
            )

        return attrs


class QueueSerializer(serializers.ModelSerializer):

    class Meta:

        model = Queue

        fields = "__all__"

        read_only_fields = (
            "queue_number",
            "created_at",
        )

class ConsultationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Consultation
        fields = "__all__"
        read_only_fields = (
            "status",
            "created_at",
            "completed_at",
        )