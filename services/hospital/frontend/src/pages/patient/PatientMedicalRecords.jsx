import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import SearchBar from "../../components/SearchBar";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import { FileHeart, Thermometer, Heart, Activity, Wind, Droplets } from "lucide-react";

const PAGE_SIZE = 8;

const VitalChip = ({ icon: Icon, label, value, color }) =>
  value ? (
    <div className={`flex items-center gap-2 p-3 rounded-xl border text-xs ${color}`}>
      <Icon className="h-4 w-4 flex-shrink-0" />
      <div>
        <p className="font-semibold opacity-70">{label}</p>
        <p className="font-extrabold">{value}</p>
      </div>
    </div>
  ) : null;

const PatientMedicalRecords = () => {
  const { showToast } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axiosInstance.get("/medical-records/")
      .then((res) => setRecords(res.data))
      .catch(() => showToast("Failed to load records.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = records.filter((r) => {
    const q = searchQuery.toLowerCase();
    return (
      r.diagnosis?.toLowerCase().includes(q) ||
      r.symptoms?.toLowerCase().includes(q) ||
      r.treatment?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Medical Records</h1>
        <p className="text-xs text-slate-500 mt-1">Your complete clinical history including vitals and diagnoses.</p>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search diagnosis, symptoms, treatment..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <FileHeart className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No medical records found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginated.map((r) => (
              <div
                key={r.id}
                onClick={() => setSelected(r)}
                className="p-4 bg-white border border-slate-100 rounded-2xl shadow-card hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-violet-50 rounded-xl">
                    <FileHeart className="h-5 w-5 text-violet-500" />
                  </div>
                  <span className="text-[10px] text-slate-400">{r.created_at?.split("T")[0]}</span>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-bold text-slate-800 truncate">{r.diagnosis || "No diagnosis"}</p>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.symptoms || "—"}</p>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {r.blood_pressure && (
                    <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-semibold">
                      BP: {r.blood_pressure}
                    </span>
                  )}
                  {r.temperature && (
                    <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full font-semibold">
                      Temp: {r.temperature}°C
                    </span>
                  )}
                  {r.oxygen_saturation && (
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-semibold">
                      SpO₂: {r.oxygen_saturation}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Record Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Medical Record Details" size="lg">
        {selected && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {selected.diagnosis && (
                <div className="p-3 bg-violet-50 rounded-xl border border-violet-100 col-span-full">
                  <p className="text-violet-600 font-semibold">Diagnosis</p>
                  <p className="text-slate-800 font-bold mt-1">{selected.diagnosis}</p>
                </div>
              )}
              {selected.symptoms && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-amber-600 font-semibold">Symptoms</p>
                  <p className="text-slate-700 mt-1">{selected.symptoms}</p>
                </div>
              )}
              {selected.treatment && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <p className="text-emerald-600 font-semibold">Treatment</p>
                  <p className="text-slate-700 mt-1">{selected.treatment}</p>
                </div>
              )}
            </div>

            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Vital Signs</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <VitalChip icon={Heart}        label="Blood Pressure"    value={selected.blood_pressure}    color="bg-red-50 border-red-100 text-red-700" />
              <VitalChip icon={Thermometer}  label="Temperature (°C)"  value={selected.temperature}       color="bg-amber-50 border-amber-100 text-amber-700" />
              <VitalChip icon={Activity}     label="Pulse Rate (bpm)"  value={selected.pulse_rate}        color="bg-pink-50 border-pink-100 text-pink-700" />
              <VitalChip icon={Wind}         label="Respiratory Rate"  value={selected.respiratory_rate}  color="bg-sky-50 border-sky-100 text-sky-700" />
              <VitalChip icon={Droplets}     label="SpO₂ (%)"          value={selected.oxygen_saturation} color="bg-blue-50 border-blue-100 text-blue-700" />
              <VitalChip icon={Activity}     label="Height / Weight"
                value={selected.height && selected.weight ? `${selected.height} cm / ${selected.weight} kg` : null}
                color="bg-slate-50 border-slate-100 text-slate-700" />
            </div>

            {selected.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <p className="text-slate-400 font-semibold">Clinical Notes</p>
                <p className="text-slate-700 mt-1 leading-relaxed">{selected.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientMedicalRecords;
