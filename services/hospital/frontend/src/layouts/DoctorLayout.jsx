import React from "react";
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileHeart,
  ClipboardList,
  FlaskConical,
  UserCircle,
} from "lucide-react";
import SharedLayout from "./SharedLayout";

const DoctorLayout = () => {
  const doctorItems = [
    { name: "Dashboard",          path: "/doctor/dashboard",   icon: LayoutDashboard },
    { name: "Appointments",       path: "/doctor/appointments", icon: Calendar },
    { name: "Patients",           path: "/doctor/patients",     icon: Users },
    { name: "Profile",            path: "/doctor/profile",      icon: UserCircle },
  ];

  return <SharedLayout sidebarItems={doctorItems} roleName="Doctor" />;
};

export default DoctorLayout;
