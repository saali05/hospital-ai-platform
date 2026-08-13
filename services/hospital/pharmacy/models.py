from django.db import models
from django.conf import settings


class Medicine(models.Model):

    medicine_code = models.CharField(
        max_length=50,
        unique=True,
    )

    name = models.CharField(
        max_length=150,
    )

    generic_name = models.CharField(
        max_length=150,
    )

    manufacturer = models.CharField(
        max_length=150,
    )

    dosage_form = models.CharField(
        max_length=50,
    )

    strength = models.CharField(
        max_length=50,
    )

    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )

    stock_quantity = models.PositiveIntegerField(
        default=0,
    )

    reorder_level = models.PositiveIntegerField(
        default=10,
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
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.strength}) - {self.medicine_code}"


class DispensedMedicine(models.Model):

    prescription = models.ForeignKey(
        "doctors.Prescription",
        on_delete=models.PROTECT,
        related_name="dispensed_medicines",
    )

    medicine = models.ForeignKey(
        Medicine,
        on_delete=models.PROTECT,
        related_name="dispenses",
    )

    quantity = models.PositiveIntegerField()

    pharmacist = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="dispensed_records",
    )

    remarks = models.TextField(
        blank=True,
        default="",
    )

    dispensed_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-dispensed_at"]

    def __str__(self):
        return f"{self.quantity} x {self.medicine.name} for Prescription {self.prescription.id}"
