import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import SearchBar from "../../components/SearchBar";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import { FlaskConical, Download, FileText } from "lucide-react";

const PAGE_SIZE = 8;
const statusVariant = { ORDERED: "info", IN_PROGRESS: "warning", COMPLETED: "success", CANCELLED: "danger" };
const priorityVariant = { HIGH: "danger", MEDIUM: "warning", LOW: "success", ROUTINE: "slate" };

const PatientLabReports = () => {
  const { showToast } = useToast();
  const [labTests, setLabTests] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null); // selected test
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const load = async () => {
      const [testsRes, repRes] = await Promise.allSettled([
        axiosInstance.get("/lab-tests/patient/"),
        axiosInstance.get("/lab-reports/patient/"),
      ]);
      if (testsRes.status === "fulfilled") setLabTests(testsRes.value.data);
      if (repRes.status === "fulfilled") setLabReports(repRes.value.data);
      setLoading(false);
    };
    load();
  }, []);

  const filtered = labTests.filter((t) => {
    const q = searchQuery.toLowerCase();
    return t.test_name?.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getReport = (testId) => labReports.find((r) => r.lab_test === testId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Lab Reports</h1>
        <p className="text-xs text-slate-500 mt-1">Track your laboratory tests and download completed reports.</p>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search test name..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} test{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <FlaskConical className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No laboratory tests found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginated.map((t) => {
              const report = getReport(t.id);
              return (
                <div
                  key={t.id}
                  className="p-4 bg-white border border-slate-100 rounded-2xl shadow-card hover:-translate-y-0.5 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-50 rounded-xl">
                        <FlaskConical className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{t.test_name}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{t.ordered_date}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={statusVariant[t.status] || "slate"}>{t.status}</Badge>
                      <Badge variant={priorityVariant[t.priority] || "slate"}>{t.priority || "ROUTINE"}</Badge>
                    </div>
                  </div>

                  {t.description && (
                    <p className="text-xs text-slate-400 mt-3 line-clamp-2">{t.description}</p>
                  )}

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => setSelected(t)}
                      className="flex-1 py-2 text-xs font-bold bg-slate-50 text-slate-600 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                    >
                      View Test
                    </button>
                    {report ? (
                      <button
                        onClick={() => setSelectedReport(report)}
                        className="flex-1 py-2 text-xs font-bold bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors flex items-center justify-center gap-1"
                      >
                        <FileText className="h-3.5 w-3.5" /> View Report
                      </button>
                    ) : (
                      <span className="flex-1 py-2 text-xs font-bold bg-slate-100 text-slate-400 rounded-xl text-center">
                        Awaiting Report
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Test Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Lab Test Details" size="md">
        {selected && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Test Name", selected.test_name],
                ["Priority", selected.priority],
                ["Status", selected.status],
                ["Ordered Date", selected.ordered_date],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">
                    {label === "Status" ? <Badge variant={statusVariant[val] || "slate"}>{val}</Badge>
                      : label === "Priority" ? <Badge variant={priorityVariant[val] || "slate"}>{val || "ROUTINE"}</Badge>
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
          </div>
        )}
      </Modal>

      {/* Report Modal */}
      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Lab Report" size="md">
        {selectedReport && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Result", selectedReport.result],
                ["Report Date", selectedReport.created_at?.split("T")[0]],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">{val || "—"}</p>
                </div>
              ))}
            </div>
            {selectedReport.findings && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-emerald-600 font-semibold">Findings</p>
                <p className="text-emerald-800 mt-1 leading-relaxed">{selectedReport.findings}</p>
              </div>
            )}
            {selectedReport.remarks && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Remarks</p>
                <p className="text-slate-700 mt-1">{selectedReport.remarks}</p>
              </div>
            )}
            {selectedReport.report_file && (
              <a
                href={selectedReport.report_file}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 flex items-center justify-center gap-2 text-sm font-bold bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
              >
                <Download className="h-4 w-4" /> Download Report File
              </a>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientLabReports;
