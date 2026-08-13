import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList, Package, AlertTriangle, Pill,
  History, TrendingDown, CheckCircle, ArrowRight,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Loader from "../../components/Loader";

/* ---------- helpers ---------- */
const stockLevel = (qty, reorder) => {
  if (qty === 0) return { label: "Out of Stock", variant: "danger",   pct: 0 };
  if (qty <= reorder) return { label: "Low Stock",    variant: "warning", pct: Math.min((qty / reorder) * 50, 50) };
  return { label: "In Stock",    variant: "success", pct: Math.min((qty / (reorder * 4)) * 100, 100) };
};

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link
    to={to}
    className="bg-white border border-slate-100 rounded-2xl shadow-card p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-md transition-all duration-200 group"
  >
    <div className={`p-3 rounded-xl ${color} group-hover:scale-110 transition-transform`}>
      <Icon className="h-6 w-6" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider truncate">{label}</p>
      <p className="text-3xl font-extrabold text-slate-800 mt-0.5">{value}</p>
    </div>
    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-primary-400 transition-colors" />
  </Link>
);

const PharmacistDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [dispensed, setDispensed] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [pendRes, medRes, dispRes, lowRes] = await Promise.allSettled([
          axiosInstance.get("/prescriptions/pending/"),
          axiosInstance.get("/medicines/"),
          axiosInstance.get("/dispensed-medicines/"),
          axiosInstance.get("/medicines/low-stock/"),
        ]);
        if (pendRes.status === "fulfilled") setPending(pendRes.value.data);
        if (medRes.status  === "fulfilled") setMedicines(medRes.value.data);
        if (dispRes.status === "fulfilled") setDispensed(dispRes.value.data);
        if (lowRes.status  === "fulfilled") setLowStock(lowRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const outOfStock = medicines.filter((m) => m.stock_quantity === 0).length;
  const todayStr = new Date().toISOString().split("T")[0];
  const todayDispensed = dispensed.filter((d) => d.dispensed_at?.startsWith(todayStr)).length;

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="h-28 skeleton-shimmer rounded-2xl shadow-card" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-64 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
        <div className="h-48 skeleton-shimmer rounded-2xl shadow-card" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="absolute -top-6 -right-6 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute -bottom-10 -right-4 w-56 h-56 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <p className="text-sm font-semibold text-emerald-100">Pharmacy Panel</p>
          <h1 className="text-2xl font-extrabold mt-1">{user?.username}</h1>
          <p className="text-emerald-100 text-sm mt-2">
            <span className="text-white font-bold">{pending.length}</span> prescription{pending.length !== 1 ? "s" : ""} awaiting dispensation today.
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList}  label="Pending Prescriptions" value={pending.length}    color="bg-amber-50 text-amber-500"   to="/pharmacist/pending" />
        <StatCard icon={Package}        label="Total Medicines"        value={medicines.length}  color="bg-blue-50 text-blue-500"     to="/pharmacist/inventory" />
        <StatCard icon={AlertTriangle}  label="Low / Out of Stock"     value={lowStock.length}   color="bg-red-50 text-red-500"       to="/pharmacist/low-stock" />
        <StatCard icon={CheckCircle}    label="Dispensed Today"        value={todayDispensed}    color="bg-emerald-50 text-emerald-500" to="/pharmacist/history" />
      </div>

      {/* Two-column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Pending Prescriptions Preview */}
        <Card
          title="Pending Prescriptions"
          action={
            <Link to="/pharmacist/pending" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2.5 mt-2">
            {pending.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No pending prescriptions.</p>
            ) : pending.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-800">Prescription #{p.id}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {p.items?.length || 0} medicine{p.items?.length !== 1 ? "s" : ""} &bull; {p.created_at?.split("T")[0]}
                  </p>
                </div>
                <Badge variant="warning">PENDING</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Low Stock Alert Preview */}
        <Card
          title="Low Stock Alert"
          action={
            <Link to="/pharmacist/low-stock" className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center gap-1">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          <div className="flex flex-col gap-2.5 mt-2">
            {lowStock.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">All medicines are adequately stocked.</p>
            ) : lowStock.slice(0, 5).map((m) => {
              const { label, variant, pct } = stockLevel(m.stock_quantity, m.reorder_level);
              return (
                <div key={m.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{m.name}</p>
                      <p className="text-[11px] text-slate-400">{m.medicine_code} &bull; {m.strength}</p>
                    </div>
                    <Badge variant={variant}>{m.stock_quantity} left</Badge>
                  </div>
                  {/* Stock progress bar */}
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${variant === "danger" ? "bg-red-400" : "bg-amber-400"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent Dispensed */}
      <Card
        title="Recent Dispensations"
        action={
          <Link to="/pharmacist/history" className="text-xs font-semibold text-primary-500 hover:text-primary-700 flex items-center gap-1">
            Full History <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {dispensed.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No dispensation records yet.</p>
        ) : (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  {["Prescription", "Medicine", "Qty", "Dispensed At", "Status"].map((h) => (
                    <th key={h} className="text-left text-slate-400 font-bold uppercase tracking-wide py-3 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {dispensed.slice(0, 6).map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-lg">#{d.prescription}</span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">{d.medicine_name || `#${d.medicine}`}</td>
                    <td className="py-3 px-3 text-slate-600">{d.quantity}</td>
                    <td className="py-3 px-3 text-slate-500">{d.dispensed_at?.split("T")[0]}</td>
                    <td className="py-3 px-3"><Badge variant="success">Dispensed</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default PharmacistDashboard;
