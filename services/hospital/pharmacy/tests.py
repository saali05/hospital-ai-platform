from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from datetime import date, time, timedelta
from accounts.models import UserRole
from departments.models import Department
from doctors.models import Doctor, Prescription, PrescriptionStatus
from patients.models import Patient
from appointments.models import Appointment, AppointmentStatus
from .models import Medicine, DispensedMedicine

User = get_user_model()


class PharmacyTests(APITestCase):

    def setUp(self):
        # Create Department
        self.department = Department.objects.create(
            name="Pharmacy Dept",
            code="PHM",
            consultation_fee=0.00,
            floor="1st",
            room_number="102",
        )

        # Create Doctor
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
            specialization="General",
            experience=5,
            consultation_fee=100.00,
            license_number="LIC001",
            phone="1234567890",
        )

        # Create Patients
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

        # Create Pharmacist
        self.pharm_user = User.objects.create_user(
            username="pharmacist_user",
            password="password123",
            role=UserRole.PHARMACIST,
            email="pharmacist@hospital.com",
        )

        # Create Admin
        self.admin_user = User.objects.create_superuser(
            username="admin_user",
            password="password123",
            role=UserRole.ADMIN,
            email="admin@hospital.com",
        )

        # Create Appointment and Prescription
        self.appointment1 = Appointment.objects.create(
            patient=self.patient1,
            doctor=self.doctor,
            department=self.department,
            appointment_number="APT0001",
            appointment_date=date.today(),
            appointment_time=time(10, 0),
            status=AppointmentStatus.COMPLETED,
        )

        self.prescription1 = Prescription.objects.create(
            appointment=self.appointment1,
            diagnosis="Common Cold",
            medicines="Amoxicillin 500mg\nParacetamol 500mg",
            advice="Take after meals",
            status=PrescriptionStatus.PENDING,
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

        self.prescription2 = Prescription.objects.create(
            appointment=self.appointment2,
            diagnosis="Flu",
            medicines="Ibuprofen 400mg",
            status=PrescriptionStatus.PENDING,
        )

        # Create Medicines
        self.medicine_in_stock = Medicine.objects.create(
            medicine_code="MED001",
            name="Paracetamol",
            generic_name="Acetaminophen",
            manufacturer="Glaxo",
            dosage_form="Tablet",
            strength="500mg",
            unit_price=5.00,
            stock_quantity=100,
            reorder_level=10,
            expiry_date=date.today() + timedelta(days=365),
        )

        self.medicine_low_stock = Medicine.objects.create(
            medicine_code="MED002",
            name="Amoxicillin",
            generic_name="Amoxicillin",
            manufacturer="Pfizer",
            dosage_form="Capsule",
            strength="500mg",
            unit_price=12.50,
            stock_quantity=5,
            reorder_level=10,
            expiry_date=date.today() + timedelta(days=180),
        )

        self.medicine_out_of_stock = Medicine.objects.create(
            medicine_code="MED003",
            name="Ibuprofen",
            generic_name="Ibuprofen",
            manufacturer="Bayer",
            dosage_form="Tablet",
            strength="400mg",
            unit_price=8.00,
            stock_quantity=0,
            reorder_level=5,
            expiry_date=date.today() + timedelta(days=200),
        )

        # URLs
        self.url_medicine_list = reverse("medicine-list")
        self.url_dispense_list = reverse("dispensed-medicine-list")

    def test_pharmacist_manages_inventory_create(self):
        """Pharmacists can successfully create a new medicine."""
        self.client.force_authenticate(user=self.pharm_user)
        data = {
            "medicine_code": "MED004",
            "name": "Loratadine",
            "generic_name": "Loratadine",
            "manufacturer": "Sandoz",
            "dosage_form": "Tablet",
            "strength": "10mg",
            "unit_price": "3.50",
            "stock_quantity": 50,
            "reorder_level": 5,
            "expiry_date": str(date.today() + timedelta(days=365)),
        }
        response = self.client.post(self.url_medicine_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Medicine.objects.filter(medicine_code="MED004").count(), 1)

    def test_patient_cannot_create_medicine(self):
        """Patients and other non-authorized roles cannot create medicines."""
        self.client.force_authenticate(user=self.pat_user1)
        data = {
            "medicine_code": "MED004",
            "name": "Loratadine",
            "expiry_date": str(date.today() + timedelta(days=365)),
        }
        response = self.client.post(self.url_medicine_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_pharmacist_dispenses_medicine_success(self):
        """Pharmacist dispenses medicines, reducing stock & changing status to DISPENSED."""
        self.client.force_authenticate(user=self.pharm_user)
        data = {
            "prescription": self.prescription1.id,
            "medicine": self.medicine_in_stock.id,
            "quantity": 10,
            "remarks": "Take twice daily",
        }
        response = self.client.post(self.url_dispense_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(DispensedMedicine.objects.count(), 1)

        # Verify stock quantity reduction
        self.medicine_in_stock.refresh_from_db()
        self.assertEqual(self.medicine_in_stock.stock_quantity, 90)

        # Verify prescription status became DISPENSED
        self.prescription1.refresh_from_db()
        self.assertEqual(self.prescription1.status, PrescriptionStatus.DISPENSED)

        # Verify auto-assigned fields
        dispensed = DispensedMedicine.objects.first()
        self.assertEqual(dispensed.pharmacist, self.pharm_user)

    def test_dispense_insufficient_stock_fails(self):
        """Cannot dispense medicine if the stock is insufficient."""
        self.client.force_authenticate(user=self.pharm_user)
        data = {
            "prescription": self.prescription1.id,
            "medicine": self.medicine_low_stock.id,
            "quantity": 10,  # Only 5 in stock
        }
        response = self.client.post(self.url_dispense_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("quantity", response.data)

    def test_dispense_already_dispensed_fails(self):
        """Cannot dispense a prescription that is already DISPENSED."""
        self.prescription1.status = PrescriptionStatus.DISPENSED
        self.prescription1.save()

        self.client.force_authenticate(user=self.pharm_user)
        data = {
            "prescription": self.prescription1.id,
            "medicine": self.medicine_in_stock.id,
            "quantity": 5,
        }
        response = self.client.post(self.url_dispense_list, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("prescription", response.data)

    def test_patient_can_only_view_own_dispensed_records(self):
        """Patient can only retrieve dispensed records belonging to themselves."""
        # Create dispensed record for Patient 1
        record1 = DispensedMedicine.objects.create(
            prescription=self.prescription1,
            medicine=self.medicine_in_stock,
            pharmacist=self.pharm_user,
            quantity=5,
        )

        url = reverse("dispensed-medicine-detail", args=[record1.id])

        # Patient 1 can view
        self.client.force_authenticate(user=self.pat_user1)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Patient 2 is blocked (receives 404 Not Found due to queryset isolation)
        self.client.force_authenticate(user=self.pat_user2)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_medicines_in_stock_endpoint(self):
        """Test GET /medicines/in-stock/ custom action."""
        self.client.force_authenticate(user=self.pharm_user)
        url = reverse("medicine-in-stock")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 2)

    def test_medicines_low_stock_endpoint(self):
        """Test GET /medicines/low-stock/ custom action."""
        self.client.force_authenticate(user=self.pharm_user)
        url = reverse("medicine-low-stock")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 2)

    def test_patients_my_medicines_endpoint(self):
        """Test GET /patients/my-medicines/ custom view."""
        record1 = DispensedMedicine.objects.create(
            prescription=self.prescription1,
            medicine=self.medicine_in_stock,
            pharmacist=self.pharm_user,
            quantity=5,
        )

        url = reverse("patient-my-medicines")
        self.client.force_authenticate(user=self.pat_user1)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)

    def test_pending_prescriptions_endpoint(self):
        """Test GET /prescriptions/pending/ custom view."""
        self.client.force_authenticate(user=self.pharm_user)
        url = reverse("prescriptions-pending")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 2)

    def test_prescriptions_dispensed_endpoint(self):
        """Test GET /prescriptions/{id}/dispensed/ custom view."""
        record1 = DispensedMedicine.objects.create(
            prescription=self.prescription1,
            medicine=self.medicine_in_stock,
            pharmacist=self.pharm_user,
            quantity=5,
        )

        url = reverse("prescription-dispensed-list", args=[self.prescription1.id])

        # Pharmacist can view
        self.client.force_authenticate(user=self.pharm_user)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data.get("results") if "results" in response.data else response.data
        self.assertEqual(len(results), 1)

        # Patient 1 can view
        self.client.force_authenticate(user=self.pat_user1)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Patient 2 cannot view other prescription's dispensed medicines
        self.client.force_authenticate(user=self.pat_user2)
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_update_immutable_fields_fails(self):
        """Partial updates with PATCH cannot change prescription on DispensedMedicine."""
        record = DispensedMedicine.objects.create(
            prescription=self.prescription1,
            medicine=self.medicine_in_stock,
            pharmacist=self.pharm_user,
            quantity=5,
        )

        self.client.force_authenticate(user=self.pharm_user)
        url = reverse("dispensed-medicine-detail", args=[record.id])
        data = {
            "prescription": self.prescription2.id,
        }
        response = self.client.patch(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("prescription", response.data)
