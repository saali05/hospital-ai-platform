from django.contrib import admin
from .models import LabTest, LabReport


@admin.register(LabTest)
class LabTestAdmin(admin.ModelAdmin):

    list_display = (
        "test_name",
        "patient",
        "doctor",
        "appointment",
        "priority",
        "status",
        "ordered_date",
    )

    search_fields = (
        "test_name",
        "patient__patient_id",
        "patient__user__username",
        "doctor__doctor_code",
        "doctor__user__username",
    )

    list_filter = (
        "priority",
        "status",
        "ordered_date",
    )


@admin.register(LabReport)
class LabReportAdmin(admin.ModelAdmin):

    list_display = (
        "lab_test",
        "uploaded_by",
        "created_at",
    )

    search_fields = (
        "lab_test__test_name",
        "lab_test__patient__patient_id",
        "uploaded_by__username",
    )

    list_filter = (
        "created_at",
    )
