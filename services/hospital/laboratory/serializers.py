from rest_framework import serializers
from .models import LabTest, LabReport, TestStatusChoices, PriorityChoices
from doctors.models import Doctor
from appointments.models import Appointment


class LabTestSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabTest
        fields = "__all__"
        read_only_fields = (
            "id",
            "ordered_date",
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

            user_doctor = getattr(user, "doctor_profile", None) if user else None
            if not user_doctor and user:
                user_doctor = Doctor.objects.filter(user=user).first()

            if not user or user.role != "DOCTOR" or not user_doctor:
                raise serializers.ValidationError({"non_field_errors": "Only doctors can order lab tests."})

            if doctor != user_doctor:
                raise serializers.ValidationError({"doctor": "You can only order lab tests for yourself."})

            if appointment.patient != patient:
                raise serializers.ValidationError({"appointment": "Appointment must belong to the selected patient."})

            if appointment.doctor != doctor:
                raise serializers.ValidationError({"appointment": "Appointment doctor must match the selected doctor."})
        else:
            user_doctor = getattr(user, "doctor_profile", None) if user else None
            if not user_doctor and user:
                user_doctor = Doctor.objects.filter(user=user).first()

            if not user or user.role != "DOCTOR" or not user_doctor:
                raise serializers.ValidationError({"non_field_errors": "Only doctors can update lab tests."})

            if self.instance.doctor != user_doctor:
                raise serializers.ValidationError({"non_field_errors": "You can only update your own ordered lab tests."})

            if "appointment" in attrs and attrs["appointment"] != self.instance.appointment:
                raise serializers.ValidationError({"appointment": "Appointment cannot be changed."})
            if "patient" in attrs and attrs["patient"] != self.instance.patient:
                raise serializers.ValidationError({"patient": "Patient cannot be changed."})
            if "doctor" in attrs and attrs["doctor"] != self.instance.doctor:
                raise serializers.ValidationError({"doctor": "Doctor cannot be changed."})

        return attrs


class LabReportSerializer(serializers.ModelSerializer):

    class Meta:
        model = LabReport
        fields = "__all__"
        read_only_fields = (
            "id",
            "uploaded_by",
            "created_at",
        )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance is not None:
            self.fields["lab_test"].required = False

    def validate(self, attrs):
        request = self.context.get("request")
        user = request.user if request else None

        if not self.instance:
            lab_test = attrs.get("lab_test")
            if not lab_test:
                raise serializers.ValidationError({"lab_test": "Lab test is required."})

            if not user or user.role not in ["LAB_TECHNICIAN", "LABORATORY"]:
                raise serializers.ValidationError({"non_field_errors": "Only lab staff can upload reports."})

            if hasattr(lab_test, "report"):
                raise serializers.ValidationError({"lab_test": "A report already exists for this lab test."})

            if lab_test.status == TestStatusChoices.CANCELLED:
                raise serializers.ValidationError({"lab_test": "Cannot upload a report for a cancelled lab test."})

            attrs["uploaded_by"] = user
        else:
            if not user or user.role not in ["LAB_TECHNICIAN", "LABORATORY"]:
                raise serializers.ValidationError({"non_field_errors": "Only lab staff can update reports."})

            if self.instance.uploaded_by != user:
                raise serializers.ValidationError({"non_field_errors": "You can only update reports uploaded by yourself."})

            if "lab_test" in attrs and attrs["lab_test"] != self.instance.lab_test:
                raise serializers.ValidationError({"lab_test": "Lab test cannot be changed."})

        return attrs
