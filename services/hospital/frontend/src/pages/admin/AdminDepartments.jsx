import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Plus, Edit2, Trash2, Search } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Table from "../../components/Table";
import Modal from "../../components/Modal";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import SearchBar from "../../components/SearchBar";

const AdminDepartments = () => {
  const { showToast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/departments/");
      setDepartments(res.data);
    } catch (err) {
      showToast("Failed to fetch departments.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenAdd = () => {
    setSelectedDept(null);
    reset({ name: "", description: "" });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (dept) => {
    setSelectedDept(dept);
    reset({ name: dept.name, description: dept.description });
    setIsFormOpen(true);
  };

  const handleOpenDelete = (dept) => {
    setSelectedDept(dept);
    setIsDeleteOpen(true);
  };

  const onSave = async (data) => {
    setActionLoading(true);
    try {
      if (selectedDept) {
        // Edit Mode
        const res = await axiosInstance.put(`/departments/${selectedDept.id}/`, data);
        showToast("Department updated successfully!", "success");
      } else {
        // Add Mode
        const res = await axiosInstance.post("/departments/", data);
        showToast("Department created successfully!", "success");
      }
      fetchDepartments();
      setIsFormOpen(false);
    } catch (err) {
      showToast(err.response?.data?.name?.[0] || "Failed to save department.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const onDeleteConfirm = async () => {
    setActionLoading(true);
    try {
      await axiosInstance.delete(`/departments/${selectedDept.id}/`);
      showToast("Department deleted successfully!", "success");
      fetchDepartments();
      setIsDeleteOpen(false);
    } catch (err) {
      showToast("Failed to delete department. Protect rules may apply.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredDepts = departments.filter((d) =>
    d.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = [
    {
      key: "name",
      title: "Department Name",
      render: (val) => <span className="font-semibold text-slate-800">{val}</span>,
    },
    {
      key: "description",
      title: "Description",
    },
    {
      key: "actions",
      title: "Actions",
      style: { width: "120px" },
      render: (_, row) => (
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => handleOpenEdit(row)}
            className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleOpenDelete(row)}
            className="p-1.5 text-slate-400 hover:text-danger-500 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Departments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure clinical and operational divisions inside the hospital.
          </p>
        </div>
        <Button onClick={handleOpenAdd} icon={Plus}>
          Add Department
        </Button>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search departments..."
            onClear={() => setSearchQuery("")}
          />
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <Loader />
          </div>
        ) : (
          <Table columns={columns} data={filteredDepts} />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedDept ? "Edit Department" : "Add Department"}
      >
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
          <Input
            label="Department Name"
            placeholder="e.g. Cardiology, Neurology"
            error={errors.name?.message}
            required
            {...register("name", { required: "Name is required." })}
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-xs font-semibold text-slate-600">Description</label>
            <textarea
              rows={3}
              placeholder="Provide a brief summary of the department..."
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              {...register("description")}
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button variant="secondary" onClick={() => setIsFormOpen(false)} isDisabled={actionLoading}>
              Cancel
            </Button>
            <Button type="submit" isLoading={actionLoading}>
              {selectedDept ? "Save Changes" : "Create Department"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={onDeleteConfirm}
        title="Delete Department"
        message={`Are you sure you want to delete "${selectedDept?.name}"? Other system items linked to this division might be affected.`}
        confirmLabel="Delete"
        isLoading={actionLoading}
      />
    </div>
  );
};

export default AdminDepartments;
