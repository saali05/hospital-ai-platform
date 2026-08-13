import logging
from celery import shared_task
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from appointments.models import Appointment

logger = logging.getLogger(__name__)

@shared_task(bind=True, max_retries=3, ignore_result=True)
def send_appointment_booked_email_task(self, appointment_id):
    logger.info(f"[Task Received] send_appointment_booked_email_task for Appointment #{appointment_id}")
    try:
        logger.info(f"[Task Started] Fetching Appointment #{appointment_id} from database...")
        appointment = Appointment.objects.get(id=appointment_id)
        
        # Email to Patient
        patient_subject = "Appointment Confirmation"
        patient_context = {
            "hospital_name": "Antigravity General Hospital",
            "patient_name": appointment.patient.user.get_full_name(),
            "appointment_number": appointment.appointment_number,
            "doctor_name": appointment.doctor.user.get_full_name(),
            "department": appointment.department.name,
            "appointment_date": appointment.appointment_date.strftime("%B %d, %Y"),
            "appointment_time": appointment.appointment_time.strftime("%I:%M %p"),
            "reason": appointment.reason or "Not specified",
        }
        logger.info("[Rendering] Generating HTML for Patient email...")
        patient_html = render_to_string("emails/appointment_booked_patient.html", patient_context)
        
        logger.info("[SMTP Connection] Attempting to connect and send Patient email...")
        send_mail(
            subject=patient_subject,
            message="Your appointment has been successfully booked.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[appointment.patient.user.email],
            html_message=patient_html,
            fail_silently=False,
        )
        logger.info("[Email Sent] Patient confirmation email sent successfully.")

        # Email to Doctor
        doctor_subject = "New Appointment Assigned"
        doctor_context = {
            "hospital_name": "Antigravity General Hospital",
            "doctor_name": appointment.doctor.user.get_full_name(),
            "patient_name": appointment.patient.user.get_full_name(),
            "appointment_number": appointment.appointment_number,
            "appointment_date": appointment.appointment_date.strftime("%B %d, %Y"),
            "appointment_time": appointment.appointment_time.strftime("%I:%M %p"),
            "reason": appointment.reason or "Not specified",
        }
        logger.info("[Rendering] Generating HTML for Doctor email...")
        doctor_html = render_to_string("emails/appointment_booked_doctor.html", doctor_context)
        
        # Diagnostic Logging Before Doctor Email
        recipient_list = [appointment.doctor.user.email]
        logger.info(f"--- DIAGNOSTICS FOR DOCTOR EMAIL ---")
        logger.info(f"Appointment ID: {appointment.id}")
        logger.info(f"Doctor ID: {appointment.doctor.id}")
        logger.info(f"Doctor Name: {appointment.doctor.user.get_full_name()}")
        logger.info(f"Doctor User ID: {appointment.doctor.user.id}")
        logger.info(f"Doctor Email: {appointment.doctor.user.email}")
        logger.info(f"Patient Name: {appointment.patient.user.get_full_name()}")
        logger.info(f"Patient Email: {appointment.patient.user.email}")
        logger.info(f"Final Recipient List: {recipient_list}")
        logger.info(f"------------------------------------")

        if not appointment.doctor.user.email:
            logger.error(f"Doctor {appointment.doctor.id} has a missing email address!")

        logger.info("[SMTP Connection] Attempting to connect and send Doctor email...")
        send_mail(
            subject=doctor_subject,
            message="A new patient appointment has been assigned to you.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipient_list,
            html_message=doctor_html,
            fail_silently=False,
        )
        logger.info("[Email Sent] Doctor notification email sent successfully.")

        logger.info(f"[Task Completed] Booking emails finished for Appointment #{appointment_id}")

    except Exception as exc:
        logger.error(f"[Task Failed] Exception in send_appointment_booked_email_task: {type(exc).__name__}: {exc}")
        raise self.retry(exc=exc, countdown=60)


@shared_task(bind=True, max_retries=3, ignore_result=True)
def send_consultation_completed_email_task(self, appointment_id):
    logger.info(f"[Task Received] send_consultation_completed_email_task for Appointment #{appointment_id}")
    try:
        logger.info(f"[Task Started] Fetching Appointment #{appointment_id} from database...")
        appointment = Appointment.objects.get(id=appointment_id)
        
        # Email to Patient
        patient_subject = "Consultation Completed"
        patient_context = {
            "hospital_name": "Antigravity General Hospital",
            "patient_name": appointment.patient.user.get_full_name(),
            "doctor_name": appointment.doctor.user.get_full_name(),
            "consultation_date": appointment.appointment_date.strftime("%B %d, %Y"),
            "appointment_number": appointment.appointment_number,
            "portal_url": "http://localhost:5173/patient/records",  # assuming standard local frontend port
        }
        logger.info("[Rendering] Generating HTML for Patient email...")
        patient_html = render_to_string("emails/consultation_completed.html", patient_context)
        
        logger.info("[SMTP Connection] Attempting to connect and send Patient email...")
        send_mail(
            subject=patient_subject,
            message="Your consultation has been completed successfully.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[appointment.patient.user.email],
            html_message=patient_html,
            fail_silently=False,
        )
        logger.info("[Email Sent] Patient consultation email sent successfully.")

        logger.info(f"[Task Completed] Consultation email finished for Appointment #{appointment_id}")

    except Exception as exc:
        logger.error(f"[Task Failed] Exception in send_consultation_completed_email_task: {type(exc).__name__}: {exc}")
        raise self.retry(exc=exc, countdown=60)


@shared_task(bind=True, max_retries=3, ignore_result=True)
def send_appointment_cancelled_email_task(self, appointment_id):
    logger.info(f"[Task Received] send_appointment_cancelled_email_task for Appointment #{appointment_id}")
    try:
        logger.info(f"[Task Started] Fetching Appointment #{appointment_id} from database...")
        appointment = Appointment.objects.get(id=appointment_id)
        
        # Email to Doctor
        doctor_subject = "Appointment Cancelled"
        doctor_context = {
            "hospital_name": "Antigravity General Hospital",
            "doctor_name": appointment.doctor.user.get_full_name(),
            "patient_name": appointment.patient.user.get_full_name(),
            "appointment_number": appointment.appointment_number,
            "appointment_date": appointment.appointment_date.strftime("%B %d, %Y"),
            "appointment_time": appointment.appointment_time.strftime("%I:%M %p"),
            "reason": appointment.reason or "No reason provided",
        }
        logger.info("[Rendering] Generating HTML for Doctor cancellation email...")
        doctor_html = render_to_string("emails/appointment_cancelled.html", doctor_context)
        
        logger.info("[SMTP Connection] Attempting to connect and send cancellation email...")
        send_mail(
            subject=doctor_subject,
            message="A patient has cancelled their appointment.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[appointment.doctor.user.email],
            html_message=doctor_html,
            fail_silently=False,
        )
        logger.info("[Email Sent] Doctor cancellation email sent successfully.")

        logger.info(f"[Task Completed] Cancellation email finished for Appointment #{appointment_id}")

    except Exception as exc:
        logger.error(f"[Task Failed] Exception in send_appointment_cancelled_email_task: {type(exc).__name__}: {exc}")
        raise self.retry(exc=exc, countdown=60)
