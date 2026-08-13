import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import { Pill, ClipboardList, CheckCircle, AlertTriangle } from "lucide-react";

const DispenseMedicine = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const passedPrescription = location.state?.prescription || null;

  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(passedPrescription);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      prescription: passedPrescription?.id || "",
      medicine: "",
      quantity: "",
      remarks: "",
    },
  });

  const watchedMedicine = watch("medicine");
  const selectedMed = medicines.find((m) => String(m.id) === String(watchedMedicine));

  useEffect(() => {
    const load = async () => {
      try {
        const [pendRes, medRes] = await Promise.allSettled([
          axiosInstance.get("/prescriptions/pending/"),
          axiosInstance.get("/medicines/in-stock/"),
        ]);
        if (pendRes.status === "fulfilled") setPrescriptions(pendRes.value.data);
        if (medRes.status === "fulfilled") setMedicines(medRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const prescriptionOptions = prescriptions.map((p) => ({
    value: p.id,
    label: `Prescription #${p.id} — ${p.diagnosis?.slice(0, 30) || "No diagnosis"}`,
  }));

  const medicineOptions = medicines.map((m) => ({
    value: m.id,
    label: `${m.name} (${m.strength}) — Stock: ${m.stock_quantity}`,
  }));

  const onSubmit = async (data) => {
    setIsSaving(true);
    try {
      await axiosInstance.post("/dispensed-medicines/", {
        prescription: data.prescription,
        medicine: data.medicine,
        quantity: Number(data.quantity),
        remarks: data.remarks,
      });
      showToast("Medicine dispensed successfully!", "success");
      setSuccess(true);
      reset();
    } catch (err) {
      const detail = err.response?.data;
      const msg = detail?.non_field_errors?.[0] || detail?.quantity?.[0] || detail?.detail || JSON.stringify(detail);
      showToast(msg || "Failed to dispense medicine.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader size="lg" /></div>;

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 h-[60vh]">
        <div className="p-5 bg-emerald-50 rounded-full">
          <CheckCircle className="h-16 w-16 text-emerald-500" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800">Medicine Dispensed!</h2>
          <p className="text-sm text-slate-500 mt-1">The medicine has been dispensed and stock has been updated.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setSuccess(false)}>Dispense Another</Button>
          <Button onClick={() => navigate("/pharmacist/history")}>View History</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dispense Medicine</h1>
        <p className="text-xs text-slate-500 mt-1">
          Select a pending prescription, choose a medicine, and confirm quantity to dispense.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Step 1 — Prescription */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">1</div>
            <p className="text-sm font-bold text-slate-700">Select Prescription</p>
          </div>
          <Select
            label="Pending Prescription"
            options={prescriptionOptions}
            placeholder="Choose a prescription..."
            required
            error={errors.prescription?.message}
            {...register("prescription", { required: "Prescription is required." })}
          />
          {selectedPrescription && (
            <div className="mt-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
              <div className="flex items-center gap-2 mb-2">
                <ClipboardList className="h-4 w-4 text-amber-500" />
                <p className="text-xs font-bold text-amber-800">Prescription #{selectedPrescription.id}</p>
                <Badge variant="warning">PENDING</Badge>
              </div>
              {selectedPrescription.diagnosis && (
                <p className="text-xs text-amber-700 italic">"{selectedPrescription.diagnosis}"</p>
              )}
              {selectedPrescription.items?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {selectedPrescription.items.map((item, i) => (
                    <span key={i} className="text-[10px] bg-white text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                      {item.medicine_name} {item.dosage}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Step 2 — Medicine */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">2</div>
            <p className="text-sm font-bold text-slate-700">Select Medicine</p>
          </div>
          <Select
            label="Available Medicine"
            options={medicineOptions}
            placeholder="Choose a medicine from inventory..."
            required
            error={errors.medicine?.message}
            {...register("medicine", { required: "Medicine is required." })}
          />

          {selectedMed && (
            <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              {[
                ["Code",     selectedMed.medicine_code],
                ["Strength", selectedMed.strength],
                ["In Stock", selectedMed.stock_quantity],
                ["Expiry",   selectedMed.expiry_date],
              ].map(([label, val]) => (
                <div key={label}>
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className={`font-bold mt-0.5 ${label === "In Stock" && selectedMed.stock_quantity <= selectedMed.reorder_level ? "text-amber-600" : "text-slate-800"}`}>
                    {val}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Step 3 — Quantity */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center">3</div>
            <p className="text-sm font-bold text-slate-700">Quantity & Remarks</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Quantity to Dispense"
              type="number"
              min="1"
              max={selectedMed?.stock_quantity || undefined}
              placeholder="e.g. 30"
              required
              error={errors.quantity?.message}
              {...register("quantity", {
                required: "Quantity is required.",
                min: { value: 1, message: "Must be at least 1." },
                max: selectedMed ? { value: selectedMed.stock_quantity, message: `Max available: ${selectedMed.stock_quantity}` } : undefined,
              })}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600">Remarks (optional)</label>
              <textarea
                rows={2}
                placeholder="Any notes about dispensation..."
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                {...register("remarks")}
              />
            </div>
          </div>

          {selectedMed && selectedMed.stock_quantity <= selectedMed.reorder_level && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs">
              <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-amber-800 font-semibold">
                Low stock warning: Only {selectedMed.stock_quantity} units remaining. Reorder level is {selectedMed.reorder_level}.
              </p>
            </div>
          )}
        </Card>

        <Button type="submit" isLoading={isSaving} icon={Pill} size="lg" className="w-full">
          Confirm Dispensation
        </Button>
      </form>
    </div>
  );
};

export default DispenseMedicine;
