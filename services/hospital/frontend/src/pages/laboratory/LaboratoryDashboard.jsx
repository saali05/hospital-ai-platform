import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FlaskConical, CheckCircle, UploadCloud, Clock,
  ArrowRight, FileText, AlertCircle,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Loader from "../../components/Loader";

const priorityVariant = { HIGH: "danger", MEDIUM: "warning", LOW: "success" };

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link
    to={to}
    className="bg-white border border-slate-100 rounded-2xl shadow-card p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-md transition-all duration-200 group"
  >
    <div className={`p-3 rounded-xl ${color} group-hover:scale-110 transition-transform`}>
      <Icon className="h-6 w-6" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider truncate">{label}</p>
      <p className="text-3xl font-extrabold text-slate-800 mt-0.5">{value}</p>
    </div>
    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-primary-400 transition-colors" />
  </Link>
);

const LaboratoryDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [allTests, setAllTests] = useState([]);
  const [pending, setPending] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [allRes, pendRes, compRes, repRes] = await Promise.allSettled([
          axiosInstance.get("/lab-tests/"),
          axiosInstance.get("/lab-tests/pending/"),
          axiosInstance.get("/lab-tests/completed/"),
          axiosInstance.get("/lab-reports/"),
        ]);
        if (allRes.status  === "fulfilled") setAllTests(allRes.value.data);
        if (pendRes.status === "fulfilled") setPending(pendRes.value.data);
        if (compRes.status === "fulfilled") setCompleted(compRes.value.data);
        if (repRes.status  === "fulfilled") setReports(repRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const highPriority = pending.filter((t) => t.priority === "HIGH").length;
  const todayStr = new Date().toISOString().split("T")[0];
  const reportedToday = reports.filter((r) => r.created_at?.startsWith(todayStr)).length;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="h-28 skeleton-shimmer rounded-2xl shadow-card" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 to-purple-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="absolute -top-6 -right-6 w-36 h-36 bg-white/10 rounded-full" />
        <div className="absolute -bottom-10 right-8 w-52 h-52 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-purple-200">Laboratory Panel</p>
          <h1 className="text-2xl font-extrabold mt-1">{user?.username}</h1>
          <p className="text-purple-200 text-sm mt-2">
            <span className="text-white font-bold">{pending.length}</span> test{pending.length !== 1 ? "s" : ""} awaiting processing
            {highPriority > 0 && (
              <span className="ml-2 text-red-300 font-bold">· {highPriority} HIGH priority</span>
            )}
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FlaskConical}  label="Total Tests"      value={allTests.length}  color="bg-purple-50 text-purple-500"  to="/laboratory/pending" />
        <StatCard icon={Clock}         label="Pending Tests"    value={pending.length}   color="bg-amber-50 text-amber-500"    to="/laboratory/pending" />
        <StatCard icon={CheckCircle}   label="Completed Tests"  value={completed.length} color="bg-emerald-50 text-emerald-500" to="/laboratory/completed" />
        <StatCard icon={FileText}      label="Reports Today"    value={reportedToday}    color="bg-blue-50 text-blue-500"      to="/laboratory/reports" />
      </div>

      {/* Two-column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Urgent Pending Tests */}
        <Card
          title="Pending Tests"
          action={
            <Link to="/laboratory/pending" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2.5 mt-2">
            {pending.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-10 w-10 text-emerald-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No pending tests. All clear!</p>
              </div>
            ) : pending.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg ${t.priority === "HIGH" ? "bg-red-50" : "bg-amber-50"}`}>
                    <FlaskConical className={`h-4 w-4 ${t.priority === "HIGH" ? "text-red-500" : "text-amber-500"}`} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{t.test_name}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Patient #{t.patient} · {t.ordered_date}</p>
                  </div>
                </div>
                <Badge variant={priorityVariant[t.priority] || "slate"}>{t.priority}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Reports */}
        <Card
          title="Recently Uploaded Reports"
          action={
            <Link to="/laboratory/reports" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2.5 mt-2">
            {reports.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-10 w-10 text-slate-200 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No reports uploaded yet.</p>
                <Link to="/laboratory/upload" className="text-xs text-purple-500 font-semibold hover:underline mt-1 inline-block">
                  Upload first report →
                </Link>
              </div>
            ) : reports.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-800">Test #{r.lab_test}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{r.created_at?.split("T")[0]} · {r.result?.slice(0, 30)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success">Uploaded</Badge>
                  {r.report_file && (
                    <a href={r.report_file} target="_blank" rel="noopener noreferrer"
                      className="text-[10px] font-bold text-purple-600 hover:underline">
                      ↓ File
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* High-priority alert */}
      {highPriority > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-bold text-red-800">
              {highPriority} HIGH priority test{highPriority !== 1 ? "s" : ""} require immediate attention.
            </p>
            <p className="text-xs text-red-600 mt-0.5">Please process these first and upload results promptly.</p>
          </div>
          <Link to="/laboratory/pending" className="text-xs font-bold text-red-700 bg-red-100 px-3 py-1.5 rounded-xl hover:bg-red-200 transition-colors whitespace-nowrap">
            View Now →
          </Link>
        </div>
      )}
    </div>
  );
};

export default LaboratoryDashboard;
