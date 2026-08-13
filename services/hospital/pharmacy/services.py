from django.db import transaction
from rest_framework.exceptions import ValidationError
from doctors.models import Prescription, PrescriptionStatus
from .models import Medicine, DispensedMedicine


class MedicineService:

    @staticmethod
    def create_medicine(data):
        return Medicine.objects.create(**data)

    @staticmethod
    def update_medicine(instance, data):
        for key, value in data.items():
            setattr(instance, key, value)
        instance.save()
        return instance


class DispensedMedicineService:

    @staticmethod
    @transaction.atomic
    def dispense_medicine(data):
        prescription = data.get("prescription")
        medicine = data.get("medicine")
        quantity = data.get("quantity")

        if not prescription:
            raise ValidationError({"prescription": "Prescription is required."})
        if not medicine:
            raise ValidationError({"medicine": "Medicine is required."})
        if not quantity or quantity <= 0:
            raise ValidationError({"quantity": "Quantity must be greater than zero."})

        # Validate prescription is PENDING
        if prescription.status != PrescriptionStatus.PENDING:
            raise ValidationError({
                "prescription": "This prescription has already been dispensed."
            })

        # Validate stock availability
        if medicine.stock_quantity < quantity:
            raise ValidationError({
                "quantity": f"Insufficient stock. Available: {medicine.stock_quantity}"
            })

        # Decrement stock
        medicine.stock_quantity -= quantity
        medicine.save()

        from django.utils import timezone

        # Update prescription status and details
        prescription.status = PrescriptionStatus.DISPENSED
        prescription.dispensed_by = data.get("pharmacist")
        prescription.dispensed_at = timezone.now()
        prescription.dispensing_notes = data.get("remarks", "")
        prescription.save()

        return DispensedMedicine.objects.create(**data)

    @staticmethod
    @transaction.atomic
    def update_dispensed_medicine(instance, data):
        quantity = data.get("quantity", instance.quantity)
        medicine = data.get("medicine", instance.medicine)

        if quantity <= 0:
            raise ValidationError({"quantity": "Quantity must be greater than zero."})

        # Stock adjustments
        if medicine != instance.medicine:
            # Revert old stock
            old_medicine = instance.medicine
            old_medicine.stock_quantity += instance.quantity
            old_medicine.save()

            # Check and deduct new stock
            if medicine.stock_quantity < quantity:
                # Rollback changes before raising error to keep DB clean
                old_medicine.stock_quantity -= instance.quantity
                old_medicine.save()
                raise ValidationError({
                    "quantity": f"Insufficient stock for new medicine. Available: {medicine.stock_quantity}"
                })
            medicine.stock_quantity -= quantity
            medicine.save()
        else:
            # Same medicine, adjust difference
            diff = quantity - instance.quantity
            if diff > 0:
                if medicine.stock_quantity < diff:
                    raise ValidationError({
                        "quantity": f"Insufficient stock. Need {diff} more, available: {medicine.stock_quantity}"
                    })
                medicine.stock_quantity -= diff
                medicine.save()
            elif diff < 0:
                medicine.stock_quantity += abs(diff)
                medicine.save()

        # Update and save
        instance.medicine = medicine
        instance.quantity = quantity

        # Update other allowed fields
        for key, value in data.items():
            if key not in ["medicine", "quantity"]:
                setattr(instance, key, value)

        instance.save()
        return instance
