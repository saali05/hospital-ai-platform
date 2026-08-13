from django.db import models
from django.conf import settings


class PriorityChoices(models.TextChoices):
    ROUTINE = "ROUTINE", "Routine"
    URGENT = "URGENT", "Urgent"
    EMERGENCY = "EMERGENCY", "Emergency"


class TestStatusChoices(models.TextChoices):
    ORDERED = "ORDERED", "Ordered"
    COMPLETED = "COMPLETED", "Completed"
    CANCELLED = "CANCELLED", "Cancelled"


class LabTest(models.Model):

    appointment = models.ForeignKey(
        "appointments.Appointment",
        on_delete=models.CASCADE,
        related_name="lab_tests",
    )

    patient = models.ForeignKey(
        "patients.Patient",
        on_delete=models.CASCADE,
        related_name="lab_tests",
    )

    doctor = models.ForeignKey(
        "doctors.Doctor",
        on_delete=models.CASCADE,
        related_name="lab_tests",
    )

    test_name = models.CharField(
        max_length=200,
    )

    description = models.TextField(
        blank=True,
        default="",
    )

    priority = models.CharField(
        max_length=20,
        choices=PriorityChoices.choices,
        default=PriorityChoices.ROUTINE,
    )

    status = models.CharField(
        max_length=20,
        choices=TestStatusChoices.choices,
        default=TestStatusChoices.ORDERED,
    )

    ordered_date = models.DateField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-ordered_date"]

    def __str__(self):
        return f"{self.test_name} - {self.patient.patient_id}"


class LabReport(models.Model):

    lab_test = models.OneToOneField(
        LabTest,
        on_delete=models.CASCADE,
        related_name="report",
    )

    findings = models.TextField(
        blank=True,
        default="",
    )

    result = models.TextField(
        blank=True,
        default="",
    )

    remarks = models.TextField(
        blank=True,
        default="",
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="uploaded_reports",
    )

    report_file = models.FileField(
        upload_to="lab_reports/",
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Report for {self.lab_test.test_name}"
