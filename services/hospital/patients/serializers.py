from rest_framework import serializers

from .models import Patient, MedicalRecord


class PatientSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )

    email = serializers.CharField(
        source="user.email",
        read_only=True,
    )

    class Meta:

        model = Patient

        fields = "__all__"

        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class MedicalRecordSerializer(serializers.ModelSerializer):

    class Meta:
        model = MedicalRecord
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["patient"].required = False
        self.fields["doctor"].required = False
        if self.instance is not None:
            self.fields["appointment"].required = False

    def validate(self, attrs):
        request = self.context.get("request")
        user = request.user if request else None

        from doctors.models import Doctor
        from appointments.models import Appointment

        if not self.instance:
            appointment = attrs.get("appointment")
            if not appointment:
                raise serializers.ValidationError({"appointment": "Appointment is required."})

            # Auto-populate patient and doctor from appointment if not explicitly passed
            if not attrs.get("patient") and hasattr(appointment, "patient"):
                attrs["patient"] = appointment.patient

            if not attrs.get("doctor"):
                if hasattr(appointment, "doctor") and appointment.doctor:
                    attrs["doctor"] = appointment.doctor
                elif user and hasattr(user, "doctor_profile"):
                    attrs["doctor"] = user.doctor_profile
                elif user:
                    attrs["doctor"] = Doctor.objects.filter(user=user).first()

            patient = attrs.get("patient")
            doctor = attrs.get("doctor")

            if not patient:
                raise serializers.ValidationError({"patient": "Patient is required."})
            if not doctor:
                raise serializers.ValidationError({"doctor": "Doctor is required."})

            # Rule: One Medical Record per Appointment
            if MedicalRecord.objects.filter(appointment=appointment).exists():
                raise serializers.ValidationError({
                    "appointment": "A medical record already exists for this appointment."
                })

            # Rule: Only doctors can create records, and they must create it for themselves
            user_doctor = getattr(user, "doctor_profile", None) if user else None
            if not user_doctor and user:
                user_doctor = Doctor.objects.filter(user=user).first()

            if not user or user.role != "DOCTOR" or not user_doctor:
                raise serializers.ValidationError({
                    "non_field_errors": "Only doctors can create medical records."
                })

            if doctor != user_doctor:
                raise serializers.ValidationError({
                    "doctor": "You can only create medical records for yourself."
                })

            # Rule: Appointment must belong to the selected patient
            if appointment.patient != patient:
                raise serializers.ValidationError({
                    "appointment": "Appointment must belong to the selected patient."
                })

            # Rule: Appointment doctor must match the selected doctor
            if appointment.doctor != doctor:
                raise serializers.ValidationError({
                    "appointment": "Appointment doctor does not match the selected doctor."
                })
        else:
            user_doctor = getattr(user, "doctor_profile", None) if user else None
            if not user_doctor and user:
                user_doctor = Doctor.objects.filter(user=user).first()

            if not user or user.role != "DOCTOR" or not user_doctor:
                raise serializers.ValidationError({
                    "non_field_errors": "Only doctors can update medical records."
                })

            if self.instance.doctor != user_doctor:
                raise serializers.ValidationError({
                    "non_field_errors": "You can only update your own medical records."
                })

            if "appointment" in attrs and attrs["appointment"] != self.instance.appointment:
                raise serializers.ValidationError({"appointment": "Appointment cannot be changed."})
            if "patient" in attrs and attrs["patient"] != self.instance.patient:
                raise serializers.ValidationError({"patient": "Patient cannot be changed."})
            if "doctor" in attrs and attrs["doctor"] != self.instance.doctor:
                raise serializers.ValidationError({"doctor": "Doctor cannot be changed."})

        return attrs


