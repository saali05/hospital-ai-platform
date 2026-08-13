import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import SearchBar from "../../components/SearchBar";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import Button from "../../components/Button";
import { ClipboardList, Pill, ArrowRight } from "lucide-react";

const PAGE_SIZE = 8;

const PendingPrescriptions = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const fetchPending = () => {
    setLoading(true);
    axiosInstance.get("/prescriptions/pending/")
      .then((res) => setPrescriptions(res.data))
      .catch(() => showToast("Failed to load pending prescriptions.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const filtered = prescriptions.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      String(p.id).includes(q) ||
      p.diagnosis?.toLowerCase().includes(q) ||
      String(p.appointment || "").includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Pending Prescriptions</h1>
        <p className="text-xs text-slate-500 mt-1">
          Prescriptions waiting to be dispensed. Select one to dispense medicines.
        </p>
      </div>

      {/* Count banner */}
      {!loading && prescriptions.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3">
          <ClipboardList className="h-5 w-5 text-amber-500 flex-shrink-0" />
          <p className="text-sm font-semibold text-amber-800">
            <span className="font-extrabold">{prescriptions.length}</span> prescription{prescriptions.length !== 1 ? "s" : ""} awaiting dispensation.
          </p>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by ID, diagnosis, appointment..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} found</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-48 skeleton-shimmer rounded-2xl shadow-card" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No pending prescriptions.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginated.map((p) => (
              <div
                key={p.id}
                className="p-4 bg-white border border-slate-100 rounded-2xl shadow-card hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-50 rounded-xl">
                      <ClipboardList className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Prescription #{p.id}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Appt #{p.appointment} &bull; {p.created_at?.split("T")[0]}</p>
                    </div>
                  </div>
                  <Badge variant="warning">PENDING</Badge>
                </div>

                {/* Diagnosis */}
                {p.diagnosis && (
                  <p className="text-xs text-slate-500 mt-3 line-clamp-2 italic">"{p.diagnosis}"</p>
                )}

                {/* Medicine items */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(p.items || []).slice(0, 4).map((item, i) => (
                    <span key={i} className="text-[10px] bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full font-semibold">
                      {item.medicine_name}
                    </span>
                  ))}
                  {(p.items?.length || 0) > 4 && (
                    <span className="text-[10px] text-slate-400">+{p.items.length - 4} more</span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setSelected(p)}
                    className="flex-1 py-2 text-xs font-bold bg-slate-50 text-slate-600 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => navigate("/pharmacist/dispense", { state: { prescription: p } })}
                    className="flex-1 py-2 text-xs font-bold bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1"
                  >
                    <Pill className="h-3.5 w-3.5" /> Dispense
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Prescription Details" size="lg">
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
            </div>

            {selected.items?.length > 0 && (
              <>
                <p className="font-bold text-slate-500 uppercase tracking-wide">Prescribed Medicines</p>
                <div className="flex flex-col gap-2">
                  {selected.items.map((item, i) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-slate-800">{item.medicine_name}</p>
                        <span className="text-slate-500">{item.dosage}</span>
                      </div>
                      <p className="text-slate-500 mt-1">{item.frequency} &bull; {item.duration}</p>
                      {item.instructions && <p className="text-slate-400 italic mt-0.5">{item.instructions}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}

            <button
              onClick={() => { setSelected(null); navigate("/pharmacist/dispense", { state: { prescription: selected } }); }}
              className="w-full py-3 text-sm font-bold bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2"
            >
              <Pill className="h-4 w-4" /> Proceed to Dispense
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PendingPrescriptions;
