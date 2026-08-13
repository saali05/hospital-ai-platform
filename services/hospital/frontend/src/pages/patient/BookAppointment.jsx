import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { doctorService, departmentService } from "../../api";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import { CalendarPlus, Clock, ChevronRight } from "lucide-react";

const BookAppointment = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const departmentId = watch("department");
  const doctorId = watch("doctor");
  const apptDate = watch("appointment_date");

  // Load departments
  useEffect(() => {
    departmentService.getAll().then((data) => {
      setDepartments(data);
    }).catch(() => {
      showToast("Failed to load departments.", "error");
    }).finally(() => setLoadingDepartments(false));
  }, []);

  // Load doctors when department selected
  useEffect(() => {
    if (!departmentId) {
      setDoctors([]);
      return;
    }
    
    setLoadingDoctors(true);
    doctorService.getAll({ department: departmentId }).then((data) => {
      setDoctors(data);
    }).catch(() => {
      showToast("Failed to load doctors.", "error");
    }).finally(() => setLoadingDoctors(false));
    
    // Clear downstream selections
    setValue("doctor", "");
    setValue("appointment_date", "");
    setValue("appointment_time", "");
    setSelectedDoctor(null);
    setSelectedDate("");
    setSlots([]);
  }, [departmentId, setValue, showToast]);

  // Load slots when doctor + date selected
  useEffect(() => {
    if (!doctorId || !apptDate) return;
    setLoadingSlots(true);
    setSlots([]);
    setValue("appointment_time", "");
    axiosInstance
      .get(`/doctors/${doctorId}/availability/?date=${apptDate}`)
      .then((res) => setSlots(res.data?.available_slots || []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
    const doc = doctors.find((d) => String(d.id) === String(doctorId));
    setSelectedDoctor(doc);
    setSelectedDate(apptDate);
  }, [doctorId, apptDate]);

  const onSubmit = async (data) => {
    setIsSaving(true);
    try {
      await axiosInstance.post("/appointments/", data);
      showToast("Appointment booked successfully!", "success");
      reset();
      navigate("/patient/appointments");
    } catch (err) {
      const data = err.response?.data;
      let detail = data?.detail;
      if (!detail && data?.non_field_errors) {
        detail = Array.isArray(data.non_field_errors) ? data.non_field_errors.join(" ") : data.non_field_errors;
      } else if (!detail && typeof data === "object") {
        detail = JSON.stringify(data);
      }
      showToast(detail || "Failed to book appointment.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const departmentOptions = departments.map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const doctorOptions = doctors.map((d) => ({
    value: d.id,
    label: `Dr. ${d.doctor_code} — ${d.specialization} (${d.department_name || "General"})`,
  }));

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Book an Appointment</h1>
        <p className="text-xs text-slate-500 mt-1">
          Choose a doctor, pick a date, and select an available time slot.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Step 1 — Department */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center">1</div>
            <p className="text-sm font-bold text-slate-700">Select a Department</p>
          </div>
          {loadingDepartments ? (
            <div className="flex items-center justify-center py-6"><Loader /></div>
          ) : (
            <Select
              label="Department"
              options={departmentOptions}
              placeholder="Choose a department..."
              required
              error={errors.department?.message}
              {...register("department", { required: "Please select a department." })}
            />
          )}
        </Card>

        {/* Step 2 — Doctor */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center">2</div>
            <p className="text-sm font-bold text-slate-700">Select a Doctor</p>
          </div>
          {!departmentId ? (
            <p className="text-xs text-slate-400 text-center py-4">Select a department to see available doctors.</p>
          ) : loadingDoctors ? (
            <div className="flex items-center justify-center py-6"><Loader /></div>
          ) : doctors.length === 0 ? (
            <div className="text-center py-4 text-sm text-slate-400">
              No doctors available in this department.
            </div>
          ) : (
            <Select
              label="Doctor"
              options={doctorOptions}
              placeholder="Choose a doctor..."
              required
              disabled={!departmentId}
              error={errors.doctor?.message}
              {...register("doctor", { required: "Please select a doctor." })}
            />
          )}

          {selectedDoctor && (
            <div className="mt-4 p-4 bg-teal-50 rounded-xl border border-teal-100">
              <p className="text-xs font-bold text-teal-700">{selectedDoctor.specialization}</p>
              <p className="text-[11px] text-teal-500 mt-0.5">
                {selectedDoctor.department_name} &bull; {selectedDoctor.experience} yrs exp &bull; Consultation: ${selectedDoctor.consultation_fee}
              </p>
            </div>
          )}
        </Card>

        {/* Step 3 — Date */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center">3</div>
            <p className="text-sm font-bold text-slate-700">Select a Date</p>
          </div>
          <Input
            label="Appointment Date"
            type="date"
            min={today}
            required
            error={errors.appointment_date?.message}
            {...register("appointment_date", { required: "Please select a date." })}
          />
        </Card>

        {/* Step 4 — Time Slot */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center">4</div>
            <p className="text-sm font-bold text-slate-700">Select a Time Slot</p>
          </div>

          {loadingSlots && (
            <div className="flex items-center justify-center py-4"><Loader /></div>
          )}

          {!loadingSlots && doctorId && apptDate && slots.length === 0 && (
            <div className="text-center py-4 text-sm text-slate-400">
              <Clock className="h-8 w-8 text-slate-200 mx-auto mb-2" />
              No available slots for this date. Please choose another date.
            </div>
          )}

          {!loadingSlots && slots.length > 0 && (
            <>
              <p className="text-xs text-slate-400 mb-3">
                {slots.length} slot{slots.length !== 1 ? "s" : ""} available on {selectedDate}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => {
                  const current = watch("appointment_time");
                  const active = current === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setValue("appointment_time", slot)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                        active
                          ? "bg-teal-500 text-white border-teal-500 shadow-md scale-105"
                          : "bg-white text-slate-600 border-slate-200 hover:border-teal-400 hover:text-teal-600"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
              <input type="hidden" {...register("appointment_time", { required: "Please select a time slot." })} />
              {errors.appointment_time && (
                <p className="text-xs text-danger-500 mt-2">{errors.appointment_time.message}</p>
              )}
            </>
          )}

          {!doctorId && (
            <p className="text-xs text-slate-400 text-center py-4">Select a doctor and date to see available slots.</p>
          )}
        </Card>

        {/* Step 5 — Reason */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center">5</div>
            <p className="text-sm font-bold text-slate-700">Reason for Visit</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600">Reason (optional)</label>
            <textarea
              rows={3}
              placeholder="Briefly describe your symptoms or reason for the visit..."
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
              {...register("reason")}
            />
          </div>
        </Card>

        <Button type="submit" isLoading={isSaving} icon={CalendarPlus} size="lg" className="w-full">
          Confirm Appointment
        </Button>
      </form>
    </div>
  );
};

export default BookAppointment;
