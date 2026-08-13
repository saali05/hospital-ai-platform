from rest_framework import serializers
from datetime import date
from doctors.models import Prescription, PrescriptionStatus
from .models import Medicine, DispensedMedicine


class MedicineSerializer(serializers.ModelSerializer):

    class Meta:
        model = Medicine
        fields = "__all__"
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )

    def validate_stock_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("Stock quantity cannot be negative.")
        return value


class DispensedMedicineSerializer(serializers.ModelSerializer):

    class Meta:
        model = DispensedMedicine
        fields = "__all__"
        read_only_fields = (
            "id",
            "pharmacist",
            "dispensed_at",
        )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance is not None:
            self.fields["prescription"].required = False
            self.fields["medicine"].required = False

    def validate(self, attrs):
        request = self.context.get("request")
        user = request.user if request else None

        prescription = attrs.get("prescription")
        medicine = attrs.get("medicine")
        quantity = attrs.get("quantity")

        if not self.instance:
            # CREATE validation
            if not user or user.role != "PHARMACIST":
                raise serializers.ValidationError({"non_field_errors": "Only pharmacists can dispense medicines."})

            if not prescription:
                raise serializers.ValidationError({"prescription": "Prescription is required."})
            if not medicine:
                raise serializers.ValidationError({"medicine": "Medicine is required."})
            if not quantity or quantity <= 0:
                raise serializers.ValidationError({"quantity": "Quantity must be greater than zero."})

            # Validate prescription is PENDING
            if prescription.status != PrescriptionStatus.PENDING:
                raise serializers.ValidationError({
                    "prescription": "This prescription has already been dispensed."
                })

            # Validate medicine status
            if not medicine.is_active:
                raise serializers.ValidationError({"medicine": "This medicine is deactivated."})

            if medicine.expiry_date < date.today():
                raise serializers.ValidationError({"medicine": "This medicine has expired."})

            # Validate stock availability
            if medicine.stock_quantity < quantity:
                raise serializers.ValidationError({
                    "quantity": f"Insufficient stock. Available: {medicine.stock_quantity}"
                })

            attrs["pharmacist"] = user
        else:
            # UPDATE validation
            if not user or user.role != "PHARMACIST":
                raise serializers.ValidationError({"non_field_errors": "Only pharmacists can update dispensed records."})

            if "prescription" in attrs and attrs["prescription"] != self.instance.prescription:
                raise serializers.ValidationError({"prescription": "Prescription cannot be changed."})

            new_quantity = attrs.get("quantity", self.instance.quantity)
            new_medicine = attrs.get("medicine", self.instance.medicine)

            if new_quantity <= 0:
                raise serializers.ValidationError({"quantity": "Quantity must be greater than zero."})

            if new_medicine != self.instance.medicine:
                if not new_medicine.is_active:
                    raise serializers.ValidationError({"medicine": "This medicine is deactivated."})
                if new_medicine.expiry_date < date.today():
                    raise serializers.ValidationError({"medicine": "This medicine has expired."})
                if new_medicine.stock_quantity < new_quantity:
                    raise serializers.ValidationError({
                        "quantity": f"Insufficient stock for new medicine. Available: {new_medicine.stock_quantity}"
                    })
            else:
                diff = new_quantity - self.instance.quantity
                if diff > 0 and self.instance.medicine.stock_quantity < diff:
                    raise serializers.ValidationError({
                        "quantity": f"Insufficient stock. Need {diff} more, available: {self.instance.medicine.stock_quantity}"
                    })

        return attrs
