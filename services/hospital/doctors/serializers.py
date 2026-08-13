from rest_framework import serializers

from accounts.models import User
from departments.models import Department

from .models import (
    Doctor,
    DoctorSchedule,
    DoctorLeave,

    Prescription,
)


class DoctorSerializer(serializers.ModelSerializer):

    class Meta:
        model = Doctor
        fields = "__all__"


class DoctorScheduleSerializer(serializers.ModelSerializer):

    class Meta:
        model = DoctorSchedule
        fields = "__all__"


class DoctorLeaveSerializer(serializers.ModelSerializer):

    class Meta:
        model = DoctorLeave
        fields = "__all__"

class UserSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "full_name",
        )

    def get_full_name(self, obj):
        return obj.get_full_name()
    
class DepartmentSummarySerializer(serializers.ModelSerializer):

    class Meta:
        model = Department
        fields = (
            "id",
            "name",
        )

class DoctorSerializer(serializers.ModelSerializer):

    user = UserSummarySerializer(read_only=True)
    department = DepartmentSummarySerializer(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source="user",
        write_only=True,
    )

    department_id = serializers.PrimaryKeyRelatedField(
        queryset=Department.objects.all(),
        source="department",
        write_only=True,
    )

    class Meta:
        model = Doctor

        fields = (
            "id",
            "doctor_code",

            "user",
            "department",
            "department_name",

            "user_id",
            "department_id",

            "qualification",
            "specialization",
            "experience",
            "consultation_fee",
            "license_number",
            "phone",
            "bio",
            "profile_image",
            "is_active",

            "created_at",
            "updated_at",
        )

        read_only_fields = (
            "doctor_code",
            "created_at",
            "updated_at",
        )

def validate_phone(self, value):
    if not value.isdigit():
        raise serializers.ValidationError(
            "Phone number must contain only digits."
        )

    if len(value) != 10:
        raise serializers.ValidationError(
            "Phone number must contain exactly 10 digits."
        )

    return value

def validate_experience(self, value):
    if value < 0:
        raise serializers.ValidationError(
            "Experience cannot be negative."
        )

    if value > 60:
        raise serializers.ValidationError(
            "Experience cannot exceed 60 years."
        )

    return value

def validate_consultation_fee(self, value):
    if value <= 0:
        raise serializers.ValidationError(
            "Consultation fee must be greater than zero."
        )

    return value

def validate_working_hours(
    start_time,
    end_time,
):

    if start_time >= end_time:

        raise serializers.ValidationError(
            "End time must be greater than start time."
        )


def validate_lunch_break(
    start_time,
    end_time,
    lunch_start,
    lunch_end,
):

    if lunch_start >= lunch_end:

        raise serializers.ValidationError(
            "Invalid lunch break."
        )

    if lunch_start <= start_time:

        raise serializers.ValidationError(
            "Lunch must start after office starts."
        )

    if lunch_end >= end_time:

        raise serializers.ValidationError(
            "Lunch must finish before office closes."
        )
    
#priscription serializers
class PrescriptionSerializer(serializers.ModelSerializer):
    dispensed_by_name = serializers.CharField(source='dispensed_by.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='appointment.doctor.user.get_full_name', read_only=True)

    class Meta:
        model = Prescription
        fields = "__all__"