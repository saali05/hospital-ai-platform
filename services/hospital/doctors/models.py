from django.conf import settings
from django.db import models

from departments.models import Department
from patients.models import Patient

from .choices import (
    WeekDays,
    LeaveStatus,
    LeaveType,
)

class Doctor(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="doctor_profile",
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="doctors",
    )

    doctor_code = models.CharField(
        max_length=20,
        unique=True,
    )

    qualification = models.CharField(
        max_length=255,
    )

    specialization = models.CharField(
        max_length=255,
    )

    experience = models.PositiveIntegerField()

    consultation_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )

    license_number = models.CharField(
        max_length=100,
        unique=True,
    )

    phone = models.CharField(
        max_length=15,
    )

    bio = models.TextField(
        blank=True,
    )

    profile_image = models.ImageField(
        upload_to="doctors/",
        blank=True,
        null=True,
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["doctor_code"]

    def __str__(self):
        return f"{self.user.get_full_name()} ({self.doctor_code})"


class DoctorSchedule(models.Model):

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name="schedules",
    )

    day = models.CharField(
        max_length=20,
        choices=WeekDays.choices,
    )

    start_time = models.TimeField()

    end_time = models.TimeField()

    lunch_start = models.TimeField()

    lunch_end = models.TimeField()

    slot_duration = models.PositiveIntegerField()

    max_patients = models.PositiveIntegerField()

    is_available = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:

        unique_together = (
            "doctor",
            "day",
        )

        ordering = [
            "doctor",
            "day",
        ]

    def __str__(self):

        return f"{self.doctor} - {self.day}"


class DoctorLeave(models.Model):

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name="leave_requests",
    )

    leave_type = models.CharField(
        max_length=20,
        choices=LeaveType.choices,
    )

    start_date = models.DateField()

    end_date = models.DateField()

    reason = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=LeaveStatus.choices,
        default=LeaveStatus.PENDING,
    )

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_leaves",
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = [
            "-created_at",
        ]

class HospitalHoliday(models.Model):

    name = models.CharField(
        max_length=150,
    )

    date = models.DateField(
        unique=True,
    )

    description = models.TextField(
        blank=True,
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:

        ordering = [
            "date",
        ]

    def __str__(self):

        return self.name
    
class PrescriptionStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    DISPENSED = "DISPENSED", "Dispensed"


#priscription model
class Prescription(models.Model):

    appointment = models.OneToOneField(
        "appointments.Appointment",
        on_delete=models.CASCADE,
        related_name="prescription",
    )

    status = models.CharField(
        max_length=20,
        choices=PrescriptionStatus.choices,
        default=PrescriptionStatus.PENDING,
    )


    diagnosis = models.TextField()

    medicines = models.TextField(
        blank=True,
        default="",
        help_text="Write one medicine per line with dosage and duration."
    )

    advice = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    dispensed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="dispensed_prescriptions"
    )

    dispensed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    dispensing_notes = models.TextField(
        blank=True,
        default="",
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Prescription - {self.appointment.appointment_number}"
