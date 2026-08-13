import React from "react";
import { BarChart3, TrendingUp, Users, Calendar, FlaskConical, Pill } from "lucide-react";
import Card from "../../components/Card";

const StatBox = ({ icon: Icon, label, value, color, trend }) => (
  <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-soft flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="h-6 w-6" />
    </div>
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{value}</p>
      {trend && <p className="text-[11px] text-emerald-500 font-semibold mt-0.5">{trend}</p>}
    </div>
  </div>
);

const ChartBlock = ({ title, subtitle, icon: Icon, color }) => (
  <Card title={title} subtitle={subtitle}>
    <div className={`h-56 w-full rounded-xl border border-slate-100 flex items-center justify-center relative overflow-hidden ${color}`}>
      <div className="absolute inset-0 opacity-5 bg-grid-lines" />
      <div className="flex flex-col items-center gap-2 relative z-10">
        <Icon className="h-10 w-10 text-slate-300 animate-pulse" />
        <span className="text-xs font-semibold text-slate-400">
          Plug in a charting library (e.g. Recharts) to render live data here
        </span>
      </div>
    </div>
  </Card>
);

const AdminReports = () => {
  const summaryStats = [
    { icon: Users, label: "Total Patients", value: "1,284", color: "bg-blue-50 text-blue-500", trend: "↑ 12% this month" },
    { icon: Calendar, label: "Appointments (Month)", value: "342", color: "bg-emerald-50 text-emerald-500", trend: "↑ 8% vs last month" },
    { icon: FlaskConical, label: "Lab Tests Ordered", value: "96", color: "bg-purple-50 text-purple-500", trend: "↑ 3% this week" },
    { icon: Pill, label: "Prescriptions Issued", value: "218", color: "bg-amber-50 text-amber-500", trend: "↓ 2% this month" },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Reports & Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">
          High-level operational metrics across all hospital management modules.
        </p>
      </div>

      {/* Summary Stat Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {summaryStats.map((s) => (
          <StatBox key={s.label} {...s} />
        ))}
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartBlock
          title="Monthly Patient Admissions"
          subtitle="Inpatient vs Outpatient breakdown per month"
          icon={TrendingUp}
          color="bg-slate-50"
        />
        <ChartBlock
          title="Appointment Volume by Department"
          subtitle="Which departments are most visited this quarter"
          icon={BarChart3}
          color="bg-slate-50"
        />
        <ChartBlock
          title="Laboratory Test Volumes"
          subtitle="Number of tests ordered per week and by type"
          icon={FlaskConical}
          color="bg-slate-50"
        />
        <ChartBlock
          title="Pharmacy Dispensation Rate"
          subtitle="Medicines dispensed per day from active prescriptions"
          icon={Pill}
          color="bg-slate-50"
        />
      </div>

      {/* Integration Note */}
      <div className="p-5 bg-primary-50 border border-primary-100 rounded-2xl text-xs text-primary-800 leading-relaxed">
        <p className="font-bold mb-1">📊 Chart Integration Guide</p>
        <p>
          Install <strong>Recharts</strong> (<code>npm install recharts</code>) or <strong>Chart.js</strong> (<code>npm install react-chartjs-2 chart.js</code>) 
          and connect the existing API services from <code>src/api/index.js</code> to populate the above visualizations with live data. 
          All required backend endpoints for appointments, laboratory tests, medicines, and prescriptions are already configured.
        </p>
      </div>
    </div>
  );
};

export default AdminReports;
