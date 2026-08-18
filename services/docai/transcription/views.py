import os
import traceback
import base64
import datetime

from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import login
from django.core.files.base import ContentFile
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import HttpResponse
from django.db.models import Count
from django.utils import timezone
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.models import User

from .models import AudioRecord, Transcript, ClinicalDocument, Transcription, HospitalConsultation
from .ai_pipeline import transcribe_audio, process_nlp, structure_clinical_document
from .exports import generate_pdf

from .hospital_service import (
    HospitalService,
    HospitalServiceError,
)

# ══════════════════════════════════════════════════════════════════════════════
#  ADMIN DASHBOARD
# ══════════════════════════════════════════════════════════════════════════════

@staff_member_required
def admin_dashboard(request):
    context = {
        'total_users':      User.objects.count(),
        'total_records':    AudioRecord.objects.count(),
        'total_documents':  ClinicalDocument.objects.count(),
        'approved_documents': ClinicalDocument.objects.filter(is_approved=True).count(),
        'recent_records':   AudioRecord.objects.order_by('-uploaded_at')[:10],
    }
    return render(request, 'transcription/admin_dashboard.html', context)


# ══════════════════════════════════════════════════════════════════════════════
#  DASHBOARD
# ══════════════════════════════════════════════════════════════════════════════

@login_required
def dashboard(request):
    records = (
        AudioRecord.objects
        .filter(doctor=request.user)
        .select_related('transcript__clinicaldocument')
        .order_by('-uploaded_at')
    )
    return render(request, 'transcription/dashboard.html', {'records': records})


# ══════════════════════════════════════════════════════════════════════════════
#  UPLOAD / RECORD AUDIO
# ══════════════════════════════════════════════════════════════════════════════

@login_required
def upload_audio(request):

    # ============================================================
    # HOSPITAL MANAGEMENT SYSTEM CONTEXT
    # ============================================================

    # The consultation ID is passed from:
    #
    # /upload/?hospital_consultation=5
    #
    # For POST requests, it comes from the hidden form field.

    hospital_consultation_id = (
        request.POST.get("hospital_consultation")
        or request.GET.get("hospital_consultation")
    )

    hospital_consultation = None

    if hospital_consultation_id:

        try:

            hospital_consultation = (
                HospitalConsultation.objects.get(
                    pk=hospital_consultation_id
                )
            )

        except (
            HospitalConsultation.DoesNotExist,
            ValueError,
        ):

            messages.error(
                request,
                "Hospital consultation could not be found."
            )

            return redirect("dashboard")

        # --------------------------------------------------------
        # SECURITY CHECK
        # --------------------------------------------------------

        session_doctor_id = request.session.get(
            "hospital_doctor_id"
        )

        if (
            session_doctor_id is None
            or session_doctor_id
            != hospital_consultation.hospital_doctor_id
        ):

            return HttpResponse(
                "You are not authorized to access "
                "this hospital consultation.",
                status=403,
            )

    # ============================================================
    # GET REQUEST
    # ============================================================

    if request.method != "POST":

        return render(
            request,
            "transcription/upload.html",
            {
                "hospital_consultation":
                    hospital_consultation,
            },
        )

    # ============================================================
    # PATIENT INFORMATION
    # ============================================================

    patient_name = request.POST.get(
        "patient_name",
        ""
    ).strip()

    patient_age = request.POST.get(
        "patient_age",
        ""
    ).strip()

    patient_gender = request.POST.get(
        "patient_gender",
        ""
    ).strip()

    patient_contact = request.POST.get(
        "patient_contact",
        ""
    ).strip()

    # ============================================================
    # GET AUDIO FILE
    # ============================================================

    audio_file = request.FILES.get(
        "audio_file"
    )

    # ============================================================
    # FALLBACK: BASE64 RECORDED AUDIO
    # ============================================================

    if not audio_file:

        recorded_audio = request.POST.get(
            "recorded_audio",
            ""
        ).strip()

        if (
            recorded_audio
            and ";base64," in recorded_audio
        ):

            try:

                header, encoded = (
                    recorded_audio.split(
                        ";base64,",
                        1,
                    )
                )

                # Get extension from MIME type
                mime = header.replace(
                    "data:",
                    ""
                )

                ext = (
                    mime
                    .split("/")[-1]
                    .split(";")[0]
                )

                if ext not in [
                    "webm",
                    "ogg",
                    "wav",
                    "mp4",
                    "mp3",
                ]:

                    ext = "webm"

                audio_bytes = (
                    base64.b64decode(
                        encoded
                    )
                )

                if len(audio_bytes) < 100:

                    raise ValueError(
                        "Recording too small — "
                        "likely empty"
                    )

                audio_file = ContentFile(
                    audio_bytes,
                    name=f"recording.{ext}",
                )

                print(
                    "DEBUG: Decoded recording — "
                    f"{len(audio_bytes)} bytes, "
                    f"ext={ext}"
                )

            except Exception as e:

                print(
                    f"DEBUG: Recording decode error — {e}"
                )

                messages.error(
                    request,
                    f"Recording decode failed: {e}"
                )

                return render(
                    request,
                    "transcription/upload.html",
                    {
                        "hospital_consultation":
                            hospital_consultation,
                    },
                )

    # ============================================================
    # NOTHING RECEIVED
    # ============================================================

    if not audio_file:

        messages.error(
            request,
            "No audio file received. "
            "Please upload a file or record live audio."
        )

        return render(
            request,
            "transcription/upload.html",
            {
                "hospital_consultation":
                    hospital_consultation,
            },
        )

    print(
        "DEBUG: audio_file "
        f"name={getattr(audio_file, 'name', 'unknown')} "
        f"size={getattr(audio_file, 'size', '?')}"
    )

    # ============================================================
    # SAVE AUDIO RECORD
    # ============================================================

    record = AudioRecord.objects.create(
        doctor=request.user,
        audio_file=audio_file,
    )

    try:

        audio_path = (
            record.audio_file.path
        )

        print(
            f"DEBUG: audio_path={audio_path}"
        )

        # ========================================================
        # 1. SPEECH TO TEXT
        # ========================================================

        raw_text = transcribe_audio(
            audio_path
        )

        print(
            f"DEBUG: transcribed "
            f"{len(raw_text)} segments"
        )

        # ========================================================
        # 2. NLP PROCESSING
        # ========================================================

        processed_text, entities = (
            process_nlp(raw_text)
        )

        # ========================================================
        # 3. SAVE TRANSCRIPT
        # ========================================================

        transcript = Transcript.objects.create(
            audio=record,
            raw_text=str(raw_text),
            processed_text=processed_text,
        )

        # ========================================================
        # 4. STRUCTURE CLINICAL DOCUMENT
        # ========================================================

        print(
            "========== LOADED UPDATED VIEWS.PY =========="
        )

        print(
            "CALLING structure_clinical_document(entities)"
        )

        sections = (
            structure_clinical_document(
                entities
            )
        )

        print(
            "DEBUG: sections keys="
            f"{list(sections.keys())}"
        )

        # ========================================================
        # 5. SAVE CLINICAL DOCUMENT
        # ========================================================

        clinical_doc = (
            ClinicalDocument.objects.create(
                transcript=transcript,

                patient_name=patient_name,

                patient_age=patient_age,

                patient_gender=patient_gender,

                patient_contact=patient_contact,

                **sections,
            )
        )

        # ========================================================
        # 6. CREATE / LINK TRANSCRIPTION
        # ========================================================
        #
        # IMPORTANT:
        #
        # Your existing upload flow currently creates:
        #
        # AudioRecord
        #      ↓
        # Transcript
        #      ↓
        # ClinicalDocument
        #
        # The Hospital integration uses:
        #
        # HospitalConsultation
        #      ↓
        # Transcription
        #
        # Therefore we create a Transcription record here
        # and associate it with the hospital consultation.
        #
        # ========================================================

        transcription = Transcription.objects.create(

            hospital_consultation=(
                hospital_consultation
            ),

            audio_file=record.audio_file,

            conversation_json=[],

            chief_complaint=sections.get(
                "chief_complaint",
                "",
            ),

            present_illness=sections.get(
                "present_illness",
                "",
            ),

            diagnosis=sections.get(
                "diagnosis",
                "",
            ),

            prescription=sections.get(
                "prescription",
                "",
            ),

            treatment_plan=sections.get(
                "treatment_plan",
                "",
            ),

            follow_up=sections.get(
                "follow_up",
                "",
            ),

            vitals=sections.get(
                "vitals",
                "",
            ),

            past_medical_history=sections.get(
                "history",
                "",
            ),

            patient_name=patient_name,

            patient_age=patient_age,

            patient_gender=patient_gender,

            patient_contact=patient_contact,
        )

        print(
            "DEBUG: Transcription created "
            f"ID={transcription.id}"
        )

        if hospital_consultation:

            print(
                "DEBUG: Linked to HospitalConsultation "
                f"ID={hospital_consultation.id}"
            )

        # ========================================================
        # 7. SUCCESS
        # ========================================================

        messages.success(
            request,
            "Transcription complete! "
            "Review and edit the document below."
        )

        return redirect(
            "view_document",
            pk=clinical_doc.pk,
        )

    except Exception as e:

        traceback.print_exc()

        # Delete AudioRecord if AI processing fails
        record.delete()

        messages.error(
            request,
            f"AI pipeline error: {str(e)}"
        )

        return render(
            request,
            "transcription/upload.html",
            {
                "hospital_consultation":
                    hospital_consultation,
            },
        )

# ══════════════════════════════════════════════════════════════════════════════
#  VIEW / EDIT CLINICAL DOCUMENT
# ══════════════════════════════════════════════════════════════════════════════

@login_required
def view_document(request, pk):

    doc = get_object_or_404(
        ClinicalDocument,
        pk=pk,
        transcript__audio__doctor=request.user,
    )

    # ============================================================
    # APPROVE / EDIT CLINICAL DOCUMENT
    # ============================================================

    if request.method == "POST":

        editable = [
            "patient_name",
            "chief_complaint",
            "history",
            "examination",
            "diagnosis",
            "prescription",
            "treatment_plan",
            "follow_up",
        ]

        # --------------------------------------------------------
        # Update editable fields
        # --------------------------------------------------------

        for field in editable:

            setattr(
                doc,
                field,
                request.POST.get(
                    field,
                    getattr(
                        doc,
                        field,
                        "",
                    ),
                ),
            )

        # --------------------------------------------------------
        # Normal save
        # --------------------------------------------------------

        if "approve" not in request.POST:

            doc.save()

            messages.success(
                request,
                "Changes saved successfully.",
            )

            return redirect(
                "view_document",
                pk=pk,
            )

        # ========================================================
        # APPROVAL
        # ========================================================

        # Save doctor's final modifications first.
        doc.save()

        # --------------------------------------------------------
        # Check whether this document belongs to HMS
        # --------------------------------------------------------

        hospital_consultation = None

        transcription = (
            Transcription.objects
            .filter(
                hospital_consultation__isnull=False,
                audio_file=doc.transcript.audio.audio_file,
            )
            .select_related(
                "hospital_consultation",
            )
            .first()
        )

        if transcription:

            hospital_consultation = (
                transcription.hospital_consultation
            )

        # --------------------------------------------------------
        # HMS consultation exists
        # --------------------------------------------------------

        if hospital_consultation:

            try:

                result = (
                    HospitalService
                    .send_approved_clinical_document(
                        consultation=(
                            hospital_consultation
                        ),

                        clinical_document=doc,
                    )
                )

            except HospitalServiceError as exc:

                messages.error(
                    request,
                    "Clinical document was saved, "
                    "but it could not be sent to the "
                    f"Hospital Management System: {exc}",
                )

                return redirect(
                    "view_document",
                    pk=pk,
                )

            # ----------------------------------------------------
            # Mark approved only after HMS accepts it
            # ----------------------------------------------------

            doc.is_approved = True

            doc.save(
                update_fields=[
                    "is_approved",
                    "updated_at",
                ]
            )

            messages.success(
                request,
                "Clinical document approved and "
                "successfully sent to the "
                "Hospital Management System.",
            )

            return redirect(
                "view_document",
                pk=pk,
            )

        # ========================================================
        # NORMAL DOCAI CONSULTATION
        # ========================================================

        doc.is_approved = True

        doc.save(
            update_fields=[
                "is_approved",
                "updated_at",
            ]
        )

        messages.success(
            request,
            "Document approved and finalised.",
        )

        return redirect(
            "view_document",
            pk=pk,
        )

    # ============================================================
    # DISPLAY DOCUMENT
    # ============================================================

    return render(
        request,
        "transcription/document.html",
        {
            "doc": doc,
        },
    )


# ══════════════════════════════════════════════════════════════════════════════
#  EXPORT PDF
# ══════════════════════════════════════════════════════════════════════════════

@login_required
def export_pdf(request, pk):
    from .exports import generate_pdf, export_transcription_pdf

    # Try ClinicalDocument first
    try:
        doc = ClinicalDocument.objects.get(
            pk=pk,
            transcript__audio__doctor=request.user,
        )
        pdf_bytes = generate_pdf(doc)
        patient  = (doc.patient_name or 'patient').replace(' ', '_').lower()
        date_str = doc.created_at.strftime('%Y%m%d')
        filename = f'DocAI_{patient}_{date_str}_{doc.pk:05d}.pdf'
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
    except ClinicalDocument.DoesNotExist:
        pass
    except Exception as e:
        traceback.print_exc()
        messages.error(request, f'PDF export failed: {e}')
        return redirect('view_document', pk=pk)

    # Fallback: Transcription model
    transcription = Transcription.objects.filter(pk=pk).first()
    if transcription:
        try:
            return export_transcription_pdf(transcription, request.user)
        except Exception as e:
            traceback.print_exc()
            messages.error(request, f'PDF export failed: {e}')
            return redirect('transcription_detail', pk=pk)

    messages.error(request, 'Record not found.')
    return redirect('dashboard')


# ══════════════════════════════════════════════════════════════════════════════
#  EXPORT DOCX
# ══════════════════════════════════════════════════════════════════════════════


#  REGISTER
# ══════════════════════════════════════════════════════════════════════════════

def register_view(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('dashboard')
    else:
        form = UserCreationForm()
    return render(request, 'registration/register.html', {'form': form})


# ══════════════════════════════════════════════════════════════════════════════
#  TRANSCRIPTION VIEWS
# ══════════════════════════════════════════════════════════════════════════════

def transcription_detail(request, pk):
    t = get_object_or_404(Transcription, pk=pk)
    return render(request, 'transcription/detail.html', {'transcription': t})


def transcription_list(request):
    transcriptions = Transcription.objects.order_by('-created_at')
    return render(request, 'transcription/list.html', {'transcriptions': transcriptions})


def search_patient(request):
    query = request.GET.get('q', '').strip()
    results = []
    if query:
        results = Transcription.objects.filter(
            patient_name__icontains=query
        ).values('patient_name').distinct()
    return render(request, 'transcription/search.html', {
        'results': results, 'query': query
    })


def patient_history(request, patient_name):
    records = Transcription.objects.filter(
        patient_name__icontains=patient_name
    ).order_by('-created_at')
    return render(request, 'transcription/patient_history.html', {
        'records': records, 'patient_name': patient_name
    })


def edit_transcription(request, pk):
    t = get_object_or_404(Transcription, pk=pk)
    if request.method == 'POST':
        t.patient_name         = request.POST.get('patient_name', t.patient_name)
        t.patient_age          = request.POST.get('patient_age', t.patient_age)
        t.patient_gender       = request.POST.get('patient_gender', t.patient_gender)
        t.patient_contact      = request.POST.get('patient_contact', t.patient_contact)
        t.chief_complaint      = request.POST.get('chief_complaint', '')
        t.present_illness      = request.POST.get('present_illness', '')
        t.diagnosis            = request.POST.get('diagnosis', '')
        t.prescription         = request.POST.get('prescription', '')
        t.treatment_plan       = request.POST.get('treatment_plan', '')
        t.follow_up            = request.POST.get('follow_up', '')
        t.vitals               = request.POST.get('vitals', '')
        t.past_medical_history = request.POST.get('past_medical_history', '')
        t.save()
        messages.success(request, 'Transcription updated successfully!')
        return redirect('transcription_detail', pk=pk)
    return render(request, 'transcription/edit.html', {'t': t})

@login_required
def hospital_consultation(
    request,
    pk,
):

    consultation = get_object_or_404(
        HospitalConsultation,
        pk=pk,
    )

    # --------------------------------------------------------
    # Security check
    # --------------------------------------------------------

    session_doctor_id = request.session.get(
        "hospital_doctor_id"
    )

    if (
        session_doctor_id is None
        or session_doctor_id
        != consultation.hospital_doctor_id
    ):

        from django.http import HttpResponseForbidden

        return HttpResponseForbidden(
            "You are not authorized to access "
            "this consultation."
        )

    return render(
        request,
        "transcription/hospital_consultation.html",
        {
            "consultation": consultation,
        },
    )