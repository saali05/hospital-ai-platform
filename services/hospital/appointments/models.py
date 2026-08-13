from django.db import models

# Create your models here.

from doctors.models import Doctor
from departments.models import Department
from patients.models import Patient


class AppointmentStatus(models.TextChoices):
    BOOKED = "BOOKED", "Booked"
    CONFIRMED = "CONFIRMED", "Confirmed"
    IN_CONSULTATION = "IN_CONSULTATION", "In Consultation"
    LAB_PENDING = "LAB_PENDING", "Lab Pending"
    COMPLETED = "COMPLETED", "Completed"
    CANCELLED = "CANCELLED", "Cancelled"


class Appointment(models.Model):

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="appointments",
    )

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name="appointments",
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="appointments",
    )

    appointment_number = models.CharField(
        max_length=20,
        unique=True,
    )

    appointment_date = models.DateField()

    appointment_time = models.TimeField()

    status = models.CharField(
        max_length=20,
        choices=AppointmentStatus.choices,
        default=AppointmentStatus.BOOKED,
    )

    reason = models.TextField(
        blank=True,
    )

    notes = models.TextField(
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
            "-appointment_date",
            "-appointment_time",
        ]

        unique_together = (
            "doctor",
            "appointment_date",
            "appointment_time",
        )

    def __str__(self):

        return (
            f"{self.appointment_number}"
            f" - {self.patient.patient_id}"
        )


class Queue(models.Model):

    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.CASCADE,
        related_name="queue",
    )

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name="queues",
    )

    appointment_date = models.DateField()

    queue_number = models.PositiveIntegerField()

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:

        ordering = [
            "appointment_date",
            "queue_number",
        ]

        unique_together = (
            "doctor",
            "appointment_date",
            "queue_number",
        )

    def __str__(self):

        return (
            f"{self.doctor.doctor_code}"
            f" - {self.queue_number}"
        )

class ConsultationStatus(models.TextChoices):
    IN_PROGRESS = "IN_PROGRESS", "In Progress"
    COMPLETED = "COMPLETED", "Completed"

class Consultation(models.Model):
    appointment = models.OneToOneField(Appointment, on_delete=models.CASCADE, related_name="consultation_record")
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name="consultations")
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="consultations")
    notes = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=ConsultationStatus.choices, default=ConsultationStatus.IN_PROGRESS)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Consultation for {self.appointment.appointment_number}"