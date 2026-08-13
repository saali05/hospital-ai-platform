from django.contrib import admin

# Register your models here.

from .models import (
    Appointment,
    Queue,
)


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):

    list_display = (
        "appointment_number",
        "patient",
        "doctor",
        "appointment_date",
        "appointment_time",
        "status",
    )

    search_fields = (
        "appointment_number",
        "patient__patient_id",
        "doctor__doctor_code",
    )

    list_filter = (
        "status",
        "appointment_date",
    )


@admin.register(Queue)
class QueueAdmin(admin.ModelAdmin):

    list_display = (
        "doctor",
        "appointment_date",
        "queue_number",
    )

    list_filter = (
        "appointment_date",
    )