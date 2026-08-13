import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import {
  CalendarCheck, Clock, CheckCircle, XCircle, ChevronRight,
  Building2, User, CalendarDays,
} from "lucide-react";

const PAGE_SIZE = 8;
const statusVariant = { BOOKED: "info", COMPLETED: "success", CANCELLED: "danger" };
const STATUS_OPTS = [
  { value: "", label: "All Statuses" },
  { value: "BOOKED", label: "Booked" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

/* --- Timeline item component --- */
const TimelineItem = ({ appt, isLast, onClick }) => {
  const icons = {
    BOOKED: <Clock className="h-4 w-4 text-blue-500" />,
    COMPLETED: <CheckCircle className="h-4 w-4 text-emerald-500" />,
    CANCELLED: <XCircle className="h-4 w-4 text-red-400" />,
  };
  const colors = {
    BOOKED: "border-blue-300 bg-blue-50",
    COMPLETED: "border-emerald-300 bg-emerald-50",
    CANCELLED: "border-red-200 bg-red-50",
  };

  return (
    <div className={`relative flex gap-4 pb-${isLast ? "0" : "5"}`}>
      {/* Vertical line */}
      {!isLast && (
        <div className="absolute left-[17px] top-8 bottom-0 w-0.5 bg-slate-100" />
      )}
      {/* Icon dot */}
      <div className={`relative z-10 flex-shrink-0 w-9 h-9 rounded-full border-2 flex items-center justify-center bg-white ${colors[appt.status]}`}>
        {icons[appt.status]}
      </div>
      {/* Content */}
      <div
        className="flex-1 bg-white border border-slate-100 rounded-2xl shadow-sm p-4 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all"
        onClick={() => onClick(appt)}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full">
            #{appt.appointment_number}
          </span>
          <Badge variant={statusVariant[appt.status] || "slate"}>{appt.status}</Badge>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" /> {appt.appointment_date}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {appt.appointment_time}
          </span>
          <span className="flex items-center gap-1">
            <User className="h-3.5 w-3.5" /> Doctor #{appt.doctor}
          </span>
        </div>
        {appt.reason && (
          <p className="text-xs text-slate-400 mt-2 italic truncate">{appt.reason}</p>
        )}
      </div>
    </div>
  );
};

const PatientAppointments = () => {
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("timeline"); // "timeline" | "table"

  useEffect(() => {
    axiosInstance.get("/appointments/history/")
      .then((res) => setAppointments(res.data))
      .catch(() => showToast("Failed to load appointments.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (appt) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await axiosInstance.post(`/appointments/${appt.id}/cancel/`);
      showToast("Appointment cancelled successfully.", "success");
      setAppointments(prev => prev.map(a => a.id === appt.id ? { ...a, status: "CANCELLED" } : a));
      setSelected(null);
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to cancel appointment.", "error");
    }
  };

  const isCancellable = (appt) => {
    if (appt.status !== "BOOKED") return false;
    const now = new Date();
    const apptDate = new Date(`${appt.appointment_date}T${appt.appointment_time}`);
    return now < apptDate;
  };

  const filtered = appointments.filter((a) => {
    const q = searchQuery.toLowerCase();
    const matchQ =
      a.appointment_number?.toLowerCase().includes(q) ||
      String(a.appointment_date || "").includes(q);
    const matchS = statusFilter ? a.status === statusFilter : true;
    return matchQ && matchS;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const upcoming = filtered.filter((a) => a.status === "BOOKED").length;
  const completed = filtered.filter((a) => a.status === "COMPLETED").length;
  const cancelled = filtered.filter((a) => a.status === "CANCELLED").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Appointments</h1>
        <p className="text-xs text-slate-500 mt-1">Your complete appointment history with timeline view.</p>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Upcoming",  value: upcoming,  color: "text-blue-600",    bg: "bg-blue-50" },
          { label: "Completed", value: completed, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Cancelled", value: cancelled, color: "text-red-500",     bg: "bg-red-50" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-2xl p-4 text-center border border-white shadow-card`}>
            <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <Card>
        {/* Filter + View toggle */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by appointment # or date..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select
            options={STATUS_OPTS}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="sm:w-40"
          />
          <div className="flex rounded-xl border border-slate-200 overflow-hidden text-xs font-bold">
            {["timeline", "table"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-2 capitalize transition-colors ${view === v ? "bg-primary-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <CalendarCheck className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No appointments found.</p>
          </div>
        ) : view === "timeline" ? (
          <div className="flex flex-col gap-0">
            {paginated.map((a, i) => (
              <TimelineItem
                key={a.id}
                appt={a}
                isLast={i === paginated.length - 1}
                onClick={setSelected}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Appt #", "Date", "Time", "Doctor", "Status"].map((h) => (
                    <th key={h} className="text-left text-slate-400 font-bold uppercase tracking-wide py-3 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginated.map((a) => (
                  <tr key={a.id} onClick={() => setSelected(a)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-lg">
                        #{a.appointment_number}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-semibold">{a.appointment_date}</td>
                    <td className="py-3 px-3 text-slate-500">{a.appointment_time}</td>
                    <td className="py-3 px-3 text-slate-500">#{a.doctor}</td>
                    <td className="py-3 px-3">
                      <Badge variant={statusVariant[a.status] || "slate"}>{a.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Appointment Details" size="md">
        {selected && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-xl">
                #{selected.appointment_number}
              </span>
              <Badge variant={statusVariant[selected.status] || "slate"}>{selected.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Date", selected.appointment_date],
                ["Time", selected.appointment_time],
                ["Doctor", `#${selected.doctor}`],
                ["Department", `#${selected.department}`],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">{val || "—"}</p>
                </div>
              ))}
            </div>
            {selected.reason && (
              <div className="p-3 bg-teal-50 rounded-xl border border-teal-100">
                <p className="text-teal-600 font-semibold">Reason for Visit</p>
                <p className="text-teal-800 mt-1">{selected.reason}</p>
              </div>
            )}
            {selected.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Doctor Notes</p>
                <p className="text-slate-700 mt-1">{selected.notes}</p>
              </div>
            )}
            
            {isCancellable(selected) && (
              <button 
                onClick={() => handleCancel(selected)}
                className="mt-2 w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-xl transition-colors border border-red-200 flex items-center justify-center gap-2"
              >
                <XCircle className="h-4 w-4" /> Cancel Appointment
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientAppointments;
