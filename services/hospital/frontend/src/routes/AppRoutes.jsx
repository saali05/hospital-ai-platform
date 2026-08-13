import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

// Auth Pages
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";

// Layouts
import AdminLayout from "../layouts/AdminLayout";
import DoctorLayout from "../layouts/DoctorLayout";
import PatientLayout from "../layouts/PatientLayout";
import PharmacistLayout from "../layouts/PharmacistLayout";
import LaboratoryLayout from "../layouts/LaboratoryLayout";

// Admin Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminDepartments from "../pages/admin/AdminDepartments";
import AdminDoctors from "../pages/admin/AdminDoctors";
import AdminPatients from "../pages/admin/AdminPatients";
import AdminPharmacists from "../pages/admin/AdminPharmacists";
import AdminLaboratory from "../pages/admin/AdminLaboratory";
import AdminReports from "../pages/admin/AdminReports";
import AdminSettings from "../pages/admin/AdminSettings";

// Doctor Pages
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import DoctorAppointments from "../pages/doctor/DoctorAppointments";
import DoctorPatients from "../pages/doctor/DoctorPatients";
import DoctorPatientProfile from "../pages/doctor/DoctorPatientProfile";
import DoctorProfile from "../pages/doctor/DoctorProfile";

// Patient Pages
import PatientDashboard from "../pages/patient/PatientDashboard";
import BookAppointment from "../pages/patient/BookAppointment";
import PatientAppointments from "../pages/patient/PatientAppointments";
import PatientMedicalRecords from "../pages/patient/PatientMedicalRecords";
import PatientPrescriptions from "../pages/patient/PatientPrescriptions";
import PatientLabReports from "../pages/patient/PatientLabReports";
import PatientProfile from "../pages/patient/PatientProfile";

// Pharmacist Pages
import PharmacistDashboard from "../pages/pharmacist/PharmacistDashboard";
import PendingPrescriptions from "../pages/pharmacist/PendingPrescriptions";
import MedicineInventory from "../pages/pharmacist/MedicineInventory";
import DispenseMedicine from "../pages/pharmacist/DispenseMedicine";
import LowStockMedicines from "../pages/pharmacist/LowStockMedicines";
import DispensedHistory from "../pages/pharmacist/DispensedHistory";

// Laboratory Pages
import LaboratoryDashboard from "../pages/laboratory/LaboratoryDashboard";
import PendingTests from "../pages/laboratory/PendingTests";
import CompletedTests from "../pages/laboratory/CompletedTests";
import UploadReport from "../pages/laboratory/UploadReport";
import PatientReports from "../pages/laboratory/PatientReports";

// Shared placeholder dashboard for other roles (to be replaced with role-specific pages)
import Dashboard from "../pages/Dashboard";
import NotFound from "../pages/NotFound";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* ─── Admin Routes ─── */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="departments" element={<AdminDepartments />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="patients" element={<AdminPatients />} />
          <Route path="pharmacists" element={<AdminPharmacists />} />
          <Route path="laboratory" element={<AdminLaboratory />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Route>

      {/* ─── Doctor Routes ─── */}
      <Route element={<ProtectedRoute allowedRoles={["DOCTOR"]} />}>
        <Route path="/doctor" element={<DoctorLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"    element={<DoctorDashboard />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="patients"     element={<DoctorPatients />} />
          <Route path="patients/:id" element={<DoctorPatientProfile />} />
          <Route path="profile"      element={<DoctorProfile />} />
        </Route>
      </Route>

      {/* ─── Patient Routes ─── */}
      <Route element={<ProtectedRoute allowedRoles={["PATIENT"]} />}>
        <Route path="/patient" element={<PatientLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"    element={<PatientDashboard />} />
          <Route path="book"         element={<BookAppointment />} />
          <Route path="appointments" element={<PatientAppointments />} />
          <Route path="records"      element={<PatientMedicalRecords />} />
          <Route path="prescriptions"  element={<PatientPrescriptions />} />
          <Route path="lab-reports"    element={<PatientLabReports />} />
          <Route path="profile"        element={<PatientProfile />} />
        </Route>
      </Route>

      {/* ─── Pharmacist Routes ─── */}
      <Route element={<ProtectedRoute allowedRoles={["PHARMACIST"]} />}>
        <Route path="/pharmacist" element={<PharmacistLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<PharmacistDashboard />} />
          <Route path="pending"   element={<PendingPrescriptions />} />
          <Route path="inventory" element={<MedicineInventory />} />
          <Route path="dispense"  element={<DispenseMedicine />} />
          <Route path="low-stock" element={<LowStockMedicines />} />
          <Route path="history"   element={<DispensedHistory />} />
        </Route>
      </Route>

      {/* ─── Laboratory Routes ─── */}
      <Route element={<ProtectedRoute allowedRoles={["LABORATORY"]} />}>
        <Route path="/laboratory" element={<LaboratoryLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<LaboratoryDashboard />} />
          <Route path="pending"   element={<PendingTests />} />
          <Route path="completed" element={<CompletedTests />} />
          <Route path="upload"    element={<UploadReport />} />
          <Route path="reports"   element={<PatientReports />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
