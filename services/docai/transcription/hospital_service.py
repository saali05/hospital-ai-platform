import hashlib
import hmac
import json
import time

import requests

from django.conf import settings


class HospitalServiceError(Exception):
    """Raised when communication with HMS fails."""
    pass


class HospitalService:

    @staticmethod
    def _create_signature(payload, timestamp):
        """
        Create HMAC-SHA256 signature for communication
        between DocAI and Hospital Management System.
        """

        secret = getattr(
            settings,
            "HOSPITAL_DOCAI_SHARED_SECRET",
            None,
        )

        if not secret:
            raise HospitalServiceError(
                "HOSPITAL_DOCAI_SHARED_SECRET is not configured."
            )

        payload_json = json.dumps(
            payload,
            sort_keys=True,
            separators=(",", ":"),
        )

        message = f"{timestamp}.{payload_json}"

        signature = hmac.new(
            secret.encode("utf-8"),
            message.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        return signature

    @classmethod
    def send_approved_clinical_document(
        cls,
        consultation,
        clinical_document,
    ):
        """
        Send an approved DocAI clinical document
        to the Hospital Management System.
        """

        base_url = getattr(
            settings,
            "HOSPITAL_API_BASE_URL",
            None,
        )

        if not base_url:
            raise HospitalServiceError(
                "HOSPITAL_API_BASE_URL is not configured."
            )

        base_url = base_url.rstrip("/")

        endpoint = (
            f"{base_url}"
            "/api/integrations/docai/"
            "clinical-result/"
        )

        payload = {
            "docai_consultation_id": consultation.id,

            "hospital_appointment_id":
                consultation.hospital_appointment_id,

            "hospital_patient_id":
                consultation.hospital_patient_id,

            "hospital_doctor_id":
                consultation.hospital_doctor_id,

            "clinical_document_id":
                clinical_document.id,

            "patient": {
                "name":
                    clinical_document.patient_name,

                "age":
                    clinical_document.patient_age,

                "gender":
                    clinical_document.patient_gender,

                "contact":
                    clinical_document.patient_contact,
            },

            "clinical_data": {
                "chief_complaint":
                    clinical_document.chief_complaint,

                "present_illness":
                    clinical_document.present_illness,

                "history":
                    clinical_document.history,

                "examination":
                    clinical_document.examination,

                "diagnosis":
                    clinical_document.diagnosis,

                "prescription":
                    clinical_document.prescription,

                "treatment_plan":
                    clinical_document.treatment_plan,

                "follow_up":
                    clinical_document.follow_up,

                "vitals":
                    clinical_document.vitals,

                "lab_tests":
                    clinical_document.lab_tests,
            },

            "approved_at": (
                clinical_document.updated_at.isoformat()
            ),
        }

        timestamp = str(
            int(time.time())
        )

        signature = cls._create_signature(
            payload,
            timestamp,
        )

        headers = {
            "Content-Type": "application/json",

            "X-DocAI-Timestamp":
                timestamp,

            "X-DocAI-Signature":
                signature,
        }

        try:

            response = requests.post(
                endpoint,
                json=payload,
                headers=headers,
                timeout=15,
            )

        except requests.RequestException as exc:

            raise HospitalServiceError(
                f"Unable to connect to Hospital Management "
                f"System: {exc}"
            )

        if response.status_code not in (
            200,
            201,
        ):

            try:
                response_data = (
                    response.json()
                )
            except ValueError:
                response_data = response.text

            raise HospitalServiceError(
                "Hospital Management System rejected "
                f"the clinical document "
                f"(HTTP {response.status_code}): "
                f"{response_data}"
            )

        try:

            return response.json()

        except ValueError:

            return {
                "status": "success",
                "raw_response":
                    response.text,
            }