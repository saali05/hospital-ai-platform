import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Loader from "../../components/Loader";
import { TableSkeleton } from "../../components/Skeleton";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import { History, Eye } from "lucide-react";

const PAGE_SIZE = 10;

const DispensedHistory = () => {
  const { showToast } = useToast();
  const [dispensed, setDispensed] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [dispRes, medRes] = await Promise.allSettled([
          axiosInstance.get("/dispensed-medicines/"),
          axiosInstance.get("/medicines/"),
        ]);
        if (dispRes.status === "fulfilled") setDispensed(dispRes.value.data);
        if (medRes.status === "fulfilled") setMedicines(medRes.value.data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Build unique date options from records
  const uniqueDates = [...new Set(dispensed.map((d) => d.dispensed_at?.split("T")[0]).filter(Boolean))].sort().reverse();
  const dateOpts = [{ value: "", label: "All Dates" }, ...uniqueDates.map((d) => ({ value: d, label: d }))];

  const getMedicineName = (id) => medicines.find((m) => m.id === id)?.name || `#${id}`;

  const filtered = dispensed.filter((d) => {
    const q = searchQuery.toLowerCase();
    const matchQ =
      String(d.prescription || "").includes(q) ||
      getMedicineName(d.medicine).toLowerCase().includes(q);
    const matchDate = dateFilter ? d.dispensed_at?.startsWith(dateFilter) : true;
    return matchQ && matchDate;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Summary stats
  const todayStr = new Date().toISOString().split("T")[0];
  const todayCount = dispensed.filter((d) => d.dispensed_at?.startsWith(todayStr)).length;
  const totalQty = dispensed.reduce((sum, d) => sum + (d.quantity || 0), 0);

  const columns = [
    {
      key: "prescription",
      title: "Prescription",
      render: (val) => (
        <span className="font-mono text-[11px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-lg">#{val}</span>
      ),
    },
    {
      key: "medicine",
      title: "Medicine",
      render: (val) => <span className="font-semibold text-slate-800">{getMedicineName(val)}</span>,
    },
    {
      key: "quantity",
      title: "Qty",
      render: (val) => (
        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs">{val}</span>
      ),
    },
    {
      key: "dispensed_at",
      title: "Date",
      render: (val) => val?.split("T")[0] || "—",
    },
    {
      key: "dispensed_at",
      title: "Time",
      render: (val) => val?.split("T")[1]?.slice(0, 5) || "—",
    },
    {
      key: "status",
      title: "Status",
      render: () => <Badge variant="success">Dispensed</Badge>,
    },
    {
      key: "actions",
      title: "",
      style: { width: "48px" },
      render: (_, row) => (
        <button
          onClick={() => setSelected(row)}
          className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dispensed History</h1>
        <p className="text-xs text-slate-500 mt-1">Complete record of all medicine dispensations.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Records",   value: dispensed.length, color: "text-blue-600",    bg: "bg-blue-50" },
          { label: "Dispensed Today", value: todayCount,       color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Total Units Out", value: totalQty,         color: "text-purple-600",  bg: "bg-purple-50" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-2xl p-4 text-center border border-white shadow-card`}>
            <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by prescription # or medicine..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select
            options={dateOpts}
            value={dateFilter}
            onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
            className="sm:w-44"
          />
          <span className="text-xs text-slate-500 self-center whitespace-nowrap">{filtered.length} records</span>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <History className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">No dispensation records found.</p>
          </div>
        ) : (
          <>
            <Table columns={columns} data={paginated} />
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      {/* Detail Modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Dispensation Record" size="md">
        {selected && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Prescription", `#${selected.prescription}`],
                ["Medicine", getMedicineName(selected.medicine)],
                ["Quantity", selected.quantity],
                ["Dispensed On", selected.dispensed_at?.split("T")[0]],
                ["Time", selected.dispensed_at?.split("T")[1]?.slice(0, 5)],
                ["Pharmacist", selected.pharmacist_name || `#${selected.pharmacist}`],
              ].map(([label, val]) => (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">{val || "—"}</p>
                </div>
              ))}
            </div>
            {selected.remarks && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Remarks</p>
                <p className="text-slate-700 mt-1">{selected.remarks}</p>
              </div>
            )}
            <Badge variant="success" className="self-center px-6 py-2 text-sm">✓ Successfully Dispensed</Badge>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DispensedHistory;
