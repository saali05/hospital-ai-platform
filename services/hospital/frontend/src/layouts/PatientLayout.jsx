import React from "react";
import {
  LayoutDashboard,
  CalendarPlus,
  Calendar,
  FileHeart,
  ClipboardList,
  FlaskConical,
  Pill,
  UserCircle,
} from "lucide-react";
import SharedLayout from "./SharedLayout";

const PatientLayout = () => {
  const patientItems = [
    { name: "Dashboard",          path: "/patient/dashboard",      icon: LayoutDashboard },
    { name: "Book Appointment",   path: "/patient/book",           icon: CalendarPlus },
    { name: "My Appointments",    path: "/patient/appointments",   icon: Calendar },
    { name: "Medical Records",    path: "/patient/records",        icon: FileHeart },
    { name: "Prescriptions",      path: "/patient/prescriptions",  icon: ClipboardList },
    { name: "Lab Reports",        path: "/patient/lab-reports",    icon: FlaskConical },
    { name: "Profile",            path: "/patient/profile",        icon: UserCircle },
  ];

  return <SharedLayout sidebarItems={patientItems} roleName="Patient" />;
};

export default PatientLayout;
