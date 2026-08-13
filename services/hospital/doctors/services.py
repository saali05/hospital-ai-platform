from datetime import datetime, timedelta

from jsonschema import ValidationError

from jsonschema import ValidationError

from .models import (
    Doctor, 
    DoctorLeave,
    DoctorSchedule,
    HospitalHoliday,

    Prescription,
)


class DoctorService:

    @staticmethod
    def generate_doctor_code():

        latest = Doctor.objects.order_by("-id").first()

        if not latest:
            return "DOC0001"

        number = int(latest.doctor_code.replace("DOC", ""))

        return f"DOC{number+1:04d}"
    
class ScheduleService:

    @staticmethod
    def is_hospital_holiday(date):
        return HospitalHoliday.objects.filter(
            date=date,
            is_active=True,
        ).exists()

    @staticmethod
    def is_doctor_on_leave(doctor, date):
        return DoctorLeave.objects.filter(
            doctor=doctor,
            status="APPROVED",
            start_date__lte=date,
            end_date__gte=date,
        ).exists()
    
    @staticmethod
    def get_schedule(doctor, weekday):

        return DoctorSchedule.objects.filter(
            doctor=doctor,
            day=weekday,
            is_available=True,
        ).first()
    
    @staticmethod
    def generate_slots(schedule):

        slots = []

        current = datetime.combine(
            datetime.today(),
            schedule.start_time,
        )

        end = datetime.combine(
            datetime.today(),
            schedule.end_time,
        )

        lunch_start = datetime.combine(
            datetime.today(),
            schedule.lunch_start,
        )

        lunch_end = datetime.combine(
            datetime.today(),
            schedule.lunch_end,
        )

        duration = timedelta(
            minutes=schedule.slot_duration,
        )

        while current < end:

            if not (
                lunch_start <= current < lunch_end
            ):

                slots.append(
                    current.time()
                )

            current += duration

        return slots
    
    @staticmethod
    def get_available_slots(
        doctor,
        date,
    ):

        if ScheduleService.is_hospital_holiday(date):

            return {
                "available": False,
                "reason": "Hospital Holiday",
                "available_slots": [],
            }

        if ScheduleService.is_doctor_on_leave(
            doctor,
            date,
        ):

            return {
                "available": False,
                "reason": "Doctor on Leave",
                "available_slots": [],
            }

        weekday = date.strftime("%A").upper()

        schedule = ScheduleService.get_schedule(
            doctor,
            weekday,
        )

        if not schedule:

            return {
                "available": False,
                "reason": "Doctor Not Working",
                "available_slots": [],
            }

        slots = ScheduleService.generate_slots(
            schedule,
        )

        from appointments.models import Appointment
        booked_appointments = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=date,
            status__in=["BOOKED", "CONFIRMED", "IN_CONSULTATION", "LAB_PENDING", "COMPLETED"],
        ).values_list("appointment_time", flat=True)

        booked_times = {t.strftime("%H:%M") for t in booked_appointments if t}

        available_slots = [
            slot.strftime("%H:%M") for slot in slots if slot.strftime("%H:%M") not in booked_times
        ]

        return {
            "available": True,
            "reason": "",
            "available_slots": available_slots,
        }
    
#priscription service
class PrescriptionService:

    @staticmethod
    def create_prescription(validated_data):

        appointment = validated_data["appointment"]

        if Prescription.objects.filter(
            appointment=appointment,
        ).exists():

            raise ValidationError(
                "Prescription already exists for this appointment."
            )

        return Prescription.objects.create(
            **validated_data,
        )