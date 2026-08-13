import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import SearchBar from "../../components/SearchBar";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import { ClipboardList, Pill } from "lucide-react";

const PAGE_SIZE = 8;

const PatientPrescriptions = () => {
  const { showToast } = useToast();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axiosInstance.get("/prescriptions/")
      .then((res) => setPrescriptions(res.data))
      .catch(() => showToast("Failed to load prescriptions.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = prescriptions.filter((p) => {
    const q = searchQuery.toLowerCase();
    return p.diagnosis?.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* Print/download single prescription as print dialog */
  const handlePrint = (prescription) => {
    const medicinesList = prescription.medicines ? prescription.medicines.split('\n').filter(m => m.trim()) : [];
    const content = `
      <html>
        <head>
          <title>Prescription #${prescription.id}</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; }
            h2 { color: #0f766e; border-bottom: 2px solid #0f766e; padding-bottom: 8px; }
            .label { font-size: 11px; color: #666; font-weight: 600; text-transform: uppercase; }
            .value { font-size: 14px; font-weight: 700; margin-bottom: 12px; }
            .item { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px; margin: 8px 0; }
          </style>
        </head>
        <body>
          <h2>Prescription #${prescription.id}</h2>
          <div class="label">Date</div>
          <div class="value">${prescription.created_at?.split("T")[0] || "—"}</div>
          <div class="label">Doctor</div>
          <div class="value">${prescription.doctor_name || "—"}</div>
          <div class="label">Diagnosis</div>
          <div class="value">${prescription.diagnosis || "—"}</div>
          <div class="label">Status</div>
          <div class="value">${prescription.status || "—"}</div>
          ${prescription.status === 'DISPENSED' ? `
            <div class="label">Dispensed By</div>
            <div class="value">${prescription.dispensed_by_name || "—"} on ${prescription.dispensed_at?.split("T")[0] || "—"}</div>
          ` : ''}
          <h3>Medicines</h3>
          ${medicinesList.length > 0 ? medicinesList.map((item) => `
            <div class="item">
              <strong>${item}</strong>
            </div>
          `).join("") : '<p>No medicines listed</p>'}
          ${prescription.notes ? `<div class="label">Notes</div><div class="value">${prescription.notes}</div>` : ""}
          ${prescription.dispensing_notes ? `<div class="label">Dispensing Notes</div><div class="value">${prescription.dispensing_notes}</div>` : ""}
        </body>
      </html>
    `;
    const w = window.open("", "_blank");
    w.document.write(content);
    w.document.close();
    w.print();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Prescriptions</h1>
        <p className="text-xs text-slate-500 mt-1">View your prescriptions and download them for reference.</p>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by diagnosis..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} found</span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No prescriptions found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginated.map((p) => {
              const meds = p.medicines ? p.medicines.split('\n').filter(m => m.trim()) : [];
              return (
              <div
                key={p.id}
                className="p-4 bg-white border border-slate-100 rounded-2xl shadow-card hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-50 rounded-xl">
                      <ClipboardList className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">#{p.id}</p>
                      <span className="text-[10px] text-slate-400">{p.created_at?.split("T")[0]}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${p.status === 'DISPENSED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {p.status}
                  </span>
                </div>
                
                <p className="text-sm font-bold text-slate-800 mt-3 truncate">{p.diagnosis || "No diagnosis"}</p>
                <p className="text-xs text-slate-500 mt-1">Dr. {p.doctor_name || "Unknown"}</p>
                
                <p className="text-xs text-slate-400 mt-2">
                  {meds.length} medicine{meds.length !== 1 ? "s" : ""}
                </p>
                {/* Medicine tags */}
                <div className="flex flex-wrap gap-1.5 mt-2 mb-3">
                  {meds.slice(0, 3).map((item, i) => (
                    <span key={i} className="text-[10px] bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full font-medium truncate max-w-[120px]">
                      {item}
                    </span>
                  ))}
                  {meds.length > 3 && (
                    <span className="text-[10px] text-slate-400">+{meds.length - 3} more</span>
                  )}
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                  <button
                    onClick={() => setSelected({ ...p, meds })}
                    className="flex-1 py-2 text-xs font-bold bg-slate-50 text-slate-600 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handlePrint(p)}
                    className="flex-1 py-2 text-xs font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
                  >
                    🖨 Print / Download
                  </button>
                </div>
              </div>
            )})}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Prescription #${selected?.id}`} size="lg">
        {selected && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-amber-600 font-semibold">Diagnosis</p>
                <p className="text-slate-800 font-bold mt-1">{selected.diagnosis || "—"}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Date Issued</p>
                <p className="text-slate-800 font-bold mt-1">{selected.created_at?.split("T")[0]}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Doctor</p>
                <p className="text-slate-800 font-bold mt-1">Dr. {selected.doctor_name || "Unknown"}</p>
              </div>
              <div className={`p-3 rounded-xl border ${selected.status === 'DISPENSED' ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
                <p className={`${selected.status === 'DISPENSED' ? 'text-emerald-600' : 'text-amber-600'} font-semibold`}>Status</p>
                <p className="text-slate-800 font-bold mt-1">{selected.status}</p>
              </div>
            </div>

            {selected.status === 'DISPENSED' && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-emerald-700 font-semibold mb-1">Dispensed Information</p>
                <div className="flex justify-between text-emerald-800">
                  <span>By: {selected.dispensed_by_name || "Unknown"}</span>
                  <span>On: {selected.dispensed_at?.split("T")[0] || "Unknown"}</span>
                </div>
                {selected.dispensing_notes && (
                  <p className="text-emerald-600 mt-2 italic">Notes: {selected.dispensing_notes}</p>
                )}
              </div>
            )}

            {selected.meds?.length > 0 && (
              <>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Prescribed Medicines</p>
                <div className="flex flex-col gap-2">
                  {selected.meds.map((item, i) => (
                    <div key={i} className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                      <div className="flex items-center gap-2">
                        <Pill className="h-4 w-4 text-amber-500" />
                        <span className="font-bold text-amber-800">{item}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {selected.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Doctor Notes</p>
                <p className="text-slate-700 mt-1">{selected.notes}</p>
              </div>
            )}

            <button
              onClick={() => handlePrint(selected)}
              className="w-full py-2.5 text-sm font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
            >
              🖨 Print / Download Prescription
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PatientPrescriptions;
