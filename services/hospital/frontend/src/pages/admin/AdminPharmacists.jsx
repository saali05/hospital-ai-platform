import React, { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import SearchBar from "../../components/SearchBar";
import Avatar from "../../components/Avatar";
import EmptyState from "../../components/EmptyState";
import { ShieldCheck } from "lucide-react";

const AdminPharmacists = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        // Fetch users filtered by PHARMACIST role via accounts endpoint
        const res = await axiosInstance.get("/accounts/users/?role=PHARMACIST");
        setUsers(res.data);
      } catch (err) {
        // Backend may not expose this endpoint; show informational state
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase();
    return u.username?.toLowerCase().includes(query) || u.email?.toLowerCase().includes(query);
  });

  const columns = [
    {
      key: "username",
      title: "Username",
      render: (val) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={val} size="sm" />
          <span className="font-semibold text-slate-800">{val}</span>
        </div>
      ),
    },
    { key: "email", title: "Email" },
    {
      key: "role",
      title: "Role",
      render: () => <Badge variant="warning">PHARMACIST</Badge>,
    },
    {
      key: "is_active",
      title: "Status",
      render: (val) => <Badge variant={val ? "success" : "slate"}>{val ? "Active" : "Inactive"}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Pharmacists</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage pharmacist user accounts and access roles.
        </p>
      </div>

      <Card>
        <div className="flex items-center justify-between gap-4 mb-5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search pharmacists..."
            onClear={() => setSearchQuery("")}
          />
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No pharmacist accounts found"
            description="Pharmacist users can be created via the Django admin panel or by registering with the PHARMACIST role."
          />
        ) : (
          <Table columns={columns} data={filteredUsers} />
        )}
      </Card>
    </div>
  );
};

export default AdminPharmacists;
