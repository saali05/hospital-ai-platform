import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import { useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import SearchBar from "../../components/SearchBar";
import Loader from "../../components/Loader";
import Button from "../../components/Button";
import { AlertTriangle, Pill, TrendingDown } from "lucide-react";

const stockLevel = (qty, reorder) => {
  if (qty === 0) return { label: "Out of Stock", variant: "danger", pct: 0, bg: "bg-red-50 border-red-100", bar: "bg-red-400" };
  if (qty <= reorder) return { label: "Low Stock", variant: "warning", pct: Math.min((qty / reorder) * 60, 60), bg: "bg-amber-50 border-amber-100", bar: "bg-amber-400" };
  return { label: "In Stock", variant: "success", pct: Math.min((qty / (reorder * 5)) * 100, 100), bg: "bg-emerald-50 border-emerald-100", bar: "bg-emerald-400" };
};

const LowStockMedicines = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    axiosInstance.get("/medicines/low-stock/")
      .then((res) => setMedicines(res.data))
      .catch(() => showToast("Failed to load low-stock data.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = medicines.filter((m) => {
    const q = searchQuery.toLowerCase();
    return m.name?.toLowerCase().includes(q) || m.medicine_code?.toLowerCase().includes(q);
  });

  const outOfStock = filtered.filter((m) => m.stock_quantity === 0);
  const lowOnly    = filtered.filter((m) => m.stock_quantity > 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Low Stock Alert</h1>
        <p className="text-xs text-slate-500 mt-1">
          Medicines that have reached or fallen below their reorder threshold.
        </p>
      </div>

      {!loading && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 text-center shadow-card">
            <p className="text-3xl font-extrabold text-red-600">{outOfStock.length}</p>
            <p className="text-xs font-semibold text-red-500 mt-1">Out of Stock</p>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-center shadow-card">
            <p className="text-3xl font-extrabold text-amber-600">{lowOnly.length}</p>
            <p className="text-xs font-semibold text-amber-500 mt-1">Low Stock</p>
          </div>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search medicine name or code..."
            onClear={() => setSearchQuery("")}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} medicines</span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <TrendingDown className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-semibold text-emerald-500">All medicines are adequately stocked! ✓</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((m) => {
              const { label, variant, pct, bg, bar } = stockLevel(m.stock_quantity, m.reorder_level);
              const isExpired = m.expiry_date < new Date().toISOString().split("T")[0];
              return (
                <div key={m.id} className={`p-4 rounded-2xl border ${bg} hover:-translate-y-0.5 transition-all`}>
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${variant === "danger" ? "bg-red-100" : "bg-amber-100"}`}>
                        <AlertTriangle className={`h-5 w-5 ${variant === "danger" ? "text-red-500" : "text-amber-500"}`} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{m.name}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{m.medicine_code} &bull; {m.strength}</p>
                      </div>
                    </div>
                    <Badge variant={variant}>{label}</Badge>
                  </div>

                  {/* Stock bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500 font-semibold">Stock Level</span>
                      <span className={`font-extrabold ${variant === "danger" ? "text-red-600" : "text-amber-600"}`}>
                        {m.stock_quantity} / {m.reorder_level} (reorder)
                      </span>
                    </div>
                    <div className="h-2 bg-white/70 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className={`h-full rounded-full transition-all ${bar}`}
                        style={{ width: `${pct || 2}%` }}
                      />
                    </div>
                  </div>

                  {/* Info row */}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span>Dosage: <strong>{m.dosage_form}</strong></span>
                    <span>Expiry: <strong className={isExpired ? "text-red-600" : ""}>{m.expiry_date}</strong></span>
                    <span>Price: <strong>${m.unit_price}</strong></span>
                  </div>

                  {isExpired && (
                    <div className="mt-2 text-[10px] font-bold text-red-600 bg-red-100 px-2 py-1 rounded-lg inline-block">
                      ⚠ EXPIRED
                    </div>
                  )}

                  <div className="mt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => navigate("/pharmacist/inventory")}
                    >
                      Update Stock →
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

export default LowStockMedicines;
