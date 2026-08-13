import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import SearchBar from "../../components/SearchBar";
import Avatar from "../../components/Avatar";
import { Eye } from "lucide-react";

const AdminPatients = () => {
  const { showToast } = useToast();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/patients/");
        setPatients(res.data);
      } catch (err) {
        showToast("Failed to fetch patients.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const filteredPatients = patients.filter((p) => {
    const query = searchQuery.toLowerCase();
    return (
      p.username?.toLowerCase().includes(query) ||
      p.phone?.toLowerCase().includes(query) ||
      p.city?.toLowerCase().includes(query) ||
      p.blood_group?.toLowerCase().includes(query)
    );
  });

  const columns = [
    {
      key: "username",
      title: "Username",
      render: (val, row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={val || "P"} size="sm" />
          <span className="font-semibold text-slate-800">{val || "N/A"}</span>
        </div>
      ),
    },
    { key: "gender", title: "Gender" },
    {
      key: "blood_group",
      title: "Blood Group",
      render: (val) => val ? <Badge variant="danger">{val}</Badge> : "N/A",
    },
    { key: "phone", title: "Phone" },
    { key: "city", title: "City" },
    {
      key: "actions",
      title: "",
      style: { width: "60px" },
      render: (_, row) => (
        <button
          onClick={() => { setSelectedPatient(row); setIsDetailOpen(true); }}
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
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Patients</h1>
        <p className="text-xs text-slate-500 mt-1">
          View all registered patients and their demographic details.
        </p>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name, phone, city..."
            onClear={() => setSearchQuery("")}
          />
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {filteredPatients.length} patient{filteredPatients.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : (
          <Table columns={columns} data={filteredPatients} />
        )}
      </Card>

      {/* Patient Detail Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Patient Profile"
        size="md"
      >
        {selectedPatient && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <Avatar name={selectedPatient.username || "P"} size="lg" />
              <div>
                <p className="text-sm font-bold text-slate-800">{selectedPatient.username}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedPatient.gender} &bull; DOB: {selectedPatient.date_of_birth || "N/A"}
                </p>
                <Badge variant="danger" className="mt-1">{selectedPatient.blood_group || "N/A"}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Phone</p>
                <p className="text-slate-750 font-bold mt-1">{selectedPatient.phone || "N/A"}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-slate-400 font-semibold">Address</p>
                <p className="text-slate-750 font-bold mt-1">
                  {selectedPatient.city}, {selectedPatient.state}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 col-span-2">
                <p className="text-slate-400 font-semibold">Full Address</p>
                <p className="text-slate-750 font-bold mt-1">
                  {selectedPatient.address || "N/A"}, {selectedPatient.city}, {selectedPatient.state}, {selectedPatient.country} - {selectedPatient.pincode}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminPatients;
