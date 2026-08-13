import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import Modal from "../../components/Modal";
import Pagination from "../../components/Pagination";
import Avatar from "../../components/Avatar";
import { Eye } from "lucide-react";

const PAGE_SIZE = 10;

const DoctorPatients = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/patients/");
        setPatients(res.data);
      } catch {
        showToast("Failed to load patients.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = patients.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.username?.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q) ||
      p.blood_group?.toLowerCase().includes(q) ||
      p.city?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns = [
    {
      key: "username",
      title: "Patient",
      render: (val, row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={val || "P"} size="sm" />
          <div>
            <p className="font-semibold text-slate-800 text-xs">{val || "N/A"}</p>
            <p className="text-[10px] text-slate-400">{row.patient_id}</p>
          </div>
        </div>
      ),
    },
    { key: "gender", title: "Gender" },
    { key: "date_of_birth", title: "DOB" },
    {
      key: "blood_group",
      title: "Blood",
      render: (val) => val ? <Badge variant="danger">{val}</Badge> : "N/A",
    },
    { key: "phone", title: "Phone" },
    {
      key: "actions",
      title: "",
      style: { width: "56px" },
      render: (_, row) => (
        <button
          onClick={() => navigate(`/doctor/patients/${row.id}`)}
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
        <h1 className="text-2xl font-bold text-slate-800">My Patients</h1>
        <p className="text-xs text-slate-500 mt-1">Browse patients who have consulted with you.</p>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={(v) => { setSearchQuery(v); setPage(1); }}
            placeholder="Search by name, phone, blood group, city..."
            onClear={() => { setSearchQuery(""); setPage(1); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">{filtered.length} found</span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center"><Loader size="lg" /></div>
        ) : (
          <>
            <Table columns={columns} data={paginated} />
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </Card>


    </div>
  );
};

export default DoctorPatients;
