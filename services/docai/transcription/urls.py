# transcription/urls.py  —  COMPLETE FILE (replace your existing one)
from .views import register_view
from django.urls import path
from . import views
from .views import export_pdf

#implement Hoapital Management System (HMS) 
from .integration_views import (
    CreateHospitalConsultationAPIView,
    HospitalConsultationAudioAPIView,
    HospitalConsultationDetailAPIView,
    ApproveHospitalConsultationAPIView,
)
from .hospital_launch import hospital_launch


urlpatterns = [
    path('',                              views.dashboard,            name='dashboard'),
    path('upload/',                       views.upload_audio,         name='upload_audio'),
    path('document/<int:pk>/',            views.view_document,        name='view_document'),
    path('document/<int:pk>/export/pdf/', views.export_pdf,           name='export_pdf'),
    path('admin-dashboard/',              views.admin_dashboard,      name='admin_dashboard'),
    path('register/',                     register_view,              name='register'),
    path('document/<int:pk>/download/', views.export_pdf,             name='download_pdf'),
    path('list/',                         views.transcription_list,   name='transcription_list'),
    path('record/<int:pk>/',              views.transcription_detail, name='transcription_detail'),
    path('search/',                       views.search_patient,       name='search_patient'),
    path('patient/<str:patient_name>/',   views.patient_history,      name='patient_history'),
    path('record/<int:pk>/edit/',         views.edit_transcription,   name='edit_transcription'),
#implement Hoapital Management System (HMS) 
    path(
    'api/hospital/consultations/',
    CreateHospitalConsultationAPIView.as_view(),
    name='hospital_create_consultation',
),

    path(
    'api/hospital/consultations/<int:pk>/audio/',
    HospitalConsultationAudioAPIView.as_view(),
    name='hospital_consultation_audio',
),

    path(
    'api/hospital/consultations/<int:pk>/',
    HospitalConsultationDetailAPIView.as_view(),
    name='hospital_consultation_detail',
),

    path(
    'api/hospital/consultations/<int:pk>/approve/',
    ApproveHospitalConsultationAPIView.as_view(),
    name='hospital_consultation_approve',
),
    path(
    "hospital/launch/",
    hospital_launch,
    name="hospital_launch",
),
    path(
    "hospital/consultation/<int:pk>/",
    views.hospital_consultation,
    name="hospital_consultation",
),

]