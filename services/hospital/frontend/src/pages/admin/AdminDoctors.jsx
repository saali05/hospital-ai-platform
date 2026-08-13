import React, { useEffect, useState } from "react";
import { Search, Eye } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import SearchBar from "../../components/SearchBar";
import Avatar from "../../components/Avatar";

const AdminDoctors = () => {
  const { showToast } = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/doctors/");
        setDoctors(res.data);
      } catch (err) {
        showToast("Failed to fetch doctors.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((d) => {
    const query = searchQuery.toLowerCase();
    return (
      d.doctor_code?.toLowerCase().includes(query) ||
      d.specialization?.toLowerCase().includes(query) ||
      d.department_name?.toLowerCase().includes(query)
    );
  });

  const columns = [
    {
      key: "doctor_code",
      title: "Doctor Code",
      render: (val) => (
        <span className="font-mono font-bold text-primary-700 text-xs bg-primary-50 px-2 py-1 rounded-lg">
          {val}
        </span>
      ),
    },
    {
      key: "specialization",
      title: "Specialization",
      render: (val) => <span className="font-semibold text-slate-750">{val}</span>,
    },
    {
      key: "department_name",
      title: "Department",
      render: (val) => <Badge variant="info">{val || "N/A"}</Badge>,
    },
    {
      key: "qualification",
      title: "Qualification",
    },
    {
      key: "experience",
      title: "Experience",
      render: (val) => `${val} yr${val !== 1 ? "s" : ""}`,
    },
    {
      key: "actions",
      title: "",
      style: { width: "60px" },
      render: (_, row) => (
        <button
          onClick={() => { setSelectedDoctor(row); setIsDetailOpen(true); }}
          className="p-1.5 text-slate-400 hover:text-primary-500 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Eye className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Doctors</h1>
        <p className="text-xs text-slate-500 mt-1">
          View all registered doctor profiles and their department assignments.
        </p>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by specialization, department..."
            onClear={() => setSearchQuery("")}
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : (
          <Table columns={columns} data={filteredDoctors} />
        )}
      </Card>

      {/* Doctor Detail Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Doctor Profile"
        size="md"
      >
        {selectedDoctor && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <Avatar name={selectedDoctor.doctor_code} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {selectedDoctor.specialization}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedDoctor.department_name || "Department N/A"}
                </p>
                <span className="text-[10px] font-mono font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full mt-1 inline-block">
                  {selectedDoctor.doctor_code}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Qualification</p>
                <p className="text-slate-750 font-bold mt-1">{selectedDoctor.qualification || "N/A"}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Experience</p>
                <p className="text-slate-750 font-bold mt-1">{selectedDoctor.experience} years</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Consultation Fee</p>
                <p className="text-slate-750 font-bold mt-1">${selectedDoctor.consultation_fee || "N/A"}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Status</p>
                <Badge variant={selectedDoctor.is_available ? "success" : "slate"} className="mt-1">
                  {selectedDoctor.is_available ? "Available" : "Unavailable"}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDoctors;
