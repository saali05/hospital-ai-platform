import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar, FileHeart, ClipboardList, FlaskConical,
  Pill, CalendarPlus, CheckCircle, Clock, XCircle, ArrowRight,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Loader from "../../components/Loader";
import Avatar from "../../components/Avatar";

const statusVariant = { BOOKED: "info", COMPLETED: "success", CANCELLED: "danger" };
const statusIcon = {
  BOOKED: <Clock className="h-4 w-4 text-blue-400" />,
  COMPLETED: <CheckCircle className="h-4 w-4 text-emerald-400" />,
  CANCELLED: <XCircle className="h-4 w-4 text-red-400" />,
};

const QuickLink = ({ to, icon: Icon, label, color, count }) => (
  <Link
    to={to}
    className={`flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border border-slate-100 bg-white shadow-card hover:-translate-y-1 transition-all duration-200 group`}
  >
    <div className={`p-3 rounded-xl ${color} group-hover:scale-110 transition-transform`}>
      <Icon className="h-6 w-6" />
    </div>
    <p className="text-xs font-bold text-slate-700 text-center leading-tight">{label}</p>
    {count !== undefined && (
      <span className="text-xs font-extrabold text-slate-500">{count}</span>
    )}
  </Link>
);

const PatientDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [apptRes, recRes, labRes, prescRes] = await Promise.allSettled([
          axiosInstance.get("/appointments/history/"),
          axiosInstance.get("/medical-records/"),
          axiosInstance.get("/lab-tests/patient/"),
          axiosInstance.get("/prescriptions/"),
        ]);
        if (apptRes.status === "fulfilled") setAppointments(apptRes.value.data);
        if (recRes.status === "fulfilled") setRecords(recRes.value.data);
        if (labRes.status === "fulfilled") setLabTests(labRes.value.data);
        if (prescRes.status === "fulfilled") setPrescriptions(prescRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const upcoming = appointments.filter((a) => a.appointment_date >= today && a.status === "BOOKED");
  const completed = appointments.filter((a) => a.status === "COMPLETED").length;
  const pendingLabs = labTests.filter((t) => t.status === "ORDERED" || t.status === "IN_PROGRESS").length;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="h-28 skeleton-shimmer rounded-2xl shadow-card" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-28 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-64 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-teal-500 to-cyan-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="absolute -top-6 -right-6 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -bottom-8 -right-4 w-48 h-48 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-teal-100">Welcome back,</p>
          <h1 className="text-2xl font-extrabold mt-1">{user?.username}</h1>
          <p className="text-teal-100 text-sm mt-2">
            You have{" "}
            <span className="text-white font-bold">{upcoming.length}</span> upcoming appointment{upcoming.length !== 1 ? "s" : ""}.
          </p>
          <Link
            to="/patient/book"
            className="mt-4 inline-flex items-center gap-2 bg-white text-teal-700 font-bold text-xs px-4 py-2 rounded-xl hover:bg-teal-50 transition-colors"
          >
            <CalendarPlus className="h-4 w-4" />
            Book New Appointment
          </Link>
        </div>
      </div>

      {/* Quick Nav Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <QuickLink to="/patient/book"          icon={CalendarPlus} label="Book Appointment"   color="bg-teal-50 text-teal-500" />
        <QuickLink to="/patient/appointments"  icon={Calendar}     label="My Appointments"    color="bg-blue-50 text-blue-500"    count={appointments.length} />
        <QuickLink to="/patient/records"       icon={FileHeart}    label="Medical Records"    color="bg-violet-50 text-violet-500" count={records.length} />
        <QuickLink to="/patient/prescriptions" icon={ClipboardList}label="Prescriptions"      color="bg-amber-50 text-amber-500"  count={prescriptions.length} />
        <QuickLink to="/patient/lab-reports"   icon={FlaskConical} label="Lab Reports"        color="bg-purple-50 text-purple-500" count={labTests.length} />
        <QuickLink to="/patient/profile"       icon={CalendarPlus} label="Profile"            color="bg-slate-100 text-slate-500" />
      </div>

      {/* Two-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upcoming Appointments */}
        <Card
          title="Upcoming Appointments"
          action={
            <Link to="/patient/appointments" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2.5 mt-2">
            {upcoming.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No upcoming appointments.</p>
                <Link to="/patient/book" className="text-xs text-teal-500 font-semibold hover:underline mt-1 inline-block">
                  Book one now →
                </Link>
              </div>
            ) : (
              upcoming.slice(0, 4).map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    {statusIcon[a.status]}
                    <div>
                      <p className="text-xs font-bold text-slate-800">#{a.appointment_number}</p>
                      <p className="text-[11px] text-slate-400">{a.appointment_date} at {a.appointment_time}</p>
                    </div>
                  </div>
                  <Badge variant={statusVariant[a.status] || "slate"}>{a.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Medical Records */}
        <Card
          title="Recent Medical Records"
          action={
            <Link to="/patient/records" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2.5 mt-2">
            {records.length === 0 ? (
              <div className="text-center py-8">
                <FileHeart className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No medical records yet.</p>
              </div>
            ) : (
              records.slice(0, 4).map((r) => (
                <div key={r.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{r.diagnosis || "No diagnosis"}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[200px]">{r.symptoms}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">{r.created_at?.split("T")[0]}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Appointments", value: appointments.length, color: "text-blue-600" },
          { label: "Completed Visits",    value: completed,          color: "text-emerald-600" },
          { label: "Lab Tests Ordered",   value: labTests.length,    color: "text-purple-600" },
          { label: "Prescriptions",       value: prescriptions.length, color: "text-amber-600" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-slate-100 rounded-2xl shadow-card p-5 text-center">
            <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-1 font-semibold">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PatientDashboard;
