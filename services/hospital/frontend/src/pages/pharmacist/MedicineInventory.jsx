import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import SearchBar from "../../components/SearchBar";
import Select from "../../components/Select";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";
import { TableSkeleton } from "../../components/Skeleton";
import Pagination from "../../components/Pagination";
import { Package, Plus, Edit, AlertTriangle } from "lucide-react";

const PAGE_SIZE = 10;
const TYPE_OPTS = [
  { value: "", label: "All Types" },
  { value: "Tablet", label: "Tablet" },
  { value: "Capsule", label: "Capsule" },
  { value: "Syrup", label: "Syrup" },
  { value: "Injection", label: "Injection" },
  { value: "Ointment", label: "Ointment" },
  { value: "Drop", label: "Drop" },
  { value: "Inhaler", label: "Inhaler" },
];

const stockLevel = (qty, reorder) => {
  if (qty === 0) return { label: "Out of Stock", variant: "danger", pct: 0 };
  if (qty <= reorder) return { label: "Low Stock", variant: "warning", pct: Math.min((qty / reorder) * 60, 60) };
  return { label: "In Stock", variant: "success", pct: Math.min((qty / (reorder * 5)) * 100, 100) };
};

const StockBar = ({ qty, reorder }) => {
  const { label, variant, pct } = stockLevel(qty, reorder);
  const barColor = { success: "bg-emerald-400", warning: "bg-amber-400", danger: "bg-red-400" };
  return (
    <div className="flex flex-col gap-1 min-w-[100px]">
      <div className="flex items-center justify-between">
        <Badge variant={variant}>{label}</Badge>
        <span className="text-[10px] text-slate-400 font-semibold ml-1">{qty}</span>
      </div>
      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barColor[variant]}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const MedicineInventory = () => {
  const { showToast } = useToast();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchMedicines = () => {
    setLoading(true);
    axiosInstance.get("/medicines/")
      .then((res) => setMedicines(res.data))
      .catch(() => showToast("Failed to load inventory.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMedicines(); }, []);

  const filtered = medicines.filter((m) => {
    const q = searchQuery.toLowerCase();
    const matchQ = m.name?.toLowerCase().includes(q) || m.medicine_code?.toLowerCase().includes(q) || m.generic_name?.toLowerCase().includes(q);
    const matchType = typeFilter ? m.dosage_form === typeFilter : true;
    return matchQ && matchType;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => { reset({}); setEditTarget(null); setIsFormOpen(true); };
  const openEdit = (med) => { reset(med); setEditTarget(med); setIsFormOpen(true); };

  const onSubmit = async (data) => {
    setIsSaving(true);
    try {
      if (editTarget) {
        await axiosInstance.put(`/medicines/${editTarget.id}/`, data);
        showToast("Medicine updated successfully!", "success");
      } else {
        await axiosInstance.post("/medicines/", data);
        showToast("Medicine added to inventory!", "success");
      }
      fetchMedicines();
      setIsFormOpen(false);
      reset({});
    } catch (err) {
      const detail = err.response?.data;
      showToast(JSON.stringify(detail) || "Operation failed.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    {
      key: "medicine_code",
      title: "Code",
      render: (val) => (
        <span className="font-mono text-[11px] font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-lg">{val}</span>
      ),
    },
    {
      key: "name",
      title: "Medicine",
      render: (val, row) => (
        <div>
          <p className="font-semibold text-slate-800 text-xs">{val}</p>
          <p className="text-[10px] text-slate-400">{row.generic_name}</p>
        </div>
      ),
    },
    { key: "dosage_form", title: "Form" },
    { key: "strength", title: "Strength" },
    {
      key: "stock_quantity",
      title: "Stock",
      render: (val, row) => <StockBar qty={val} reorder={row.reorder_level} />,
    },
    {
      key: "unit_price",
      title: "Price",
      render: (val) => <span className="font-bold text-emerald-700">${val}</span>,
    },
    { key: "expiry_date", title: "Expiry" },
    {
      key: "is_active",
      title: "Status",
      render: (val) => <Badge variant={val ? "success" : "slate"}>{val ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "actions",
      title: "",
      style: { width: "48px" },
      render: (_, row) => (
        <button
          onClick={() => openEdit(row)}
          className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Edit className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medicine Inventory</h1>
          <p className="text-xs text-slate-500 mt-1">Manage all medicines, stock levels, pricing, and expiry dates.</p>
        </div>
        <Button onClick={openCreate} icon={Plus}>Add Medicine</Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by name, code, generic..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <Select
            options={TYPE_OPTS}
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="sm:w-40"
          />
          <span className="text-xs text-slate-500 self-center whitespace-nowrap">{filtered.length} medicines</span>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (
          <>
            <Table columns={columns} data={paginated} />
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editTarget ? "Edit Medicine" : "Add Medicine"}
        size="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Medicine Code" placeholder="e.g. MED-001" required
              error={errors.medicine_code?.message}
              {...register("medicine_code", { required: "Code is required." })} />
            <Input label="Medicine Name" placeholder="e.g. Amoxicillin" required
              error={errors.name?.message}
              {...register("name", { required: "Name is required." })} />
            <Input label="Generic Name" placeholder="e.g. Amoxicillin Trihydrate"
              {...register("generic_name")} />
            <Input label="Manufacturer" placeholder="e.g. Cipla Ltd"
              {...register("manufacturer")} />
            <Select label="Dosage Form" options={TYPE_OPTS.filter((o) => o.value)} required
              error={errors.dosage_form?.message}
              {...register("dosage_form", { required: "Dosage form is required." })} />
            <Input label="Strength" placeholder="e.g. 500mg" required
              error={errors.strength?.message}
              {...register("strength", { required: "Strength is required." })} />
            <Input label="Unit Price ($)" type="number" step="0.01" placeholder="0.00" required
              error={errors.unit_price?.message}
              {...register("unit_price", { required: "Price is required.", min: { value: 0, message: "Must be ≥ 0." } })} />
            <Input label="Stock Quantity" type="number" placeholder="0" required
              error={errors.stock_quantity?.message}
              {...register("stock_quantity", { required: "Quantity is required.", min: { value: 0, message: "Must be ≥ 0." } })} />
            <Input label="Reorder Level" type="number" placeholder="10"
              {...register("reorder_level")} />
            <Input label="Expiry Date" type="date" required
              error={errors.expiry_date?.message}
              {...register("expiry_date", { required: "Expiry date is required." })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setIsFormOpen(false)} isDisabled={isSaving}>Cancel</Button>
            <Button type="submit" isLoading={isSaving}>
              {editTarget ? "Update Medicine" : "Add Medicine"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MedicineInventory;
