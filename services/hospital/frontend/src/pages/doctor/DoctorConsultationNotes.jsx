import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import { useToast } from "../../context/ToastContext";
import { consultationService } from "../../api";
import { Save } from "lucide-react";

const DoctorConsultationNotes = ({ consultation, patientId, onUpdate }) => {
  const { showToast } = useToast();
  const { register, handleSubmit, setValue, reset } = useForm();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (consultation) {
      setValue("notes", consultation.notes || "");
    } else {
      reset();
    }
  }, [consultation, setValue, reset]);

  const onSubmit = async (data) => {
    if (!consultation) {
      showToast("No active consultation to update.", "error");
      return;
    }
    try {
      setIsSaving(true);
      await consultationService.update(consultation.id, {
        notes: data.notes,
        appointment: consultation.appointment,
        doctor: consultation.doctor,
        patient: consultation.patient,
        status: consultation.status,
      });
      showToast("Consultation notes saved.", "success");
      if (onUpdate) onUpdate();
    } catch {
      showToast("Failed to save notes.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (!consultation) {
    return (
      <Card>
        <div className="flex flex-col items-center justify-center h-48">
          <p className="text-slate-500 font-medium">No active consultation.</p>
          <p className="text-xs text-slate-400 mt-1">Start a consultation to write clinical notes.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Consultation Notes">
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-600 mb-1.5 block">Clinical / SOAP Notes</label>
          <textarea
            rows={10}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            placeholder="Write subjective, objective, assessment, and plan (SOAP) notes..."
            {...register("notes")}
            disabled={consultation.status === "COMPLETED"}
          />
        </div>
        {consultation.status !== "COMPLETED" && (
          <div className="flex justify-end">
            <Button type="submit" isLoading={isSaving} className="flex items-center gap-2">
              <Save className="h-4 w-4" /> Save Notes
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
};

export default DoctorConsultationNotes;
