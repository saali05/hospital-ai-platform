import hashlib
import hmac
import time

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth import login
from django.http import HttpResponseBadRequest
from django.shortcuts import get_object_or_404
from django.shortcuts import redirect

from .models import HospitalConsultation


def hospital_launch(request):

    # ========================================================
    # 1. Get token from URL
    # ========================================================

    token = request.GET.get("token")

    if not token:

        return HttpResponseBadRequest(
            "Missing launch token."
        )

    # ========================================================
    # 2. Parse token
    #
    # Format:
    #
    # consultation_id:
    # doctor_id:
    # timestamp:
    # signature
    # ========================================================

    try:

        parts = token.split(":")

        if len(parts) != 4:

            raise ValueError(
                "Invalid token format."
            )

        consultation_id = int(
            parts[0]
        )

        doctor_id = int(
            parts[1]
        )

        timestamp = int(
            parts[2]
        )

        received_signature = parts[3]

    except (
        ValueError,
        TypeError,
    ):

        return HttpResponseBadRequest(
            "Invalid launch token."
        )

    # ========================================================
    # 3. Check token expiration
    #
    # Token lifetime = 5 minutes
    # ========================================================

    current_timestamp = int(
        time.time()
    )

    token_age = (
        current_timestamp - timestamp
    )

    if abs(token_age) > 300:

        return HttpResponseBadRequest(
            "Launch token has expired."
        )

    # ========================================================
    # 4. Recreate original message
    # ========================================================

    message = (
        f"{consultation_id}:"
        f"{doctor_id}:"
        f"{timestamp}"
    )

    # ========================================================
    # 5. Get shared secret
    # ========================================================

    secret = getattr(
        settings,
        "HOSPITAL_DOCAI_SHARED_SECRET",
        None,
    )

    if not secret:

        return HttpResponseBadRequest(
            "Hospital integration secret "
            "is not configured."
        )

    # ========================================================
    # 6. Generate expected signature
    # ========================================================

    expected_signature = hmac.new(
        secret.encode("utf-8"),
        message.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    # ========================================================
    # 7. Secure signature comparison
    # ========================================================

    if not hmac.compare_digest(
        received_signature,
        expected_signature,
    ):

        return HttpResponseBadRequest(
            "Invalid launch signature."
        )

    # ========================================================
    # 8. Find the DocAI consultation
    # ========================================================

    try:

        consultation = (
            HospitalConsultation.objects.get(
                id=consultation_id,
                hospital_doctor_id=doctor_id,
            )
        )

    except HospitalConsultation.DoesNotExist:

        return HttpResponseBadRequest(
            "Hospital consultation not found."
        )

    # ========================================================
    # 9. Create / get local DocAI doctor user
    # ========================================================

    User = get_user_model()

    username = (
        f"hms_doctor_{doctor_id}"
    )

    user, created = (
        User.objects.get_or_create(
            username=username,
        )
    )

    # ========================================================
    # 10. Configure newly created user
    # ========================================================

    if created:

        user.set_unusable_password()

        user.first_name = "HMS"

        user.last_name = (
            f"Doctor {doctor_id}"
        )

        user.save()

    # ========================================================
    # 11. Login doctor into DocAI
    # ========================================================

    login(
        request,
        user,
    )

    # ========================================================
    # 12. Store active consultation in session
    # ========================================================

    request.session[
        "hospital_consultation_id"
    ] = consultation.id

    request.session[
        "hospital_doctor_id"
    ] = doctor_id

    request.session[
        "hospital_patient_id"
    ] = (
        consultation.hospital_patient_id
    )

    request.session[
        "hospital_appointment_id"
    ] = (
        consultation.hospital_appointment_id
    )

    # ========================================================
    # 13. Open DocAI consultation page
    # ========================================================

    return redirect(
        "hospital_consultation",
        pk=consultation.id,
    )