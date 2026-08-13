import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Loader from "../../components/Loader";
import { TableSkeleton } from "../../components/Skeleton";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import { CheckCircle, Eye, FileText, Download } from "lucide-react";

const PAGE_SIZE = 10;
const priorityVariant = { EMERGENCY: "danger", URGENT: "warning", ROUTINE: "slate", HIGH: "danger", MEDIUM: "warning", LOW: "success" };
const PRIORITY_OPTS = [
  { value: "", label: "All Priorities" },
  { value: "EMERGENCY", label: "Emergency" },
  { value: "URGENT",    label: "Urgent" },
  { value: "ROUTINE",   label: "Routine" },
];

const CompletedTests = () => {
  const { showToast } = useToast();
  const [tests, setTests] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedTest, setSelectedTest] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [testRes, repRes] = await Promise.allSettled([
          axiosInstance.get("/lab-tests/completed/"),
          axiosInstance.get("/lab-reports/"),
        ]);
        if (testRes.status === "fulfilled") setTests(testRes.value.data);
        if (repRes.status  === "fulfilled") setReports(repRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getReport = (testId) => reports.find((r) => r.lab_test === testId);

  const filtered = tests.filter((t) => {
    const q = searchQuery.toLowerCase();
    const matchQ = t.test_name?.toLowerCase().includes(q) || String(t.patient || "").includes(q);
    const matchP = priorityFilter ? t.priority === priorityFilter : true;
    return matchQ && matchP;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns = [
    {
      key: "test_name",
      title: "Test Name",
      render: (val) => <span className="font-semibold text-slate-800">{val}</span>,
    },
    {
      key: "patient",
      title: "Patient",
      render: (val) => `#${val}`,
    },
    {
      key: "priority",
      title: "Priority",
      render: (val) => <Badge variant={priorityVariant[val] || "slate"}>{val}</Badge>,
    },
    {
      key: "ordered_date",
      title: "Ordered",
    },
    {
      key: "status",
      title: "Status",
      render: () => <Badge variant="success">COMPLETED</Badge>,
    },
    {
      key: "actions",
      title: "",
      style: { width: "96px" },
      render: (_, row) => {
        const rep = getReport(row.id);
        return (
          <div className="flex gap-1">
            <button
              onClick={() => setSelectedTest(row)}
              className="p-1.5 text-slate-400 hover:text-purple-500 rounded-lg hover:bg-slate-100 transition-colors"
              title="View Test"
            >
              <Eye className="h-4 w-4" />
            </button>
            {rep ? (
              <button
                onClick={() => setSelectedReport(rep)}
                className="px-2 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                title="View Report"
              >
                Report
              </button>
            ) : (
              <span className="px-2 py-1 text-[10px] text-slate-400 rounded-lg bg-slate-50">No Report</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Completed Tests</h1>
        <p className="text-xs text-slate-500 mt-1">All completed lab tests with attached reports.</p>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-emerald-50 rounded-2xl p-4 text-center border border-emerald-100 shadow-card">
            <p className="text-2xl font-extrabold text-emerald-600">{tests.length}</p>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">Completed Tests</p>
          </div>
          <div className="bg-blue-50 rounded-2xl p-4 text-center border border-blue-100 shadow-card">
            <p className="text-2xl font-extrabold text-blue-600">{reports.length}</p>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">Reports Uploaded</p>
          </div>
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
          <span className="text-xs text-slate-500 self-center whitespace-nowrap">{filtered.length} tests</span>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No completed tests found.</p>
          </div>
        ) : (
          <>
            <Table columns={columns} data={paginated} />
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      {/* Test Detail Modal */}
      <Modal isOpen={!!selectedTest} onClose={() => setSelectedTest(null)} title="Completed Test" size="md">
        {selectedTest && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-emerald-500" />
              <div>
                <p className="font-bold text-emerald-800">{selectedTest.test_name}</p>
                <p className="text-emerald-600 mt-0.5">Completed · {selectedTest.ordered_date}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Patient",  `#${selectedTest.patient}`],
                ["Doctor",   `#${selectedTest.doctor}`],
                ["Priority", selectedTest.priority],
                ["Ordered",  selectedTest.ordered_date],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">
                    {label === "Priority" ? <Badge variant={priorityVariant[val]}>{val}</Badge> : val}
                  </p>
                </div>
              ))}
            </div>
            {selectedTest.description && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Description</p>
                <p className="text-slate-700 mt-1">{selectedTest.description}</p>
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
                ["Result",    selectedReport.result],
                ["Date",      selectedReport.created_at?.split("T")[0]],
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

export default CompletedTests;
