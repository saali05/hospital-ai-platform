import React, { useEffect, useState } from "react";
import {
  Calendar, Users, ClipboardList, FlaskConical,
  CheckCircle, Clock, XCircle, TrendingUp, ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Loader from "../../components/Loader";
import Avatar from "../../components/Avatar";

const statusVariant = { BOOKED: "info", CONFIRMED: "primary", IN_CONSULTATION: "warning", LAB_PENDING: "warning", COMPLETED: "success", CANCELLED: "danger" };
const priorityVariant = { EMERGENCY: "danger", URGENT: "warning", ROUTINE: "slate" };

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className={`bg-white rounded-2xl shadow-card border border-slate-100 p-5 flex items-center gap-4 hover:-translate-y-1 transition-transform duration-200`}>
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="h-6 w-6" />
    </div>
    <div>
      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
      <p className="text-3xl font-extrabold text-slate-800 mt-0.5">{value}</p>
      {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [labTests, setLabTests] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [apptsRes, labsRes] = await Promise.allSettled([
          axiosInstance.get("/appointments/"),
          axiosInstance.get("/lab-tests/"),
        ]);
        if (apptsRes.status === "fulfilled") setAppointments(apptsRes.value.data);
        if (labsRes.status === "fulfilled") setLabTests(labsRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayAppts = appointments.filter((a) => a.appointment_date === today);
  const scheduled = appointments.filter((a) => ["BOOKED", "CONFIRMED"].includes(a.status)).length;
  const completed = appointments.filter((a) => a.status === "COMPLETED").length;
  const pendingLabs = labTests.filter((t) => t.status === "ORDERED").length;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="h-28 skeleton-shimmer rounded-2xl shadow-card" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-64 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white shadow-card">
        <p className="text-sm font-semibold text-primary-200">Good morning,</p>
        <h1 className="text-2xl font-extrabold mt-1 tracking-tight">Dr. {user?.username}</h1>
        <p className="text-primary-200 text-sm mt-2">
          You have <span className="text-white font-bold">{todayAppts.length}</span> appointment{todayAppts.length !== 1 ? "s" : ""} scheduled today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon={Calendar}      label="Today's Appts"  value={todayAppts.length}  color="bg-blue-50 text-blue-500"    sub={`${today}`} />
        <StatCard icon={Clock}         label="Scheduled"       value={scheduled}          color="bg-amber-50 text-amber-500"  sub="Awaiting visit" />
        <StatCard icon={CheckCircle}   label="Completed"       value={completed}          color="bg-emerald-50 text-emerald-500" sub="All time" />
        <StatCard icon={FlaskConical}  label="Pending Labs"    value={pendingLabs}        color="bg-purple-50 text-purple-500" sub="Awaiting results" />
      </div>

      {/* Two-column grid: upcoming appointments + recent lab requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's Appointments */}
        <Card
          title="Today's Appointments"
          action={
            <Link to="/doctor/appointments" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-3 mt-2">
            {todayAppts.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No appointments scheduled today.</p>
            ) : (
              todayAppts.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <Avatar name={a.patient_name || `P${a.patient}`} size="sm" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">{a.patient_name || `Patient #${a.patient}`}</p>
                      <p className="text-[11px] text-slate-400">{a.appointment_time} &bull; #{a.appointment_number}</p>
                    </div>
                  </div>
                  <Badge variant={statusVariant[a.status] || "slate"}>{a.status}</Badge>
                  {["BOOKED", "CONFIRMED"].includes(a.status) && (
                    <Link to={`/doctor/patients/${a.patient}`} className="ml-2 px-2 py-1 bg-primary-600 text-white text-xs rounded hover:bg-primary-700">
                      Start Consultation
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Pending Lab Requests */}
        <Card
          title="Pending Lab Requests"
          action={
            <Link to="/doctor/lab-requests" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-3 mt-2">
            {pendingLabs === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No pending lab tests.</p>
            ) : (
              labTests.filter((t) => t.status === "ORDERED").slice(0, 5).map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <p className="text-xs font-bold text-slate-800">{t.test_name}</p>
                    <p className="text-[11px] text-slate-400">Patient #{t.patient} &bull; {t.ordered_date}</p>
                  </div>
                  <Badge variant={priorityVariant[t.priority] || "slate"}>{t.priority || "ROUTINE"}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DoctorDashboard;
