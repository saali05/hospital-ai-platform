from django.db import transaction
from rest_framework.exceptions import ValidationError

from doctors.services import ScheduleService

from .models import (
    Appointment,
    Queue,
)


import logging
import re

logger = logging.getLogger(__name__)

class AppointmentService:

    @staticmethod
    def generate_appointment_number():
        appointments = Appointment.objects.all()
        max_num = 0
        last_valid_appt_num = None

        for appt in appointments:
            if not appt.appointment_number:
                continue
            
            # Extract consecutive digits from the appointment number using regex
            match = re.search(r'\d+', appt.appointment_number)
            if match:
                num = int(match.group())
                if num > max_num:
                    max_num = num
                    last_valid_appt_num = appt.appointment_number

        if max_num == 0:
            next_num = 1
            new_appt_number = "APT0001"
            logger.info(f"No valid prior appointment number found. Generated new: {new_appt_number}")
            return new_appt_number

        next_num = max_num + 1
        
        # Try to preserve the prefix of the max appointment number
        prefix_match = re.match(r'^([A-Za-z_-]+)', last_valid_appt_num)
        prefix = prefix_match.group(1) if prefix_match else "APT"
        
        # Determine the number of padding digits (e.g. 0001 has 4 digits)
        num_str = re.search(r'\d+', last_valid_appt_num).group()
        padding = max(4, len(num_str))

        new_appt_number = f"{prefix}{next_num:0{padding}d}"
        logger.info(f"Last valid appointment number: {last_valid_appt_num} | Generated new: {new_appt_number}")
        
        return new_appt_number


    @staticmethod
    def generate_queue_number(
        doctor,
        appointment_date,
    ):

        count = Queue.objects.filter(
            doctor=doctor,
            appointment_date=appointment_date,
        ).count()

        return count + 1


    @staticmethod
    @transaction.atomic
    def book_appointment(validated_data):
        doctor = validated_data["doctor"]
        
        patient = validated_data["patient"]

        appointment_date = validated_data["appointment_date"]

        appointment_time = validated_data["appointment_time"]

        department = doctor.department

        availability = ScheduleService.get_available_slots(
            doctor=doctor,
            date=appointment_date,
        )

        if not availability.get("available"):
            raise ValidationError(
                {"detail": availability.get("reason", "Doctor is not available on this date.")}
            )

        available_slots = availability.get("available_slots", [])
        
        # We also need to format `appointment_time` (which is a time object) to string HH:MM
        # to correctly match against the string slots returned by ScheduleService
        appt_time_str = appointment_time.strftime("%H:%M")

        if appt_time_str not in available_slots:
            raise ValidationError(
                {"detail": "Selected appointment slot is no longer available."}
            )


        appointment = Appointment.objects.create(
        appointment_number=AppointmentService.generate_appointment_number(),
        department=doctor.department,
        **validated_data,
    )
        Queue.objects.create(
            appointment=appointment,
            doctor=doctor,
            appointment_date=appointment_date,
            queue_number=AppointmentService.generate_queue_number(
                doctor,
                appointment_date,
            ),
        )

        return appointment