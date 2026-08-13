import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { motion, useSpring, useTransform } from "framer-motion";

const AnimatedCounter = ({ from = 0, to, duration = 2, formatter = (v) => v }) => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const spring = useSpring(from, { duration: duration * 1000, bounce: 0 });
  const display = useTransform(spring, (current) => formatter(Math.round(current)));

  useEffect(() => {
    spring.set(to);
    setHasAnimated(true);
  }, [spring, to]);

  return <motion.span>{display}</motion.span>;
};

const Dashboard = ({ title = "Dashboard" }) => {
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="text-sm text-slate-500 mt-1.5 font-medium">
            Welcome back, <span className="font-bold text-slate-700">{user?.username}</span>! Here's what's happening today.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Role:</span>
          <Badge variant="success" className="shadow-sm">{user?.role}</Badge>
        </motion.div>
      </div>

      {/* Grid statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Active Records" subtitle="Total current reports count" hover>
          <div className="text-3xl font-black text-slate-900 mt-1">
            <AnimatedCounter to={124} />
          </div>
        </Card>
        <Card title="New Requests" subtitle="Pending items queue" hover>
          <div className="text-3xl font-black text-slate-900 mt-1">
            <AnimatedCounter to={8} />
          </div>
        </Card>
        <Card title="Completed Cases" subtitle="Processed records history" hover>
          <div className="text-3xl font-black text-slate-900 mt-1">
            <AnimatedCounter to={96} />
          </div>
        </Card>
        <Card title="Operational Health" subtitle="System indicators status" hover>
          <div className="text-3xl font-black text-success-600 mt-1">
            <AnimatedCounter to={99} formatter={(v) => `${v}.8%`} />
          </div>
        </Card>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card title="Portal Information" subtitle="A quick guide to navigating CarePulse">
          <div className="text-sm text-slate-600 font-medium leading-relaxed flex flex-col gap-4">
            <p>
              CarePulse is an integrated Hospital Management System designed to bridge the gap between patients, doctors, laboratory technicians, pharmacists, and administrative staff.
            </p>
            <p>
              Depending on your authorized role (<strong className="text-primary-600">{user?.role}</strong>), you have access to specific layouts, sidebar menus, and database services. Your credentials and session are protected using secure JSON Web Tokens (JWT) with automatic expiration checks.
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Dashboard;
