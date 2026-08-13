import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import { useForm } from "react-hook-form";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import Modal from "../../components/Modal";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Pagination from "../../components/Pagination";
import { Eye, Plus } from "lucide-react";

const PAGE_SIZE = 10;

const DoctorMedicalRecords = ({ patientId }) => {
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const [recRes, patRes, apptRes] = await Promise.allSettled([
        axiosInstance.get("/medical-records/"),
        axiosInstance.get("/patients/"),
        axiosInstance.get("/appointments/"),
      ]);
      if (recRes.status === "fulfilled") setRecords(recRes.value.data);
      if (patRes.status === "fulfilled") setPatients(patRes.value.data);
      if (apptRes.status === "fulfilled") setAppointments(apptRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRecords(); }, []);

  const filtered = records.filter((r) => {
    if (patientId && String(r.patient) !== String(patientId)) return false;
    const q = searchQuery.toLowerCase();
    return (
      String(r.patient || "").includes(q) ||
      r.diagnosis?.toLowerCase().includes(q) ||
      r.symptoms?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const patientOptions = patients.map((p) => ({ value: p.id, label: p.username || `Patient #${p.id}` }));
  const appointmentOptions = appointments.map((a) => ({
    value: a.id,
    label: `#${a.appointment_number} — ${a.appointment_date}`,
  }));

  const onSubmit = async (data) => {
    setIsSaving(true);
    try {
      await axiosInstance.post("/medical-records/", data);
      showToast("Medical record created successfully!", "success");
      fetchRecords();
      setIsFormOpen(false);
      reset();
    } catch (err) {
      const data = err.response?.data;
      let msg = "Failed to create medical record.";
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

  const columns = [
    {
      key: "patient",
      title: "Patient",
      render: (val, row) => (
        <span className="font-semibold text-slate-800">
          {patients.find((p) => p.id === val)?.username || `#${val}`}
        </span>
      ),
    },
    {
      key: "diagnosis",
      title: "Diagnosis",
      render: (val) => (
        <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-1 rounded-lg">
          {val || "—"}
        </span>
      ),
    },
    {
      key: "symptoms",
      title: "Symptoms",
      render: (val) => val ? val.slice(0, 40) + (val.length > 40 ? "…" : "") : "—",
    },
    { key: "created_at", title: "Date", render: (val) => val?.split("T")[0] || "—" },
    {
      key: "actions",
      title: "",
      style: { width: "56px" },
      render: (_, row) => (
        <button
          onClick={() => { setSelected(row); setIsDetailOpen(true); }}
          className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {!patientId && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Medical Records</h1>
            <p className="text-xs text-slate-500 mt-1">Create and review patient medical records tied to appointments.</p>
          </div>
          <Button onClick={() => { reset(); if(patientId) { reset({ patient: patientId }) }; setIsFormOpen(true); }} icon={Plus}>New Record</Button>
        </div>
      )}
      {patientId && (
        <div className="flex justify-end">
          <Button onClick={() => { reset(); reset({ patient: patientId }); setIsFormOpen(true); }} icon={Plus}>New Record</Button>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by patient, diagnosis, symptoms..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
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

      {/* Record Detail Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Medical Record Details" size="lg">
        {selected && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Diagnosis", selected.diagnosis],
                ["Treatment", selected.treatment],
                ["Blood Pressure", selected.blood_pressure],
                ["Temperature", selected.temperature],
                ["Pulse Rate", selected.pulse_rate],
                ["Respiratory Rate", selected.respiratory_rate],
                ["Oxygen Saturation", selected.oxygen_saturation],
                ["Height", selected.height],
                ["Weight", selected.weight],
              ].map(([label, val]) => (
                val ? (
                  <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-slate-400 font-semibold">{label}</p>
                    <p className="text-slate-800 font-bold mt-1">{val}</p>
                  </div>
                ) : null
              ))}
            </div>
            {selected.symptoms && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-amber-600 font-semibold">Symptoms</p>
                <p className="text-slate-800 mt-1 leading-relaxed">{selected.symptoms}</p>
              </div>
            )}
            {selected.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Clinical Notes</p>
                <p className="text-slate-700 mt-1 leading-relaxed">{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Create Record Modal */}
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title="Create Medical Record" size="xl">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!patientId && (
              <Select label="Patient" options={patientOptions} required
                error={errors.patient?.message}
                {...register("patient", { required: "Patient is required." })} />
            )}
            {patientId && (
              <input type="hidden" {...register("patient", { required: true })} value={patientId} />
            )}
            <Select label="Appointment" options={appointmentOptions} required
              error={errors.appointment?.message}
              {...register("appointment", { required: "Appointment is required." })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600">Symptoms <span className="text-danger-500">*</span></label>
              <textarea rows={3} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="Patient-reported symptoms..."
                {...register("symptoms", { required: "Symptoms are required." })} />
              {errors.symptoms && <span className="text-xs text-danger-500">{errors.symptoms.message}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600">Diagnosis <span className="text-danger-500">*</span></label>
              <textarea rows={3} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="Doctor's clinical diagnosis..."
                {...register("diagnosis", { required: "Diagnosis is required." })} />
              {errors.diagnosis && <span className="text-xs text-danger-500">{errors.diagnosis.message}</span>}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Treatment Plan</label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="Recommended treatment..."
              {...register("treatment")} />
          </div>

          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide border-t pt-4">Vital Signs</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Input label="Blood Pressure" placeholder="e.g. 120/80" {...register("blood_pressure")} />
            <Input label="Temperature (°C)" placeholder="e.g. 37.2" {...register("temperature")} />
            <Input label="Pulse Rate (bpm)" placeholder="e.g. 72" {...register("pulse_rate")} />
            <Input label="Respiratory Rate" placeholder="e.g. 18" {...register("respiratory_rate")} />
            <Input label="Oxygen Saturation (%)" placeholder="e.g. 98" {...register("oxygen_saturation")} />
            <Input label="Height (cm)" placeholder="e.g. 175" {...register("height")} />
            <Input label="Weight (kg)" placeholder="e.g. 70" {...register("weight")} />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Clinical Notes</label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="Additional observations or notes..."
              {...register("notes")} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setIsFormOpen(false)} isDisabled={isSaving}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>Save Record</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DoctorMedicalRecords;
