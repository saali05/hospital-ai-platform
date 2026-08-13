from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from datetime import date, time
from accounts.models import UserRole
from departments.models import Department
from doctors.models import Doctor
from patients.models import Patient
from appointments.models import Appointment, AppointmentStatus
from .models import LabTest, LabReport, PriorityChoices, TestStatusChoices

User = get_user_model()


class LaboratoryTests(APITestCase):

    def setUp(self):
        # Create Department
        self.department = Department.objects.create(
            name="General Medicine",
            code="GEN",
            consultation_fee=100.00,
            floor="1st",
            room_number="101",
        )

        # Create Doctors
        self.doc_user = User.objects.create_user(
            username="doctor_user",
            password="password123",
            role=UserRole.DOCTOR,
            email="doctor@hospital.com",
        )
        self.doctor = Doctor.objects.create(
            user=self.doc_user,
            department=self.department,
            doctor_code="DOC001",
            qualification="MD",
            specialization="General Medicine",
            experience=8,
            consultation_fee=100.00,
            license_number="LIC001",
            phone="1234567890",
        )

        self.other_doc_user = User.objects.create_user(
            username="other_doctor_user",
            password="password123",
            role=UserRole.DOCTOR,
            email="other_doctor@hospital.com",
        )
        self.other_doctor = Doctor.objects.create(
            user=self.other_doc_user,
            department=self.department,
            doctor_code="DOC002",
            qualification="MD",
            specialization="General Medicine",
            experience=4,
            consultation_fee=100.00,
            license_number="LIC002",
            phone="0987654321",
        )

        # Create Patient
        self.pat_user1 = User.objects.create_user(
            username="patient_user1",
            password="password123",
            role=UserRole.PATIENT,
            email="patient1@gmail.com",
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

        self.pat_user2 = User.objects.create_user(
            username="patient_user2",
            password="password123",
            role=UserRole.PATIENT,
            email="patient2@gmail.com",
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

        # Create Lab Staff / Technicians
        self.tech_user = User.objects.create_user(
            username="tech_user",
            password="password123",
            role=UserRole.LAB_TECHNICIAN,
            email="tech@hospital.com",
        )
        self.other_tech_user = User.objects.create_user(
            username="other_tech_user",
            password="password123",
            role=UserRole.LAB_TECHNICIAN,
            email="other_tech@hospital.com",
        )
        self.lab_user = User.objects.create_user(
            username="lab_user",
            password="password123",
            role=UserRole.LABORATORY,
            email="laboratory@hospital.com",
        )

        # Create Admin
        self.admin_user = User.objects.create_superuser(
            username="admin_user",
            password="password123",
            role=UserRole.ADMIN,
            email="admin@hospital.com",
        )

        # Create Appointment
        self.appointment1 = Appointment.objects.create(
            patient=self.patient1,
            doctor=self.doctor,
            department=self.department,
            appointment_number="APT0001",
            appointment_date=date.today(),
            appointment_time=time(10, 0),
            status=AppointmentStatus.COMPLETED,
        )

        self.appointment2 = Appointment.objects.create(
            patient=self.patient2,
            doctor=self.doctor,
            department=self.department,
            appointment_number="APT0002",
            appointment_date=date.today(),
            appointment_time=time(11, 0),
            status=AppointmentStatus.COMPLETED,
        )

        # URLs
        self.url_lab_test_list = reverse("lab-test-list")
        self.url_lab_report_list = reverse("lab-report-list")

    def test_doctor_orders_lab_test_success(self):
        """Doctor orders a lab test for their patient successfully."""
        self.client.force_authenticate(user=self.doc_user)
        data = {
            "appointment": self.appointment1.id,
            "patient": self.patient1.id,
            "doctor": self.doctor.id,
            "test_name": "Complete Blood Count",
            "description": "Check WBC and RBC counts",
            "priority": PriorityChoices.HIGH,
        }
        response = self.client.post(self.url_lab_test_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(LabTest.objects.count(), 1)
        lab_test = LabTest.objects.first()
        self.assertEqual(lab_test.test_name, "Complete Blood Count")
        self.assertEqual(lab_test.status, TestStatusChoices.ORDERED)

    def test_non_doctor_cannot_order_lab_test(self):
        """Lab staff or patients cannot order laboratory tests."""
        self.client.force_authenticate(user=self.tech_user)
        data = {
            "appointment": self.appointment1.id,
            "patient": self.patient1.id,
            "doctor": self.doctor.id,
            "test_name": "Urine Test",
        }
        response = self.client.post(self.url_lab_test_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_doctor_cannot_order_lab_test_for_other_doctor(self):
        """Doctor cannot order a lab test under another doctor's profile."""
        self.client.force_authenticate(user=self.doc_user)
        data = {
            "appointment": self.appointment1.id,
            "patient": self.patient1.id,
            "doctor": self.other_doctor.id,
            "test_name": "Blood sugar",
        }
        response = self.client.post(self.url_lab_test_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("doctor", response.data)

    def test_lab_staff_uploads_report_success(self):
        """Lab staff uploads a report successfully, automatically completing the test."""
        # Create LabTest first
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Lipid Profile",
            status=TestStatusChoices.ORDERED,
        )

        self.client.force_authenticate(user=self.tech_user)
        data = {
            "lab_test": lab_test.id,
            "findings": "Cholesterol: 240 mg/dL",
            "result": "High Cholesterol",
            "remarks": "Avoid fatty foods",
        }
        response = self.client.post(self.url_lab_report_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(LabReport.objects.count(), 1)
        
        lab_test.refresh_from_db()
        self.assertEqual(lab_test.status, TestStatusChoices.COMPLETED)
        
        report = LabReport.objects.first()
        self.assertEqual(report.result, "High Cholesterol")
        self.assertEqual(report.uploaded_by, self.tech_user)

    def test_non_staff_cannot_upload_report(self):
        """Doctors and patients cannot upload lab reports."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Lipid Profile",
        )
        self.client.force_authenticate(user=self.doc_user)
        data = {
            "lab_test": lab_test.id,
            "findings": "Normal findings",
            "result": "Normal",
        }
        response = self.client.post(self.url_lab_report_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_doctor_can_view_patient_reports(self):
        """Doctors can view reports of their patient tests."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Thyroid Panel",
            status=TestStatusChoices.COMPLETED,
        )
        report = LabReport.objects.create(
            lab_test=lab_test,
            findings="TSH normal",
            result="Normal",
            uploaded_by=self.tech_user,
        )

        self.client.force_authenticate(user=self.doc_user)
        url = reverse("lab-report-detail", args=[report.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_patient_can_view_own_completed_reports(self):
        """Patients can view completed reports of tests ordered for them."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Thyroid Panel",
            status=TestStatusChoices.COMPLETED,
        )
        report = LabReport.objects.create(
            lab_test=lab_test,
            findings="TSH normal",
            result="Normal",
            uploaded_by=self.tech_user,
        )

        # Patient 1 can view
        self.client.force_authenticate(user=self.pat_user1)
        url = reverse("lab-report-detail", args=[report.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Patient 2 cannot view Patient 1's report
        self.client.force_authenticate(user=self.pat_user2)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


    def test_custom_patient_history_endpoints(self):
        """Test custom patient lab tests and reports list endpoints."""
        lab_test1 = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Thyroid Panel",
        )
        lab_test2 = LabTest.objects.create(
            appointment=self.appointment2,
            patient=self.patient2,
            doctor=self.doctor,
            test_name="CBC",
        )
        report1 = LabReport.objects.create(
            lab_test=lab_test1,
            result="Normal",
            uploaded_by=self.tech_user,
        )

        # Patient 1 lab-tests history
        self.client.force_authenticate(user=self.pat_user1)
        url_tests_patient = reverse("lab-test-patient")
        response = self.client.get(url_tests_patient)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], lab_test1.id)

        # Patient 1 reports history
        url_reports_patient = reverse("lab-report-patient")
        response = self.client.get(url_reports_patient)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], report1.id)

        # Doctor requests patient 1 history with parameter
        self.client.force_authenticate(user=self.doc_user)
        response = self.client.get(url_tests_patient, {"patient_id": self.patient1.patient_id})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)

    def test_custom_doctor_ordered_tests_endpoint(self):
        """Test custom doctor ordered lab tests list endpoint."""
        lab_test1 = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Thyroid Panel",
        )

        url = reverse("lab-test-doctor")
        self.client.force_authenticate(user=self.doc_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], lab_test1.id)

        # Other doctor has 0 tests ordered
        self.client.force_authenticate(user=self.other_doc_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 0)

    def test_update_immutable_fields_fails(self):
        """Cannot change patient, doctor or appointment on LabTest/LabReport updates."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Lipid",
        )
        report = LabReport.objects.create(
            lab_test=lab_test,
            result="Normal",
            uploaded_by=self.tech_user,
        )

        # Update lab test patient fails
        self.client.force_authenticate(user=self.doc_user)
        url_test = reverse("lab-test-detail", args=[lab_test.id])
        data = {
            "patient": self.patient2.id,
        }
        response = self.client.patch(url_test, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("patient", response.data)

        # Update report lab_test fails
        self.client.force_authenticate(user=self.tech_user)
        url_report = reverse("lab-report-detail", args=[report.id])
        other_test = LabTest.objects.create(
            appointment=self.appointment2,
            patient=self.patient2,
            doctor=self.doctor,
            test_name="CBC",
        )
        data = {
            "lab_test": other_test.id,
        }
        response = self.client.patch(url_report, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("lab_test", response.data)

    def test_laboratory_role_uploads_report_success(self):
        """Users with role LABORATORY can view pending tests, upload report, and complete the test."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Blood Grouping",
        )

        # Authenticate as LABORATORY role
        self.client.force_authenticate(user=self.lab_user)

        # Check pending tests endpoint
        url_pending = reverse("lab-test-pending")
        res_pending = self.client.get(url_pending)
        self.assertEqual(res_pending.status_code, status.HTTP_200_OK)
        results = res_pending.data.get("results") if "results" in res_pending.data else res_pending.data
        self.assertTrue(any(t["id"] == lab_test.id for t in results))

        # Upload report
        data = {
            "lab_test": lab_test.id,
            "findings": "Blood Group O+",
            "result": "O Positive",
        }
        res_report = self.client.post(self.url_lab_report_list, data, format="json")
        self.assertEqual(res_report.status_code, status.HTTP_201_CREATED)

        # Check test status is updated to COMPLETED
        lab_test.refresh_from_db()
        self.assertEqual(lab_test.status, TestStatusChoices.COMPLETED)

    def test_completed_tests_endpoint(self):
        """Test GET /lab-tests/completed/ endpoint."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Urine Analysis",
            status=TestStatusChoices.COMPLETED,
        )

        self.client.force_authenticate(user=self.tech_user)
        url_completed = reverse("lab-test-completed")
        response = self.client.get(url_completed)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertTrue(any(t["id"] == lab_test.id for t in results))

    def test_doctor_reports_endpoint(self):
        """Test GET /lab-reports/doctor/ endpoint."""
        lab_test = LabTest.objects.create(
            appointment=self.appointment1,
            patient=self.patient1,
            doctor=self.doctor,
            test_name="Glucose Test",
        )
        report = LabReport.objects.create(
            lab_test=lab_test,
            result="Normal",
            uploaded_by=self.tech_user,
        )

        self.client.force_authenticate(user=self.doc_user)
        url_doc_reports = reverse("lab-report-doctor")
        response = self.client.get(url_doc_reports)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["id"], report.id)

