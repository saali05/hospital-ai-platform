import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Loader from "../../components/Loader";
import { CardSkeleton } from "../../components/Skeleton";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import Button from "../../components/Button";
import { FlaskConical, UploadCloud, AlertCircle, Eye } from "lucide-react";

const PAGE_SIZE = 9;
const priorityVariant = { EMERGENCY: "danger", URGENT: "warning", ROUTINE: "slate", HIGH: "danger", MEDIUM: "warning", LOW: "success" };
const PRIORITY_OPTS = [
  { value: "", label: "All Priorities" },
  { value: "EMERGENCY", label: "Emergency" },
  { value: "URGENT",    label: "Urgent" },
  { value: "ROUTINE",   label: "Routine" },
];

const PendingTests = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axiosInstance.get("/lab-tests/pending/")
      .then((res) => setTests(res.data))
      .catch(() => showToast("Failed to load pending tests.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tests.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchQ = t.test_name?.toLowerCase().includes(q) || String(t.patient || "").includes(q);
    const matchP = priorityFilter ? t.priority === priorityFilter : true;
    return matchQ && matchP;
  });

  const sorted = [...filtered].sort((a, b) => {
    const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const highCount = tests.filter((t) => t.priority === "HIGH").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Pending Tests</h1>
        <p className="text-xs text-slate-500 mt-1">
          Ordered lab tests awaiting processing. HIGH priority tests are listed first.
        </p>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Pending", value: tests.length,  color: "text-amber-600",  bg: "bg-amber-50" },
            { label: "High Priority", value: highCount,     color: "text-red-600",    bg: "bg-red-50" },
            { label: "In Queue",      value: tests.length - highCount, color: "text-blue-600", bg: "bg-blue-50" },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-4 text-center border border-white shadow-card`}>
              <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {highCount > 0 && !loading && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-xs">
          <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
          <p className="text-red-800 font-semibold">
            {highCount} HIGH priority test{highCount !== 1 ? "s" : ""} need immediate processing.
          </p>
        </div>
      )}

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search test name or patient..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select
            options={PRIORITY_OPTS}
            value={priorityFilter}
            onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
            className="sm:w-40"
          />
          <span className="text-xs text-slate-500 self-center whitespace-nowrap">{sorted.length} tests</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-12">
            <FlaskConical className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No pending tests found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginated.map((t) => {
              const isHigh = t.priority === "HIGH";
              return (
                <div
                  key={t.id}
                  className={`p-4 rounded-2xl border shadow-card hover:-translate-y-0.5 hover:shadow-md transition-all
                    ${isHigh ? "bg-red-50 border-red-200" : "bg-white border-slate-100"}`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className={`p-2 rounded-xl ${isHigh ? "bg-red-100" : "bg-purple-50"}`}>
                      <FlaskConical className={`h-5 w-5 ${isHigh ? "text-red-500" : "text-purple-500"}`} />
                    </div>
                    <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                  </div>

                  <p className="text-sm font-bold text-slate-800 mt-3">{t.test_name}</p>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{t.description || "No description."}</p>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span>Patient #{t.patient}</span>
                    <span>Doctor #{t.doctor}</span>
                    <span>Ordered: {t.ordered_date}</span>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => setSelected(t)}
                      className="flex-1 py-2 text-xs font-bold bg-slate-50 text-slate-600 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => navigate("/laboratory/upload", { state: { test: t } })}
                      className="flex-1 py-2 text-xs font-bold bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors flex items-center justify-center gap-1"
                    >
                      <UploadCloud className="h-3.5 w-3.5" /> Upload Report
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Test Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Test Details" size="md">
        {selected && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Test Name",   selected.test_name],
                ["Priority",    selected.priority],
                ["Status",      selected.status],
                ["Ordered",     selected.ordered_date],
                ["Patient",     `#${selected.patient}`],
                ["Doctor",      `#${selected.doctor}`],
                ["Appointment", `#${selected.appointment}`],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">
                    {label === "Priority" ? <Badge variant={priorityVariant[val]}>{val}</Badge>
                      : label === "Status" ? <Badge variant="warning">{val}</Badge>
                      : val || "—"}
                  </p>
                </div>
              ))}
            </div>
            {selected.description && (
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                <p className="text-purple-600 font-semibold">Clinical Indication</p>
                <p className="text-slate-700 mt-1">{selected.description}</p>
              </div>
            )}
            <button
              onClick={() => { setSelected(null); navigate("/laboratory/upload", { state: { test: selected } }); }}
              className="w-full py-3 text-sm font-bold bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              <UploadCloud className="h-4 w-4" /> Upload Report for This Test
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PendingTests;
