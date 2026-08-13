from django.conf import settings
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class GenderChoices(models.TextChoices):
    MALE = "Male", "Male"
    FEMALE = "Female", "Female"
    OTHER = "Other", "Other"


class BloodGroupChoices(models.TextChoices):
    A_POSITIVE = "A+", "A+"
    A_NEGATIVE = "A-", "A-"
    B_POSITIVE = "B+", "B+"
    B_NEGATIVE = "B-", "B-"
    AB_POSITIVE = "AB+", "AB+"
    AB_NEGATIVE = "AB-", "AB-"
    O_POSITIVE = "O+", "O+"
    O_NEGATIVE = "O-", "O-"


class Patient(models.Model):

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="patient_profile",
    )

    patient_id = models.CharField(
        max_length=20,
        unique=True,
    )

    date_of_birth = models.DateField()

    gender = models.CharField(
        max_length=10,
        choices=GenderChoices.choices,
    )

    blood_group = models.CharField(
        max_length=5,
        choices=BloodGroupChoices.choices,
    )

    phone = models.CharField(max_length=15)

    address = models.TextField()

    city = models.CharField(max_length=100)

    state = models.CharField(max_length=100)

    country = models.CharField(max_length=100)

    pincode = models.CharField(max_length=10)

    allergies = models.TextField(
        blank=True,
        null=True,
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["patient_id"]

    def __str__(self):
        return f"{self.patient_id} - {self.user.get_full_name() or self.user.username}"
    
class EmergencyContact(models.Model):

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="emergency_contacts",
    )

    name = models.CharField(
        max_length=100,
    )

    relationship = models.CharField(
        max_length=50,
    )

    phone = models.CharField(
        max_length=15,
    )

    address = models.TextField(
        blank=True,
    )

    is_primary = models.BooleanField(
        default=False,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = [
            "name",
        ]

    def __str__(self):
        return f"{self.name} ({self.relationship})"

class Insurance(models.Model):

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="insurances",
    )

    provider_name = models.CharField(
        max_length=150,
    )

    policy_number = models.CharField(
        max_length=100,
        unique=True,
    )

    coverage_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    expiry_date = models.DateField()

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
        ordering = [
            "provider_name",
        ]

    def __str__(self):
        return f"{self.provider_name} - {self.policy_number}"


class MedicalRecord(models.Model):
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="medical_records",
    )

    doctor = models.ForeignKey(
        "doctors.Doctor",
        on_delete=models.CASCADE,
        related_name="medical_records",
    )

    appointment = models.OneToOneField(
        "appointments.Appointment",
        on_delete=models.CASCADE,
        related_name="medical_record",
    )

    symptoms = models.TextField(
        blank=True,
        default="",
    )

    diagnosis = models.TextField(
        blank=True,
        default="",
    )

    treatment = models.TextField(
        blank=True,
        default="",
    )

    blood_pressure = models.CharField(
        max_length=20,
        blank=True,
        null=True,
    )

    temperature = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0)],
    )

    pulse_rate = models.PositiveIntegerField(
        blank=True,
        null=True,
    )

    respiratory_rate = models.PositiveIntegerField(
        blank=True,
        null=True,
    )

    oxygen_saturation = models.PositiveIntegerField(
        blank=True,
        null=True,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )

    height = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0)],
    )

    weight = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0)],
    )

    notes = models.TextField(
        blank=True,
        default="",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Medical Record for {self.patient.patient_id} - {self.appointment.appointment_number}"