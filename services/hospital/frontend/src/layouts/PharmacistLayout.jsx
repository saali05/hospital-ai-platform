import React from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Pill,
  AlertTriangle,
  History,
} from "lucide-react";
import SharedLayout from "./SharedLayout";

const PharmacistLayout = () => {
  const items = [
    { name: "Dashboard",            path: "/pharmacist/dashboard",    icon: LayoutDashboard },
    { name: "Pending Prescriptions",path: "/pharmacist/pending",      icon: ClipboardList },
    { name: "Medicine Inventory",   path: "/pharmacist/inventory",    icon: Package },
    { name: "Dispense Medicine",    path: "/pharmacist/dispense",     icon: Pill },
    { name: "Low Stock Alert",      path: "/pharmacist/low-stock",    icon: AlertTriangle },
    { name: "Dispensed History",    path: "/pharmacist/history",      icon: History },
  ];

  return <SharedLayout sidebarItems={items} roleName="Pharmacist" />;
};

export default PharmacistLayout;
