import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Avatar from "../../components/Avatar";
import Badge from "../../components/Badge";
import Loader from "../../components/Loader";
import {
  ArrowLeft,
  UserCircle,
  FileHeart,
  ClipboardList,
  FlaskConical,
  Calendar,
  Play,
  CheckCircle,
  FileText,
  Activity,
  Heart,
  Thermometer,
  Scale,
  Ruler,
  AlertTriangle,
  Pill,
} from "lucide-react";
import { appointmentService, consultationService, medicalRecordService, prescriptionService } from "../../api";

import DoctorMedicalRecords from "./DoctorMedicalRecords";
import DoctorPrescriptions from "./DoctorPrescriptions";
import DoctorLabRequests from "./DoctorLabRequests";
import DoctorAppointments from "./DoctorAppointments";
import DoctorConsultationNotes from "./DoctorConsultationNotes";

const calculateAge = (dob) => {
  if (!dob) return "N/A";
  const birthDate = new Date(dob);
  const diff_ms = Date.now() - birthDate.getTime();
  const age_dt = new Date(diff_ms);
  return Math.abs(age_dt.getUTCFullYear() - 1970);
};

const calculateBMI = (heightCm, weightKg) => {
  if (!heightCm || !weightKg) return "N/A";
  const hMeter = parseFloat(heightCm) / 100;
  if (hMeter <= 0) return "N/A";
  const bmi = parseFloat(weightKg) / (hMeter * hMeter);
  return bmi.toFixed(1);
};

const DoctorPatientProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [todayAppt, setTodayAppt] = useState(null);
  const [latestRecord, setLatestRecord] = useState(null);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);
  const [allAppts, setAllAppts] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/patients/${id}/`);
      setPatient(res.data);

      try {
        const actRes = await consultationService.getActive(id);
        setActiveConsultation(actRes);
      } catch {
        setActiveConsultation(null);
      }

      try {
        const apptsRes = await appointmentService.getAll({ patient: id });
        const list = Array.isArray(apptsRes) ? apptsRes : apptsRes.results || [];
        setAllAppts(list);
        const todayStr = new Date().toISOString().split("T")[0];
        const todayA = list.find(
          (a) => a.appointment_date === todayStr && ["BOOKED", "CONFIRMED"].includes(a.status)
        );
        setTodayAppt(todayA);
      } catch {}

      try {
        const medRes = await medicalRecordService.getPatientHistory(id);
        const records = Array.isArray(medRes) ? medRes : medRes.results || [];
        if (records.length > 0) {
          setLatestRecord(records[0]);
        }
      } catch {}

      try {
        const presRes = await prescriptionService.getAll();
        const prescriptions = Array.isArray(presRes) ? presRes : presRes.results || [];
        const patPres = prescriptions.filter(
          (p) => String(p.patient || p.appointment_details?.patient) === String(id)
        );
        setRecentPrescriptions(patPres);
      } catch {}
    } catch (err) {
      showToast("Failed to load patient profile.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchData();
  }, [id]);

  const handleStartConsultation = async () => {
    if (!todayAppt) return;
    try {
      setActionLoading(true);
      await consultationService.create({
        appointment: todayAppt.id,
        doctor: todayAppt.doctor,
        patient: todayAppt.patient,
      });
      showToast("Consultation started successfully.", "success");
      fetchData();
    } catch {
      showToast("Failed to start consultation.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteConsultation = async () => {
    if (!activeConsultation) return;
    try {
      setActionLoading(true);
      await consultationService.complete(activeConsultation.id);
      showToast("Consultation completed successfully.", "success");
      fetchData();
    } catch {
      showToast("Failed to complete consultation.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-slate-500">Patient not found or you don't have permission.</p>
        <button onClick={() => navigate("/doctor/patients")} className="text-primary-500 hover:underline">
          Back to Patients
        </button>
      </div>
    );
  }

  const tabs = [
    { name: "Overview", icon: UserCircle },
    { name: "Consultation Notes", icon: FileText },
    { name: "Medical Records", icon: FileHeart },
    { name: "Prescriptions", icon: ClipboardList },
    { name: "Lab Reports", icon: FlaskConical },
    { name: "Appointments", icon: Calendar },
  ];

  const completedAppts = allAppts.filter((a) => a.status === "COMPLETED");
  const lastVisit = completedAppts.length > 0 ? completedAppts[0].appointment_date : "No prior completed visits";
  const currentApptText = activeConsultation
    ? `In Consultation (#${activeConsultation.appointment})`
    : todayAppt
    ? `Scheduled Today (${todayAppt.appointment_time})`
    : "No active appointment today";

  const bmiValue = latestRecord ? calculateBMI(latestRecord.height, latestRecord.weight) : "N/A";

  return (
    <div className="flex flex-col gap-6">
      {/* Header and Back Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/doctor/patients")}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Patient Clinical Workspace</h1>
          <p className="text-xs text-slate-500 mt-1">Manage consultation, medical history, and orders.</p>
        </div>
      </div>

      {/* Patient Header Card */}
      <Card className="bg-white">
        <div className="flex flex-col md:flex-row gap-6 p-2">
          <div className="flex-shrink-0">
            <Avatar name={patient.user_name || patient.username || "P"} size="xl" className="h-24 w-24 text-3xl" />
          </div>
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{patient.user_name || patient.username}</h2>
                <p className="text-sm text-slate-500 mt-1">Patient ID: <span className="font-semibold text-slate-700">{patient.patient_id}</span></p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="danger">Blood: {patient.blood_group || "N/A"}</Badge>
                  <Badge variant="slate">{patient.gender}</Badge>
                  <Badge variant="info">Age: {calculateAge(patient.date_of_birth)}</Badge>
                  {activeConsultation && <Badge variant="warning">In Consultation</Badge>}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {activeConsultation ? (
                  <button
                    onClick={handleCompleteConsultation}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" /> Complete Consultation
                  </button>
                ) : todayAppt ? (
                  <button
                    onClick={handleStartConsultation}
                    disabled={actionLoading}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm disabled:opacity-50"
                  >
                    <Play className="h-4 w-4" /> Start Consultation
                  </button>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-400">Contact Phone</p>
                <p className="text-xs font-bold text-slate-800 mt-1">{patient.phone || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Email Address</p>
                <p className="text-xs font-bold text-slate-800 mt-1 truncate" title={patient.user_email || patient.email}>
                  {patient.user_email || patient.email || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Last Visit</p>
                <p className="text-xs font-bold text-slate-800 mt-1">{lastVisit}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Current Appointment</p>
                <p className="text-xs font-bold text-primary-600 mt-1">{currentApptText}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.name;
          return (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                isActive
                  ? "border-primary-500 text-primary-600 bg-primary-50/50"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-2">
        {activeTab === "Overview" && (
          <div className="flex flex-col gap-6">
            {/* Reason & Symptoms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Card title="Reason for Visit & Chief Complaints">
                <div className="mt-2 flex flex-col gap-3">
                  <div>
                    <span className="text-xs font-semibold text-slate-400">Reason for Visit</span>
                    <p className="text-sm font-semibold text-slate-800 mt-0.5">
                      {todayAppt?.reason || activeConsultation?.appointment_details?.reason || latestRecord?.diagnosis || "Regular Consultation"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400">Current Symptoms</span>
                    <p className="text-sm text-slate-700 mt-0.5 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {latestRecord?.symptoms || "No recent symptoms recorded."}
                    </p>
                  </div>
                </div>
              </Card>

              <Card title="Allergies & Current Medications">
                <div className="mt-2 flex flex-col gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-rose-500 text-xs font-bold mb-1">
                      <AlertTriangle className="h-4 w-4" /> Known Allergies
                    </div>
                    <p className="text-sm text-slate-800 font-semibold bg-rose-50 p-3 rounded-xl border border-rose-100">
                      {patient.allergies || "No known allergies."}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-primary-600 text-xs font-bold mb-1">
                      <Pill className="h-4 w-4" /> Active Prescriptions / Medications
                    </div>
                    {recentPrescriptions.length === 0 ? (
                      <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl">No active prescriptions on file.</p>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {recentPrescriptions.slice(0, 3).map((p) => (
                          <div key={p.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                            <span className="font-bold text-slate-800">Rx #{p.id}</span> — {p.diagnosis || "General Treatment"}
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {p.items?.map((i) => i.medicine_name || i.medicine).join(", ") || "Medication items"}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* Vitals Summary */}
            <Card title="Patient Vital Signs">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-2">
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-blue-600 text-xs font-semibold">
                    <Activity className="h-4 w-4" /> Blood Pressure
                  </div>
                  <p className="text-lg font-extrabold text-slate-800 mt-1">{latestRecord?.blood_pressure || "N/A"}</p>
                  <span className="text-[10px] text-slate-400">mmHg</span>
                </div>

                <div className="p-3 bg-rose-50/70 border border-rose-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-rose-600 text-xs font-semibold">
                    <Heart className="h-4 w-4" /> Pulse Rate
                  </div>
                  <p className="text-lg font-extrabold text-slate-800 mt-1">
                    {latestRecord?.pulse_rate ? `${latestRecord.pulse_rate} bpm` : "N/A"}
                  </p>
                  <span className="text-[10px] text-slate-400">Normal 60-100</span>
                </div>

                <div className="p-3 bg-amber-50/70 border border-amber-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-amber-600 text-xs font-semibold">
                    <Thermometer className="h-4 w-4" /> Temperature
                  </div>
                  <p className="text-lg font-extrabold text-slate-800 mt-1">
                    {latestRecord?.temperature ? `${latestRecord.temperature} °C` : "N/A"}
                  </p>
                  <span className="text-[10px] text-slate-400">Normal 36.5-37.5</span>
                </div>

                <div className="p-3 bg-purple-50/70 border border-purple-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-purple-600 text-xs font-semibold">
                    <Ruler className="h-4 w-4" /> Height
                  </div>
                  <p className="text-lg font-extrabold text-slate-800 mt-1">
                    {latestRecord?.height ? `${latestRecord.height} cm` : "N/A"}
                  </p>
                  <span className="text-[10px] text-slate-400">Centimeters</span>
                </div>

                <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                    <Scale className="h-4 w-4" /> Weight
                  </div>
                  <p className="text-lg font-extrabold text-slate-800 mt-1">
                    {latestRecord?.weight ? `${latestRecord.weight} kg` : "N/A"}
                  </p>
                  <span className="text-[10px] text-slate-400">Kilograms</span>
                </div>

                <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-indigo-600 text-xs font-semibold">
                    <Activity className="h-4 w-4" /> Body Mass Index
                  </div>
                  <p className="text-lg font-extrabold text-slate-800 mt-1">{bmiValue}</p>
                  <span className="text-[10px] text-slate-400">kg/m²</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "Consultation Notes" && (
          <DoctorConsultationNotes consultation={activeConsultation} patientId={patient.id} onUpdate={fetchData} />
        )}
        {activeTab === "Medical Records" && <DoctorMedicalRecords patientId={patient.id} />}
        {activeTab === "Prescriptions" && <DoctorPrescriptions patientId={patient.id} />}
        {activeTab === "Lab Reports" && <DoctorLabRequests patientId={patient.id} />}
        {activeTab === "Appointments" && <DoctorAppointments patientId={patient.id} />}
      </div>
    </div>
  );
};

export default DoctorPatientProfile;
