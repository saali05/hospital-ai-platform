import React from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCheck,
  FlaskConical,
  BarChart3,
  Settings,
  ShieldCheck,
} from "lucide-react";
import SharedLayout from "./SharedLayout";

const AdminLayout = () => {
  const adminItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Departments",
      path: "/admin/departments",
      icon: Building2,
    },
    {
      name: "Doctors",
      path: "/admin/doctors",
      icon: Users,
    },
    {
      name: "Patients",
      path: "/admin/patients",
      icon: UserCheck,
    },
    {
      name: "Pharmacists",
      path: "/admin/pharmacists",
      icon: ShieldCheck,
    },
    {
      name: "Laboratory Users",
      path: "/admin/laboratory",
      icon: FlaskConical,
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  return <SharedLayout sidebarItems={adminItems} roleName="Admin" />;
};

export default AdminLayout;
