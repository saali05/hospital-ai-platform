import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Modal from "../../components/Modal";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Pagination from "../../components/Pagination";
import { Plus, Eye } from "lucide-react";

const PAGE_SIZE = 10;

const STATUS_OPTS = [
  { value: "", label: "All Statuses" },
  { value: "ORDERED", label: "Ordered" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];
const PRIORITY_OPTS = [
  { value: "", label: "All Priorities" },
  { value: "ROUTINE", label: "Routine" },
  { value: "URGENT", label: "Urgent" },
  { value: "EMERGENCY", label: "Emergency" },
];
const statusVariant = { ORDERED: "info", IN_PROGRESS: "warning", COMPLETED: "success", CANCELLED: "danger" };
const priorityVariant = { EMERGENCY: "danger", URGENT: "warning", ROUTINE: "slate" };

const DoctorLabRequests = ({ patientId }) => {
  const { showToast } = useToast();
  const [labTests, setLabTests] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { appointment: "", patient: "", test_name: "", description: "", priority: "ROUTINE" },
  });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [testsRes, repRes, patRes, apptRes] = await Promise.allSettled([
        axiosInstance.get("/lab-tests/"),
        axiosInstance.get("/lab-reports/doctor/"),
        axiosInstance.get("/patients/"),
        axiosInstance.get("/appointments/"),
      ]);
      if (testsRes.status === "fulfilled") setLabTests(testsRes.value.data);
      if (repRes.status === "fulfilled") setLabReports(repRes.value.data);
      if (patRes.status === "fulfilled") setPatients(patRes.value.data);
      if (apptRes.status === "fulfilled") setAppointments(apptRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = labTests.filter((t) => {
    if (patientId && String(t.patient) !== String(patientId)) return false;
    const q = searchQuery.toLowerCase();
    const matchQ = t.test_name?.toLowerCase().includes(q) || String(t.patient || "").includes(q);
    const matchStatus = statusFilter ? t.status === statusFilter : true;
    const matchPriority = priorityFilter ? t.priority === priorityFilter : true;
    return matchQ && matchStatus && matchPriority;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const patientOptions = patients.map((p) => ({ value: p.id, label: p.username || `Patient #${p.id}` }));
  const apptOptions = appointments
    .filter((a) => !patientId || String(a.patient) === String(patientId))
    .map((a) => ({
      value: a.id,
      label: `#${a.appointment_number} — ${a.appointment_date}`,
    }));

  const onSubmit = async (data) => {
    setIsSaving(true);
    try {
      await axiosInstance.post("/lab-tests/", data);
      showToast("Lab test ordered successfully!", "success");
      fetchAll();
      setIsFormOpen(false);
      reset();
    } catch (err) {
      const data = err.response?.data;
      let msg = "Failed to order lab test.";
      if (typeof data === "string") msg = data;
      else if (data?.detail) msg = data.detail;
      else if (data?.non_field_errors) msg = Array.isArray(data.non_field_errors) ? data.non_field_errors.join(" ") : data.non_field_errors;
      else if (data && typeof data === "object") {
        msg = Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`).join(" | ");
      }
      showToast(msg, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const findReport = (testId) => labReports.find((r) => r.lab_test === testId);

  const columns = [
    {
      key: "test_name",
      title: "Test Name",
      render: (val) => <span className="font-semibold text-slate-800">{val}</span>,
    },
    {
      key: "patient",
      title: "Patient",
      render: (val) => patients.find((p) => p.id === val)?.username || `#${val}`,
    },
    { key: "ordered_date", title: "Ordered" },
    {
      key: "priority",
      title: "Priority",
      render: (val) => <Badge variant={priorityVariant[val] || "slate"}>{val || "ROUTINE"}</Badge>,
    },
    {
      key: "status",
      title: "Status",
      render: (val) => <Badge variant={statusVariant[val] || "slate"}>{val}</Badge>,
    },
    {
      key: "actions",
      title: "",
      style: { width: "80px" },
      render: (_, row) => {
        const report = findReport(row.id);
        return (
          <div className="flex gap-1">
            <button
              onClick={() => { setSelected(row); setIsDetailOpen(true); }}
              className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
              title="View Test"
            >
              <Eye className="h-4 w-4" />
            </button>
            {report && (
              <button
                onClick={() => { setSelectedReport(report); setIsReportOpen(true); }}
                className="px-2 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                title="View Report"
              >
                Report
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {!patientId && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Lab Requests</h1>
            <p className="text-xs text-slate-500 mt-1">Order and track laboratory tests for your patients.</p>
          </div>
          <Button onClick={() => { reset(); setIsFormOpen(true); }} icon={Plus}>Order Lab Test</Button>
        </div>
      )}
      {patientId && (
        <div className="flex justify-end">
          <Button onClick={() => { reset(); reset({ patient: patientId }); setIsFormOpen(true); }} icon={Plus}>Order Lab Test</Button>
        </div>
      )}

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by test name or patient..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select options={STATUS_OPTS} placeholder="All Statuses" value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="sm:w-36" />
          <Select options={PRIORITY_OPTS} placeholder="All Priorities" value={priorityFilter}
            onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }} className="sm:w-36" />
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

      {/* Test Detail Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Lab Test Details" size="md">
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
                      : label === "Priority" ? <Badge variant={priorityVariant[val] || "slate"}>{val}</Badge>
                      : val || "—"}
                  </p>
                </div>
              ))}
            </div>
            {selected.description && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Description</p>
                <p className="text-slate-700 mt-1">{selected.description}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Report Modal */}
      <Modal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} title="Lab Report" size="md">
        {selectedReport && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Result", selectedReport.result],
                ["Uploaded By", selectedReport.uploaded_by_name || `User #${selectedReport.uploaded_by}`],
                ["Date", selectedReport.created_at?.split("T")[0]],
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
                <p className="text-emerald-800 mt-1">{selectedReport.findings}</p>
              </div>
            )}
            {selectedReport.remarks && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Remarks</p>
                <p className="text-slate-700 mt-1">{selectedReport.remarks}</p>
              </div>
            )}
            {selectedReport.report_file && (
              <a href={selectedReport.report_file} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold underline">
                📄 Download Report File
              </a>
            )}
          </div>
        )}
      </Modal>

      {/* Order Test Modal */}
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title="Order Laboratory Test" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Select label="Appointment" options={apptOptions} required
            error={errors.appointment?.message}
            {...register("appointment", { required: "Appointment is required." })} />
          {!patientId && (
            <Select label="Patient" options={patientOptions} required
              error={errors.patient?.message}
              {...register("patient", { required: "Patient is required." })} />
          )}
          {patientId && (
            <input type="hidden" {...register("patient", { required: true })} value={patientId} />
          )}
          <Input label="Test Name" placeholder="e.g. CBC, Lipid Panel, HbA1c" required
            error={errors.test_name?.message}
            {...register("test_name", { required: "Test name is required." })} />
          <Select
            label="Priority"
            options={[
              { value: "ROUTINE", label: "Routine" },
              { value: "URGENT", label: "Urgent" },
              { value: "EMERGENCY", label: "Emergency" },
            ]}
            {...register("priority")}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Description / Clinical Indication</label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="Reason for ordering this test..."
              {...register("description")} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setIsFormOpen(false)} isDisabled={isSaving}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>Order Test</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DoctorLabRequests;
