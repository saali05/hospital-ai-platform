from django.contrib import admin

# Register your models here.


from .models import (
    Patient,
    EmergencyContact,
    Insurance,
    MedicalRecord,
)


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):

    list_display = (
        "patient_id",
        "user",
        "gender",
        "blood_group",
        "phone",
        "city",
        "is_active",
    )

    search_fields = (
        "patient_id",
        "user__username",
        "user__email",
        "phone",
    )

    list_filter = (
        "gender",
        "blood_group",
        "city",
        "state",
        "is_active",
    )

    ordering = (
        "patient_id",
    )
@admin.register(EmergencyContact)
class EmergencyContactAdmin(admin.ModelAdmin):

    list_display = (
        "patient",
        "name",
        "relationship",
        "phone",
        "is_primary",
    )

    search_fields = (
        "patient__patient_id",
        "name",
    )

@admin.register(Insurance)
class InsuranceAdmin(admin.ModelAdmin):

    list_display = (
        "patient",
        "provider_name",
        "policy_number",
        "expiry_date",
        "is_active",
    )

    search_fields = (
        "provider_name",
        "policy_number",
    )


@admin.register(MedicalRecord)
class MedicalRecordAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "doctor",
        "appointment",
        "blood_pressure",
        "temperature",
        "pulse_rate",
        "oxygen_saturation",
        "created_at",
    )

    search_fields = (
        "patient__patient_id",
        "patient__user__username",
        "doctor__doctor_code",
        "doctor__user__username",
        "appointment__appointment_number",
    )

    list_filter = (
        "created_at",
        "updated_at",
    )