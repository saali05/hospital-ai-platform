import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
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
import { Plus, Trash2, Eye, Printer } from "lucide-react";

const PAGE_SIZE = 10;

const DoctorPrescriptions = ({ patientId }) => {
  const { showToast } = useToast();
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    defaultValues: {
      appointment: "",
      diagnosis: "",
      notes: "",
      items: [{ medicine_name: "", dosage: "", frequency: "", duration: "", instructions: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [prescRes, apptRes] = await Promise.allSettled([
        axiosInstance.get("/prescriptions/"),
        axiosInstance.get("/appointments/"),
      ]);
      if (prescRes.status === "fulfilled") setPrescriptions(prescRes.value.data);
      if (apptRes.status === "fulfilled") setAppointments(apptRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const validApptIds = patientId
    ? appointments.filter((a) => String(a.patient) === String(patientId)).map((a) => a.id)
    : appointments.map((a) => a.id);

  const filtered = prescriptions.filter((p) => {
    if (patientId && !validApptIds.includes(p.appointment)) return false;
    const q = searchQuery.toLowerCase();
    return (
      String(p.appointment || "").includes(q) ||
      p.diagnosis?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const apptOptions = appointments
    .filter((a) => !patientId || String(a.patient) === String(patientId))
    .map((a) => ({
      value: a.id,
      label: `#${a.appointment_number} — ${a.appointment_date}`,
    }));

  const onSubmit = async (data) => {
    setIsSaving(true);
    try {
      await axiosInstance.post("/prescriptions/", data);
      showToast("Prescription created successfully!", "success");
      fetchAll();
      setIsFormOpen(false);
      reset();
    } catch (err) {
      const data = err.response?.data;
      let msg = "Failed to create prescription.";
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
      key: "appointment",
      title: "Appointment",
      render: (val) => {
        const appt = appointments.find((a) => a.id === val);
        return appt ? (
          <span className="font-mono text-xs font-bold text-primary-700 bg-primary-50 px-2 py-1 rounded-lg">
            #{appt.appointment_number}
          </span>
        ) : `#${val}`;
      },
    },
    {
      key: "diagnosis",
      title: "Diagnosis",
      render: (val) => val ? val.slice(0, 50) + (val.length > 50 ? "…" : "") : "—",
    },
    {
      key: "items",
      title: "Items",
      render: (val) => <Badge variant="slate">{val?.length || 0} medicine{val?.length !== 1 ? "s" : ""}</Badge>,
    },
    { key: "created_at", title: "Created", render: (val) => val?.split("T")[0] || "—" },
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
            <h1 className="text-2xl font-bold text-slate-800">Prescriptions</h1>
            <p className="text-xs text-slate-500 mt-1">Create and manage patient prescriptions with medicine items.</p>
          </div>
          <Button onClick={() => { reset(); setIsFormOpen(true); }} icon={Plus}>New Prescription</Button>
        </div>
      )}
      {patientId && (
        <div className="flex justify-end">
          <Button onClick={() => { reset(); setIsFormOpen(true); }} icon={Plus}>New Prescription</Button>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by appointment, diagnosis..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} found</span>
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

      {/* Detail Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Prescription Details" size="lg">
        {selected && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Diagnosis</p>
                <p className="text-slate-800 font-bold mt-1">{selected.diagnosis || "—"}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Created</p>
                <p className="text-slate-800 font-bold mt-1">{selected.created_at?.split("T")[0] || "—"}</p>
              </div>
            </div>

            {selected.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Notes</p>
                <p className="text-slate-700 mt-1">{selected.notes}</p>
              </div>
            )}

            {selected.items?.length > 0 && (
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Medicine Items</p>
                <div className="flex flex-col gap-2">
                  {selected.items.map((item, i) => (
                    <div key={i} className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-blue-800">{item.medicine_name}</p>
                        <span className="text-[10px] text-blue-600 font-semibold">{item.dosage}</span>
                      </div>
                      <p className="text-blue-600 mt-1">{item.frequency} &bull; {item.duration}</p>
                      {item.instructions && <p className="text-blue-500 mt-0.5 italic">{item.instructions}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  const printWin = window.open("", "_blank");
                  printWin.document.write(`
                    <html>
                      <head>
                        <title>Prescription #${selected.id}</title>
                        <style>
                          body { font-family: sans-serif; padding: 24px; color: #1e293b; }
                          h2 { color: #2563eb; margin-bottom: 4px; }
                          p { font-size: 14px; margin: 4px 0; }
                          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
                          th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; font-size: 13px; }
                          th { background-color: #f1f5f9; }
                        </style>
                      </head>
                      <body>
                        <h2>Hospital Management System</h2>
                        <p><strong>Official Prescription #${selected.id}</strong></p>
                        <p>Diagnosis: ${selected.diagnosis || "General"}</p>
                        <p>Date: ${selected.created_at?.split("T")[0] || ""}</p>
                        <table>
                          <thead>
                            <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr>
                          </thead>
                          <tbody>
                            ${(selected.items || []).map(i => `
                              <tr>
                                <td>${i.medicine_name || i.medicine}</td>
                                <td>${i.dosage}</td>
                                <td>${i.frequency}</td>
                                <td>${i.duration}</td>
                                <td>${i.instructions || "-"}</td>
                              </tr>
                            `).join("")}
                          </tbody>
                        </table>
                        ${selected.notes ? `<p style="margin-top:16px;"><strong>Clinical Notes:</strong> ${selected.notes}</p>` : ""}
                      </body>
                    </html>
                  `);
                  printWin.document.close();
                  printWin.focus();
                  printWin.print();
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs rounded-xl transition-colors"
              >
                <Printer className="h-4 w-4" /> Print / Export PDF
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Prescription Modal */}
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title="New Prescription" size="xl">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Select
            label="Appointment"
            options={apptOptions}
            required
            error={errors.appointment?.message}
            {...register("appointment", { required: "Appointment is required." })}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Diagnosis <span className="text-danger-500">*</span></label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="Clinical diagnosis..."
              {...register("diagnosis", { required: "Diagnosis is required." })} />
            {errors.diagnosis && <span className="text-xs text-danger-500">{errors.diagnosis.message}</span>}
          </div>

          {/* Medicine Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Medicine Items</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() => append({ medicine_name: "", dosage: "", frequency: "", duration: "", instructions: "" })}
              >
                Add Medicine
              </Button>
            </div>
            <div className="flex flex-col gap-3">
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 relative">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Input label="Medicine Name" placeholder="Amoxicillin" required
                      {...register(`items.${index}.medicine_name`, { required: true })} />
                    <Input label="Dosage" placeholder="500mg" {...register(`items.${index}.dosage`)} />
                    <Input label="Frequency" placeholder="3x daily" {...register(`items.${index}.frequency`)} />
                    <Input label="Duration" placeholder="7 days" {...register(`items.${index}.duration`)} />
                  </div>
                  <Input label="Special Instructions" placeholder="Take with food..." className="mt-3"
                    {...register(`items.${index}.instructions`)} />
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-danger-500 rounded-lg hover:bg-danger-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Additional Notes</label>
            <textarea rows={2} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="Follow-up instructions, diet advice..."
              {...register("notes")} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setIsFormOpen(false)} isDisabled={isSaving}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>Issue Prescription</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DoctorPrescriptions;
