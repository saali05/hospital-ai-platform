import logging
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db import transaction
from appointments.models import Appointment, AppointmentStatus
from .tasks import send_appointment_booked_email_task, send_consultation_completed_email_task, send_appointment_cancelled_email_task

logger = logging.getLogger(__name__)

def safe_queue_task(task, *args, **kwargs):
    try:
        task.delay(*args, **kwargs)
    except Exception as e:
        logger.error(f"Failed to queue Celery task {task.name}: {e}")

@receiver(post_save, sender=Appointment)
def appointment_post_save(sender, instance, created, **kwargs):
    if created:
        if instance.status == AppointmentStatus.BOOKED:
            transaction.on_commit(lambda: safe_queue_task(send_appointment_booked_email_task, instance.id))
    else:
        update_fields = kwargs.get('update_fields')
        if update_fields is None or 'status' in update_fields:
            if instance.status == AppointmentStatus.COMPLETED:
                transaction.on_commit(lambda: safe_queue_task(send_consultation_completed_email_task, instance.id))
            elif instance.status == AppointmentStatus.CANCELLED:
                transaction.on_commit(lambda: safe_queue_task(send_appointment_cancelled_email_task, instance.id))
