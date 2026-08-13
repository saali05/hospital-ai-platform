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
import { FileText, Download, Eye, Edit2 } from "lucide-react";
import { useForm } from "react-hook-form";
import Button from "../../components/Button";
import { useToast as useToastHook } from "../../context/ToastContext";

const PAGE_SIZE = 10;
const priorityVariant = { HIGH: "danger", MEDIUM: "warning", LOW: "success" };

const PatientReports = () => {
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [repRes, testRes] = await Promise.allSettled([
        axiosInstance.get("/lab-reports/"),
        axiosInstance.get("/lab-tests/"),
      ]);
      if (repRes.status  === "fulfilled") setReports(repRes.value.data);
      if (testRes.status === "fulfilled") setTests(testRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const getTest = (testId) => tests.find((t) => t.id === testId);

  // Build date filter options
  const uniqueDates = [...new Set(reports.map((r) => r.created_at?.split("T")[0]).filter(Boolean))].sort().reverse();
  const dateOpts = [{ value: "", label: "All Dates" }, ...uniqueDates.map((d) => ({ value: d, label: d }))];

  const filtered = reports.filter((r) => {
    const q = searchQuery.toLowerCase();
    const test = getTest(r.lab_test);
    const matchQ = test?.test_name?.toLowerCase().includes(q) || String(r.lab_test).includes(q) || r.result?.toLowerCase().includes(q);
    const matchDate = dateFilter ? r.created_at?.startsWith(dateFilter) : true;
    return matchQ && matchDate;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openEdit = (report) => {
    setEditTarget(report);
    reset({ findings: report.findings, result: report.result, remarks: report.remarks });
    setSelectedFile(null);
    setIsEditOpen(true);
  };

  const onUpdate = async (data) => {
    setIsSaving(true);
    try {
      const formData = new FormData();
      if (data.findings) formData.append("findings", data.findings);
      if (data.result)   formData.append("result",   data.result);
      if (data.remarks)  formData.append("remarks",  data.remarks);
      if (selectedFile)  formData.append("report_file", selectedFile);

      await axiosInstance.patch(`/lab-reports/${editTarget.id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast("Report updated successfully!", "success");
      fetchAll();
      setIsEditOpen(false);
    } catch (err) {
      const detail = err.response?.data;
      const msg = detail?.non_field_errors?.[0] || detail?.detail || JSON.stringify(detail);
      showToast(msg || "Update failed.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    {
      key: "lab_test",
      title: "Test",
      render: (val) => {
        const test = getTest(val);
        return (
          <div>
            <p className="font-semibold text-slate-800 text-xs">{test?.test_name || `Test #${val}`}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Patient #{test?.patient}</p>
          </div>
        );
      },
    },
    {
      key: "lab_test",
      title: "Priority",
      render: (val) => {
        const test = getTest(val);
        return test ? <Badge variant={priorityVariant[test.priority]}>{test.priority}</Badge> : "—";
      },
    },
    {
      key: "result",
      title: "Result",
      render: (val) => val ? val.slice(0, 40) + (val.length > 40 ? "…" : "") : "—",
    },
    {
      key: "created_at",
      title: "Uploaded",
      render: (val) => val?.split("T")[0] || "—",
    },
    {
      key: "report_file",
      title: "File",
      render: (val) =>
        val ? (
          <a
            href={val}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-600 hover:text-purple-800"
          >
            <Download className="h-3.5 w-3.5" /> Download
          </a>
        ) : (
          <span className="text-[11px] text-slate-400">No file</span>
        ),
    },
    {
      key: "actions",
      title: "",
      style: { width: "80px" },
      render: (_, row) => (
        <div className="flex gap-1">
          <button
            onClick={() => setSelected(row)}
            className="p-1.5 text-slate-400 hover:text-purple-500 rounded-lg hover:bg-slate-100 transition-colors"
            title="View"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-slate-100 transition-colors"
            title="Edit"
          >
            <Edit2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Patient Reports</h1>
        <p className="text-xs text-slate-500 mt-1">All uploaded lab reports. Edit or download individual reports.</p>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Reports",       value: reports.length,                                   color: "text-purple-600", bg: "bg-purple-50" },
            { label: "With File Attached",  value: reports.filter((r) => r.report_file).length,      color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Uploaded Today",      value: reports.filter((r) => r.created_at?.startsWith(new Date().toISOString().split("T")[0])).length, color: "text-blue-600", bg: "bg-blue-50" },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-2xl p-4 text-center border border-white shadow-card`}>
              <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search test name, result..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select
            options={dateOpts}
            value={dateFilter}
            onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
            className="sm:w-44"
          />
          <span className="text-xs text-slate-500 self-center whitespace-nowrap">{filtered.length} reports</span>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No reports found.</p>
          </div>
        ) : (
          <>
            <Table columns={columns} data={paginated} />
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      {/* View Report Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Lab Report Details" size="md">
        {selected && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Test",     getTest(selected.lab_test)?.test_name || `#${selected.lab_test}`],
                ["Uploaded", selected.created_at?.split("T")[0]],
                ["Result",   selected.result],
                ["Uploaded By", selected.uploaded_by_name || `#${selected.uploaded_by}`],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">{val || "—"}</p>
                </div>
              ))}
            </div>
            {selected.findings && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-emerald-600 font-semibold">Findings</p>
                <p className="text-emerald-800 mt-1 leading-relaxed">{selected.findings}</p>
              </div>
            )}
            {selected.remarks && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Remarks</p>
                <p className="text-slate-700 mt-1">{selected.remarks}</p>
              </div>
            )}
            {selected.report_file && (
              <a
                href={selected.report_file}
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

      {/* Edit Report Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Report" size="lg">
        <form onSubmit={handleSubmit(onUpdate)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Findings</label>
            <textarea rows={3} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              {...register("findings")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Result</label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              {...register("result")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Remarks</label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              {...register("remarks")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Replace Report File (optional)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setIsEditOpen(false)} isDisabled={isSaving}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientReports;
