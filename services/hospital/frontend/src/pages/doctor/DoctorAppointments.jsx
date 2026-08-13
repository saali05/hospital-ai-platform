import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import { Eye } from "lucide-react";

import { Link } from "react-router-dom";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "BOOKED", label: "Booked" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "IN_CONSULTATION", label: "In Consultation" },
  { value: "LAB_PENDING", label: "Lab Pending" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const statusVariant = { BOOKED: "info", CONFIRMED: "primary", IN_CONSULTATION: "warning", LAB_PENDING: "warning", COMPLETED: "success", CANCELLED: "danger" };

const PAGE_SIZE = 10;

const DoctorAppointments = ({ patientId }) => {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/appointments/");
        setAppointments(res.data);
      } catch {
        showToast("Failed to load appointments.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = appointments.filter((a) => {
    if (patientId && String(a.patient) !== String(patientId)) return false;
    const q = searchQuery.toLowerCase();
    const matchQuery =
      a.appointment_number?.toLowerCase().includes(q) ||
      String(a.patient_name || "").toLowerCase().includes(q) ||
      String(a.appointment_date || "").includes(q);
    const matchStatus = statusFilter ? a.status === statusFilter : true;
    return matchQuery && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns = [
    {
      key: "appointment_number",
      title: "Appt #",
      render: (val) => (
        <span className="font-mono text-xs font-bold text-primary-700 bg-primary-50 px-2 py-1 rounded-lg">{val}</span>
      ),
    },
    {
      key: "patient_name",
      title: "Patient",
      render: (val, row) => <span className="font-semibold text-slate-800">{val || `#${row.patient}`}</span>,
    },
    { key: "appointment_date", title: "Date" },
    { key: "appointment_time", title: "Time" },
    {
      key: "status",
      title: "Status",
      render: (val) => <Badge variant={statusVariant[val] || "slate"}>{val}</Badge>,
    },
    {
      key: "actions",
      title: "",
      style: { width: "160px" },
      render: (_, row) => (
        <div className="flex items-center gap-2 justify-end">
          {["BOOKED", "CONFIRMED"].includes(row.status) && (
            <Link
              to={`/doctor/patients/${row.patient}`}
              className="px-3 py-1.5 bg-primary-600 text-white text-xs font-bold rounded-lg hover:bg-primary-700 transition-colors"
            >
              Start Consult
            </Link>
          )}
          <button
            onClick={() => { setSelected(row); setIsDetailOpen(true); }}
            className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {!patientId && (
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
          <p className="text-xs text-slate-500 mt-1">View and manage all your patient appointments.</p>
        </div>
      )}

      <Card>
        {/* Filters Row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by patient, date, appointment#..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select
            options={STATUS_OPTIONS}
            placeholder="All Statuses"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="sm:w-44"
          />
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : (
          <>
            <Table columns={columns} data={paginated} />
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      {/* Detail Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Appointment Details" size="md">
        {selected && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Appointment #", selected.appointment_number],
                ["Date", selected.appointment_date],
                ["Time", selected.appointment_time],
                ["Status", selected.status],
                ["Patient ID", selected.patient],
                ["Doctor ID", selected.doctor],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">
                    {label === "Status" ? <Badge variant={statusVariant[val] || "slate"}>{val}</Badge> : val || "N/A"}
                  </p>
                </div>
              ))}
            </div>
            {selected.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Notes</p>
                <p className="text-slate-700 mt-1 leading-relaxed">{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DoctorAppointments;
