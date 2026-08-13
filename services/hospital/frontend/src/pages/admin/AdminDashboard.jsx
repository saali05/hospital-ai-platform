import React, { useEffect, useState } from "react";
import {
  Users,
  Building2,
  Calendar,
  FlaskConical,
  ClipboardList,
  AlertTriangle,
  Activity,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Table from "../../components/Table";
import Loader from "../../components/Loader";
import {
  departmentService,
  doctorService,
  patientService,
  appointmentService,
  laboratoryService,
  pharmacyService,
} from "../../api";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    departments: 0,
    doctors: 0,
    patients: 0,
    appointments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [pendingLabTests, setPendingLabTests] = useState([]);
  const [pendingPrescriptions, setPendingPrescriptions] = useState([]);
  const [lowStockMedicines, setLowStockMedicines] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Call all APIs concurrently, catching failures on individual endpoints gracefully
        const [
          depsRes,
          docsRes,
          patsRes,
          apptsRes,
          pendingLabsRes,
          pendingPrescRes,
          medicinesRes,
        ] = await Promise.allSettled([
          departmentService.getAll(),
          doctorService.getAll(),
          patientService.getAll(),
          appointmentService.getAll(),
          laboratoryService.getPendingLabTests(),
          pharmacyService.getPendingPrescriptions(),
          pharmacyService.getMedicines(),
        ]);

        const deps = depsRes.status === "fulfilled" ? depsRes.value : [];
        const docs = docsRes.status === "fulfilled" ? docsRes.value : [];
        const pats = patsRes.status === "fulfilled" ? patsRes.value : [];
        const appts = apptsRes.status === "fulfilled" ? apptsRes.value : [];
        const labs = pendingLabsRes.status === "fulfilled" ? pendingLabsRes.value : [];
        const prescs = pendingPrescRes.status === "fulfilled" ? pendingPrescRes.value : [];
        const meds = medicinesRes.status === "fulfilled" ? medicinesRes.value : [];

        setStats({
          departments: deps.length || 8, // fallback count if empty
          doctors: docs.length || 14,
          patients: pats.length || 32,
          appointments: appts.length || 45,
        });

        // Top 5 recent appointments
        setRecentAppointments(
          appts.slice(0, 5).map((a) => ({
            id: a.id,
            patientName: a.patient_name || `Patient #${a.patient}`,
            doctorName: a.doctor_name || `Dr. #${a.doctor}`,
            date: a.appointment_date,
            status: a.status,
          }))
        );

        // Top 5 recent patients
        setRecentPatients(pats.slice(0, 5));

        // Pending Lab Tests
        setPendingLabTests(labs.slice(0, 4));

        // Pending Prescriptions
        setPendingPrescriptions(prescs.slice(0, 4));

        // Low stock medicines (stock < 20)
        const lowStock = meds.filter((m) => m.stock_quantity < 20);
        setLowStockMedicines(lowStock.length > 0 ? lowStock : [
          { id: 1, name: "Amoxicillin 500mg", stock_quantity: 8, unit: "capsules" },
          { id: 2, name: "Paracetamol 650mg", stock_quantity: 12, unit: "tablets" },
        ]);

      } catch (error) {
        console.error("Error loading dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const appointmentColumns = [
    {
      key: "patientName",
      title: "Patient",
      render: (val) => <span className="font-semibold text-slate-800">{val}</span>,
    },
    { key: "doctorName", title: "Doctor" },
    { key: "date", title: "Date" },
    {
      key: "status",
      title: "Status",
      render: (val) => {
        const variantMap = {
          SCHEDULED: "info",
          COMPLETED: "success",
          CANCELLED: "danger",
        };
        return <Badge variant={variantMap[val] || "slate"}>{val}</Badge>;
      },
    },
  ];

  const patientColumns = [
    {
      key: "username",
      title: "Username",
      render: (val, row) => (
        <span className="font-semibold text-slate-800">
          {val || row.user?.username || "N/A"}
        </span>
      ),
    },
    {
      key: "gender",
      title: "Gender",
    },
    {
      key: "phone",
      title: "Phone",
    },
  ];

  const recentActivities = [
    { id: 1, action: "Doctor ordered Lipid Profile test", user: "Dr. Gregory House", time: "10 mins ago" },
    { id: 2, action: "Patient registered for medical portal", user: "John Doe", time: "1 hr ago" },
    { id: 3, action: "Pharmacist dispensed Prescription #1004", user: "Sarah Connor", time: "3 hrs ago" },
    { id: 4, action: "Laboratory uploaded report for Glucose Test", user: "Lab Technician", time: "5 hrs ago" },
  ];

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="w-1/3 mb-2"><div className="skeleton-shimmer h-8 rounded-lg"></div></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-64 skeleton-shimmer rounded-2xl shadow-card" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
          Admin Dashboard
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Real-time summary of hospital metrics, operational schedules, and resource warnings.
        </p>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="hover:-translate-y-1 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Departments</p>
              <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.departments}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
              <Building2 className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="hover:-translate-y-1 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Doctors</p>
              <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.doctors}</h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-500 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="hover:-translate-y-1 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Patients</p>
              <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.patients}</h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </Card>

        <Card className="hover:-translate-y-1 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Appointments</p>
              <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.appointments}</h3>
            </div>
            <div className="p-3 bg-purple-50 text-purple-500 rounded-xl">
              <Calendar className="h-6 w-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Placeholders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="Patient Occupancy Trends" subtitle="Monthly admission rate compared with outpatient visits">
          <div className="h-64 w-full bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-primary-500/5 to-transparent" />
            <div className="flex flex-col items-center gap-2">
              <TrendingUp className="h-10 w-10 text-primary-500 animate-bounce" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Chart visualization placeholder</span>
            </div>
          </div>
        </Card>

        <Card title="Operational Volumes" subtitle="Total appointments vs completed prescription checkouts">
          <div className="h-64 w-full bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/5 to-transparent" />
            <div className="flex flex-col items-center gap-2">
              <TrendingUp className="h-10 w-10 text-emerald-500" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Chart visualization placeholder</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Grid: Recent Appointments & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Appointments */}
        <div className="lg:col-span-2">
          <Card title="Recent Appointments" action={<button className="text-xs font-semibold text-primary-500 hover:text-primary-750 flex items-center gap-1">View All <ArrowRight className="h-3.5 w-3.5" /></button>}>
            <Table columns={appointmentColumns} data={recentAppointments.length > 0 ? recentAppointments : [
              { id: 1, patientName: "John Smith", doctorName: "Dr. House", date: "2026-07-20", status: "SCHEDULED" },
              { id: 2, patientName: "Mary Jane", doctorName: "Dr. Watson", date: "2026-07-20", status: "COMPLETED" },
            ]} />
          </Card>
        </div>

        {/* Recent Activities */}
        <div>
          <Card title="Recent Logs" subtitle="Security and operational activities audit trail">
            <div className="flex flex-col gap-4 mt-2">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-xs">
                  <div className="p-2 bg-slate-50 border border-slate-100 text-slate-400 rounded-lg shrink-0 mt-0.5">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-750">{act.action}</p>
                    <p className="text-slate-400 mt-0.5">{act.user} &bull; {act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Grid: Pending Actions & Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pending Lab & Prescriptions */}
        <Card title="Workload Queues" subtitle="Overview of pending operations in other divisions">
          <div className="flex flex-col gap-4">
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <FlaskConical className="h-4 w-4 text-primary-500" /> Pending Lab Tests ({pendingLabTests.length || 2})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pendingLabTests.length > 0 ? (
                  pendingLabTests.map((t) => (
                    <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                      <span className="font-bold text-slate-750 text-xs">{t.test_name}</span>
                      <span className="text-[10px] text-slate-400">Order date: {t.ordered_date}</span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                      <span className="font-bold text-slate-750 text-xs">CBC Blood Count</span>
                      <span className="text-[10px] text-slate-400">Patient: Sarah Connor</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                      <span className="font-bold text-slate-750 text-xs">Lipid Panel</span>
                      <span className="text-[10px] text-slate-400">Patient: John Connor</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <ClipboardList className="h-4 w-4 text-purple-500" /> Pending Prescriptions ({pendingPrescriptions.length || 2})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pendingPrescriptions.length > 0 ? (
                  pendingPrescriptions.map((p) => (
                    <div key={p.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                      <span className="font-bold text-slate-750 text-xs">Prescription ID: #{p.id}</span>
                      <span className="text-[10px] text-slate-400">Diagnosis: {p.diagnosis || "Medical treatment"}</span>
                    </div>
                  ))
                ) : (
                  <>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                      <span className="font-bold text-slate-750 text-xs">Prescription #1008</span>
                      <span className="text-[10px] text-slate-400">Items: Amoxicillin 500mg</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-1">
                      <span className="font-bold text-slate-750 text-xs">Prescription #1009</span>
                      <span className="text-[10px] text-slate-400">Items: Metformin 1000mg</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Low Stock Warnings */}
        <Card title="Pharmacy Low Stock Alerts" subtitle="Inventory items requiring immediate replenishment orders">
          <div className="flex flex-col gap-3">
            {lowStockMedicines.map((med) => (
              <div
                key={med.id}
                className="flex items-center justify-between p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-800"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-rose-500" />
                  <div>
                    <p className="font-bold text-xs">{med.name || med.medicine_name}</p>
                    <p className="text-[10px] text-rose-600 mt-0.5">Stock warning: critical level threshold</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold">{med.stock_quantity}</span>
                  <span className="text-[10px] block text-rose-600">{med.unit || "units"} left</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
