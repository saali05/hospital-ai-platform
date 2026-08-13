from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from datetime import date, time
from accounts.models import UserRole
from departments.models import Department
from doctors.models import Doctor
from patients.models import Patient, MedicalRecord
from appointments.models import Appointment, AppointmentStatus

User = get_user_model()


class MedicalRecordTests(APITestCase):

    def setUp(self):
        # Create Department
        self.department = Department.objects.create(
            name="Cardiology",
            code="CARD",
            consultation_fee=150.00,
            floor="2nd",
            room_number="201",
        )

        # Create Doctor 1 User
        self.doc_user1 = User.objects.create_user(
            username="doctor1",
            password="password123",
            role=UserRole.DOCTOR,
            email="doc1@hospital.com",
        )
        self.doctor1 = Doctor.objects.create(
            user=self.doc_user1,
            department=self.department,
            doctor_code="DOC001",
            qualification="MD",
            specialization="Cardiology",
            experience=10,
            consultation_fee=150.00,
            license_number="LIC001",
            phone="1234567890",
        )

        # Create Doctor 2 User (another doctor)
        self.doc_user2 = User.objects.create_user(
            username="doctor2",
            password="password123",
            role=UserRole.DOCTOR,
            email="doc2@hospital.com",
        )
        self.doctor2 = Doctor.objects.create(
            user=self.doc_user2,
            department=self.department,
            doctor_code="DOC002",
            qualification="MBBS",
            specialization="Cardiology",
            experience=5,
            consultation_fee=100.00,
            license_number="LIC002",
            phone="0987654321",
        )

        # Create Patient 1 User
        self.pat_user1 = User.objects.create_user(
            username="patient1",
            password="password123",
            role=UserRole.PATIENT,
            email="pat1@gmail.com",
        )
        self.patient1 = Patient.objects.create(
            user=self.pat_user1,
            patient_id="PAT001",
            date_of_birth=date(1990, 1, 1),
            gender="Male",
            blood_group="O+",
            phone="1112223333",
            address="123 Main St",
            city="Metropolis",
            state="NY",
            country="USA",
            pincode="10001",
        )

        # Create Patient 2 User
        self.pat_user2 = User.objects.create_user(
            username="patient2",
            password="password123",
            role=UserRole.PATIENT,
            email="pat2@gmail.com",
        )
        self.patient2 = Patient.objects.create(
            user=self.pat_user2,
            patient_id="PAT002",
            date_of_birth=date(1995, 5, 5),
            gender="Female",
            blood_group="A-",
            phone="4445556666",
            address="456 Elm St",
            city="Gotham",
            state="NJ",
            country="USA",
            pincode="20002",
        )

        # Create Admin User
        self.admin_user = User.objects.create_superuser(
            username="adminuser",
            password="password123",
            role=UserRole.ADMIN,
            email="admin@hospital.com",
        )

        # Create Appointments
        self.completed_appointment = Appointment.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            department=self.department,
            appointment_number="APT0001",
            appointment_date=date.today(),
            appointment_time=time(10, 0),
            status=AppointmentStatus.COMPLETED,
        )

        self.booked_appointment = Appointment.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            department=self.department,
            appointment_number="APT0002",
            appointment_date=date.today(),
            appointment_time=time(11, 0),
            status=AppointmentStatus.BOOKED,
        )

        self.other_patient_appointment = Appointment.objects.create(
            patient=self.patient2,
            doctor=self.doctor1,
            department=self.department,
            appointment_number="APT0003",
            appointment_date=date.today(),
            appointment_time=time(12, 0),
            status=AppointmentStatus.COMPLETED,
        )

        self.urls_list_create = reverse("medical-record-list")

    def test_create_medical_record_success(self):
        """Doctor 1 creates a record for their completed appointment successfully."""
        self.client.force_authenticate(user=self.doc_user1)
        data = {
            "patient": self.patient1.id,
            "doctor": self.doctor1.id,
            "appointment": self.completed_appointment.id,
            "symptoms": "Fever, cough",
            "diagnosis": "Common Cold",
            "treatment": "Rest and fluids",
            "blood_pressure": "120/80",
            "temperature": 98.6,
            "pulse_rate": 72,
            "respiratory_rate": 16,
            "oxygen_saturation": 98,
            "height": 175.0,
            "weight": 70.0,
            "notes": "Follow up in 3 days",
        }
        response = self.client.post(self.urls_list_create, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(MedicalRecord.objects.count(), 1)
        record = MedicalRecord.objects.first()
        self.assertEqual(record.diagnosis, "Common Cold")
        self.assertEqual(record.oxygen_saturation, 98)

    def test_create_medical_record_uncompleted_appointment(self):
        """Cannot create medical record for an appointment that is not COMPLETED."""
        self.client.force_authenticate(user=self.doc_user1)
        data = {
            "patient": self.patient1.id,
            "doctor": self.doctor1.id,
            "appointment": self.booked_appointment.id,
            "symptoms": "Chest pain",
            "diagnosis": "Angina",
            "treatment": "Nitro",
        }
        response = self.client.post(self.urls_list_create, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("appointment", response.data)

    def test_create_medical_record_wrong_patient(self):
        """Cannot create medical record if appointment patient does not match selected patient."""
        self.client.force_authenticate(user=self.doc_user1)
        # Completed appointment belongs to Patient 1, but we pass Patient 2
        data = {
            "patient": self.patient2.id,
            "doctor": self.doctor1.id,
            "appointment": self.completed_appointment.id,
            "symptoms": "Headache",
        }
        response = self.client.post(self.urls_list_create, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("appointment", response.data)

    def test_create_medical_record_wrong_doctor(self):
        """Cannot create medical record if doctor does not match logged in doctor."""
        self.client.force_authenticate(user=self.doc_user1)
        # Attempting to create a record for Doctor 2, even though Doctor 1 is logged in
        data = {
            "patient": self.patient1.id,
            "doctor": self.doctor2.id,
            "appointment": self.completed_appointment.id,
            "symptoms": "Headache",
        }
        response = self.client.post(self.urls_list_create, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("doctor", response.data)

    def test_create_medical_record_duplicate_appointment(self):
        """Cannot create more than one medical record per appointment."""
        # First record
        MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Flu",
        )
        self.client.force_authenticate(user=self.doc_user1)
        data = {
            "patient": self.patient1.id,
            "doctor": self.doctor1.id,
            "appointment": self.completed_appointment.id,
            "symptoms": "Flu repeated",
        }
        response = self.client.post(self.urls_list_create, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("appointment", response.data)

    def test_patient_cannot_create_record(self):
        """Patients are not allowed to create medical records."""
        self.client.force_authenticate(user=self.pat_user1)
        data = {
            "patient": self.patient1.id,
            "doctor": self.doctor1.id,
            "appointment": self.completed_appointment.id,
            "symptoms": "Flu",
        }
        response = self.client.post(self.urls_list_create, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_update_medical_record_success(self):
        """Doctor who created the record can update it."""
        record = MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Mild Flu",
            diagnosis="Flu",
            treatment="Rest",
        )
        self.client.force_authenticate(user=self.doc_user1)
        url = reverse("medical-record-detail", args=[record.id])
        data = {
            "symptoms": "Severe Flu",
            "diagnosis": "Influenza A",
        }
        response = self.client.put(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        record.refresh_from_db()
        self.assertEqual(record.symptoms, "Severe Flu")
        self.assertEqual(record.diagnosis, "Influenza A")

    def test_update_medical_record_other_doctor_fails(self):
        """Doctor 2 cannot update a medical record belonging to Doctor 1."""
        record = MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Mild Flu",
        )
        self.client.force_authenticate(user=self.doc_user2)
        url = reverse("medical-record-detail", args=[record.id])
        data = {
            "symptoms": "Hacked Symptoms",
        }
        response = self.client.put(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


    def test_update_immutable_fields_fails(self):
        """Cannot change patient, doctor or appointment during record updates."""
        record = MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Mild Flu",
        )
        self.client.force_authenticate(user=self.doc_user1)
        url = reverse("medical-record-detail", args=[record.id])
        # Attempt to change patient to patient2
        data = {
            "patient": self.patient2.id,
            "symptoms": "Updated Flu",
        }
        response = self.client.put(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("patient", response.data)

    def test_get_queryset_filtering(self):
        """Admin/Doctor can see all records; Patient can only see their own."""
        # Create record 1 (Patient 1)
        rec1 = MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Flu 1",
        )
        # Create record 2 (Patient 2)
        rec2 = MedicalRecord.objects.create(
            patient=self.patient2,
            doctor=self.doctor1,
            appointment=self.other_patient_appointment,
            symptoms="Flu 2",
        )

        # Logged in as Patient 1 - should only see record 1
        self.client.force_authenticate(user=self.pat_user1)
        response = self.client.get(self.urls_list_create)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Depending on pagination structure, let's extract results
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], rec1.id)

        # Logged in as Doctor 1 - should see both records
        self.client.force_authenticate(user=self.doc_user1)
        response = self.client.get(self.urls_list_create)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 2)

        # Logged in as Admin - should see both records
        self.client.force_authenticate(user=self.admin_user)
        response = self.client.get(self.urls_list_create)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 2)

    def test_patient_history_api(self):
        """Test patient history endpoint permissions and query parameters."""
        rec1 = MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Flu 1",
        )
        url = reverse("medical-record-patient-history")

        # Patient 1 gets history - succeeds and returns their records
        self.client.force_authenticate(user=self.pat_user1)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], rec1.id)

        # Doctor 1 requests history with patient_id param - succeeds
        self.client.force_authenticate(user=self.doc_user1)
        response = self.client.get(url, {"patient_id": self.patient1.patient_id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)

        # Doctor 1 requests history with database id param - succeeds
        response = self.client.get(url, {"patient_id": self.patient1.id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)

        # Doctor 1 requests history without patient_id param - fails
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_doctor_records_api(self):
        """Test doctor records endpoint lists records for the logged-in doctor."""
        rec1 = MedicalRecord.objects.create(
            patient=self.patient1,
            doctor=self.doctor1,
            appointment=self.completed_appointment,
            symptoms="Flu 1",
        )
        url = reverse("medical-record-doctor-records")

        # Doctor 1 gets their records - succeeds and returns record
        self.client.force_authenticate(user=self.doc_user1)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], rec1.id)

        # Doctor 2 gets their records - succeeds but returns 0 records
        self.client.force_authenticate(user=self.doc_user2)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 0)

        # Patient 1 tries to access doctor records - forbidden
        self.client.force_authenticate(user=self.pat_user1)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
