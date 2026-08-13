from django.contrib import admin
from .models import Medicine, DispensedMedicine


@admin.register(Medicine)
class MedicineAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "medicine_code",
        "generic_name",
        "manufacturer",
        "unit_price",
        "stock_quantity",
        "reorder_level",
        "is_active",
    )

    search_fields = (
        "name",
        "medicine_code",
        "generic_name",
        "manufacturer",
    )

    list_filter = (
        "is_active",
        "dosage_form",
        "expiry_date",
    )


@admin.register(DispensedMedicine)
class DispensedMedicineAdmin(admin.ModelAdmin):

    list_display = (
        "prescription",
        "medicine",
        "pharmacist",
        "quantity",
        "dispensed_at",
    )

    search_fields = (
        "prescription__id",
        "medicine__name",
        "pharmacist__username",
    )

    list_filter = (
        "dispensed_at",
    )
