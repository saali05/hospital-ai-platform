import React from "react";
import {
  LayoutDashboard,
  FlaskConical,
  CheckCircle,
  UploadCloud,
  FileText,
} from "lucide-react";
import SharedLayout from "./SharedLayout";

const LaboratoryLayout = () => {
  const items = [
    { name: "Dashboard",      path: "/laboratory/dashboard",    icon: LayoutDashboard },
    { name: "Pending Tests",  path: "/laboratory/pending",      icon: FlaskConical },
    { name: "Completed Tests",path: "/laboratory/completed",    icon: CheckCircle },
    { name: "Upload Reports", path: "/laboratory/upload",       icon: UploadCloud },
    { name: "Patient Reports",path: "/laboratory/reports",      icon: FileText },
  ];

  return <SharedLayout sidebarItems={items} roleName="Laboratory" />;
};

export default LaboratoryLayout;
