from django.contrib import admin

from .models import (
    Doctor,
    DoctorSchedule,
    DoctorLeave,
    HospitalHoliday,

    Prescription,
)


@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):

    list_display = (
        "doctor_code",
        "user",
        "department",
        "specialization",
        "experience",
        "consultation_fee",
        "is_active",
    )

    search_fields = (
        "doctor_code",
        "user__username",
        "user__email",
        "specialization",
        "license_number",
    )

    ordering = (
        "doctor_code",
    )

    list_filter = (
        "department",
        "is_active",
    )


@admin.register(DoctorSchedule)
class DoctorScheduleAdmin(admin.ModelAdmin):

    list_display = (
        "doctor",
        "day",
        "start_time",
        "end_time",
        "slot_duration",
        "max_patients",
        "is_available",
    )

    list_filter = (
        "day",
        "is_available",
    )

    search_fields = (
        "doctor__doctor_code",
        "doctor__user__username",
    )
    ordering = (
        "doctor",
        "day",
    )


@admin.register(DoctorLeave)
class DoctorLeaveAdmin(admin.ModelAdmin):

    list_display = (
        "doctor",
        "leave_type",
        "start_date",
        "end_date",
        "status",
    )

    list_filter = (
        "status",
        "leave_type",
    )
    search_fields = (
        "doctor__doctor_code",
        "doctor__user__username",
    )
    ordering = (
        "-created_at",
    )

@admin.register(HospitalHoliday)
class HospitalHolidayAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "date",
        "is_active",
    )

    list_filter = (
        "is_active",
    )

    search_fields = (
        "name",
    )

    ordering = (
        "date",
    )

#priscription admin
@admin.register(Prescription)
class PrescriptionAdmin(admin.ModelAdmin):

    list_display = (
        "appointment",
        "created_at",
    )