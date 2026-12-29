#implement Hoapital Management System (HMS) 
import os

from django.utils import timezone

from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .ai_pipeline import (
    transcribe_audio,
    process_nlp,
    structure_clinical_document,
)

from .models import (
    HospitalConsultation,
    Transcription,
)

from .integration_auth import (
    HospitalAPIKeyAuthentication,
)
from .hospital_service import (
    HospitalService,
    HospitalServiceError,
)


class CreateHospitalConsultationAPIView(APIView):

    authentication_classes = [
        HospitalAPIKeyAuthentication
    ]

    def post(self, request):

        appointment_id = request.data.get(
            "hospital_appointment_id"
        )

        patient_id = request.data.get(
            "hospital_patient_id"
        )

        doctor_id = request.data.get(
            "hospital_doctor_id"
        )

        if not all([
            appointment_id,
            patient_id,
            doctor_id,
        ]):
            return Response(
                {
                    "detail": (
                        "hospital_appointment_id, "
                        "hospital_patient_id and "
                        "hospital_doctor_id are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        consultation, created = (
            HospitalConsultation.objects.get_or_create(
                hospital_appointment_id=appointment_id,
                defaults={
                    "hospital_patient_id": patient_id,
                    "hospital_doctor_id": doctor_id,
                },
            )
        )

        if not created:

            if (
                consultation.hospital_patient_id
                != int(patient_id)
                or
                consultation.hospital_doctor_id
                != int(doctor_id)
            ):
                return Response(
                    {
                        "detail":
                        "Appointment identity does not match "
                        "existing consultation."
                    },
                    status=status.HTTP_409_CONFLICT,
                )

        return Response(
            {
                "id": consultation.id,
                "hospital_appointment_id":
                    consultation.hospital_appointment_id,
                "hospital_patient_id":
                    consultation.hospital_patient_id,
                "hospital_doctor_id":
                    consultation.hospital_doctor_id,
                "status": consultation.status,
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )


class HospitalConsultationAudioAPIView(APIView):

    authentication_classes = [
        HospitalAPIKeyAuthentication
    ]

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    def post(self, request, pk):

        try:
            consultation = (
                HospitalConsultation.objects.get(pk=pk)
            )
        except HospitalConsultation.DoesNotExist:

            return Response(
                {"detail": "Consultation not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        audio_file = request.FILES.get("audio")

        if not audio_file:

            return Response(
                {"detail": "Audio file is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        consultation.status = "PROCESSING"
        consultation.save(
            update_fields=["status", "updated_at"]
        )

        try:

            transcription = Transcription.objects.create(
                audio_file=audio_file
            )

            audio_path = transcription.audio_file.path

            segments = transcribe_audio(
                audio_path
            )

            processed_text, labeled_segments = (
                process_nlp(segments)
            )

            clinical_data = (
                structure_clinical_document(
                    labeled_segments
                )
            )

            transcription.conversation_json = (
                labeled_segments
            )

            transcription.chief_complaint = (
                clinical_data.get(
                    "chief_complaint",
                    ""
                )
            )

            transcription.present_illness = (
                clinical_data.get(
                    "present_illness",
                    ""
                )
            )

            transcription.diagnosis = (
                clinical_data.get(
                    "diagnosis",
                    ""
                )
            )

            transcription.prescription = (
                clinical_data.get(
                    "prescription",
                    ""
                )
            )

            transcription.treatment_plan = (
                clinical_data.get(
                    "treatment_plan",
                    ""
                )
            )

            transcription.follow_up = (
                clinical_data.get(
                    "follow_up",
                    ""
                )
            )

            transcription.vitals = (
                clinical_data.get(
                    "vitals",
                    ""
                )
            )

            transcription.past_medical_history = (
                clinical_data.get(
                    "history",
                    ""
                )
            )

            transcription.save()

            consultation.transcription = (
                transcription
            )

            consultation.status = (
                "READY_FOR_REVIEW"
            )

            consultation.save()

            return Response(
                {
                    "consultation_id":
                        consultation.id,

                    "transcription_id":
                        transcription.id,

                    "status":
                        consultation.status,

                    "clinical_document": {
                        "chief_complaint":
                            transcription.chief_complaint,

                        "present_illness":
                            transcription.present_illness,

                        "diagnosis":
                            transcription.diagnosis,

                        "prescription":
                            transcription.prescription,

                        "treatment_plan":
                            transcription.treatment_plan,

                        "follow_up":
                            transcription.follow_up,

                        "vitals":
                            transcription.vitals,

                        "past_medical_history":
                            transcription.past_medical_history,
                    }
                },
                status=status.HTTP_201_CREATED,
            )

        except Exception as exc:

            consultation.status = "FAILED"
            consultation.save(
                update_fields=["status", "updated_at"]
            )

            return Response(
                {
                    "detail":
                        "Medical transcription failed.",
                    "error": str(exc),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class HospitalConsultationDetailAPIView(APIView):

    authentication_classes = [
        HospitalAPIKeyAuthentication
    ]

    def get(self, request, pk):

        try:
            consultation = (
                HospitalConsultation.objects
                .select_related("transcription")
                .get(pk=pk)
            )

        except HospitalConsultation.DoesNotExist:

            return Response(
                {"detail": "Consultation not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        transcription = consultation.transcription

        data = {
            "id": consultation.id,
            "hospital_appointment_id":
                consultation.hospital_appointment_id,

            "hospital_patient_id":
                consultation.hospital_patient_id,

            "hospital_doctor_id":
                consultation.hospital_doctor_id,

            "status":
                consultation.status,

            "approved_at":
                consultation.approved_at,
        }

        if transcription:

            data["transcription"] = {
                "id": transcription.id,
                "conversation":
                    transcription.conversation_json,

                "chief_complaint":
                    transcription.chief_complaint,

                "present_illness":
                    transcription.present_illness,

                "diagnosis":
                    transcription.diagnosis,

                "prescription":
                    transcription.prescription,

                "treatment_plan":
                    transcription.treatment_plan,

                "follow_up":
                    transcription.follow_up,

                "vitals":
                    transcription.vitals,

                "past_medical_history":
                    transcription.past_medical_history,
            }

        return Response(data)

class ApproveHospitalConsultationAPIView(APIView):

    authentication_classes = [
        HospitalAPIKeyAuthentication
    ]

    def post(self, request, pk):

        try:
            consultation = (
                HospitalConsultation.objects
                .select_related("transcription")
                .get(pk=pk)
            )

        except HospitalConsultation.DoesNotExist:

            return Response(
                {"detail": "Consultation not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not consultation.transcription:

            return Response(
                {
                    "detail":
                    "Consultation has no transcription."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if consultation.status == "APPROVED":

            return Response(
                {
                    "detail":
                    "Consultation is already approved."
                },
                status=status.HTTP_409_CONFLICT,
            )

        clinical_data = request.data.get("clinical_data", {})
        transcription = consultation.transcription

        if clinical_data:
            if "chief_complaint" in clinical_data:
                transcription.chief_complaint = clinical_data["chief_complaint"]
            if "present_illness" in clinical_data:
                transcription.present_illness = clinical_data["present_illness"]
            if "diagnosis" in clinical_data:
                transcription.diagnosis = clinical_data["diagnosis"]
            if "prescription" in clinical_data:
                transcription.prescription = clinical_data["prescription"]
            if "treatment_plan" in clinical_data:
                transcription.treatment_plan = clinical_data["treatment_plan"]
            if "follow_up" in clinical_data:
                transcription.follow_up = clinical_data["follow_up"]
            if "vitals" in clinical_data:
                transcription.vitals = clinical_data["vitals"]
            if "history" in clinical_data or "past_medical_history" in clinical_data:
                transcription.past_medical_history = clinical_data.get("history", clinical_data.get("past_medical_history", ""))
            transcription.save()

        class ClinicalDocWrapper:
            def __init__(self, t, c_data):
                self.id = t.id
                self.patient_name = t.patient_name
                self.patient_age = t.patient_age
                self.patient_gender = t.patient_gender
                self.patient_contact = t.patient_contact
                self.chief_complaint = t.chief_complaint
                self.present_illness = t.present_illness
                self.history = t.past_medical_history
                self.examination = c_data.get("examination", "")
                self.diagnosis = t.diagnosis
                self.prescription = t.prescription
                self.treatment_plan = t.treatment_plan
                self.follow_up = t.follow_up
                self.vitals = t.vitals
                self.lab_tests = c_data.get("lab_tests", "")
                self.updated_at = timezone.now()

        doc_obj = ClinicalDocWrapper(transcription, clinical_data)

        try:
            hms_result = HospitalService.send_approved_clinical_document(
                consultation=consultation,
                clinical_document=doc_obj,
            )
        except HospitalServiceError as exc:
            return Response(
                {
                    "detail": "Hospital Management System synchronization failed.",
                    "error": str(exc),
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        consultation.status = "APPROVED"
        consultation.approved_at = timezone.now()

        consultation.save(
            update_fields=[
                "status",
                "approved_at",
                "updated_at",
            ]
        )

        return Response(
            {
                "consultation_id": consultation.id,
                "status": consultation.status,
                "approved_at": consultation.approved_at,
                "hms_result": hms_result,
            }
        )