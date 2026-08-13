import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation } from "react-router-dom";
import { Activity, User, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { motion } from "framer-motion";
import Input from "../components/Input";
import Button from "../components/Button";
import HospitalIllustration from "../assets/hospital_illustration.png";

const Login = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("session_expired") === "true") {
      showToast("Your session has expired. Please sign in again.", "warning");
    }
  }, [location.search, showToast]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await login(data.username, data.password, data.rememberMe);
      showToast("Signed in successfully!", "success");
    } catch (err) {
      showToast(
        err.response?.data?.detail || "Invalid credentials. Please try again.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center lg:justify-end p-6 md:p-12 lg:pr-[12%] font-sans overflow-hidden">
      
      {/* Background Section */}
      <div className="absolute inset-0 z-0">
        <motion.img 
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          src={HospitalIllustration} 
          alt="Hospital Background"
          className="w-full h-full object-cover" 
        />
        {/* Dark blue overlay */}
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(15,23,42,0.55)' }} />
        {/* Soft gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/30 to-slate-900/70" />
        {/* Vignette */}
        <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 150px rgba(0,0,0,0.6)' }} />
        {/* Floating background blur */}
        <div className="absolute inset-0 backdrop-blur-[3px]" />
      </div>

      {/* Top Left Brand */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="absolute top-8 left-6 md:top-12 md:left-12 z-10 flex flex-col gap-1.5"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg shadow-primary-500/30">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white drop-shadow-md">CarePulse</span>
        </div>
        <span className="text-sm font-semibold text-slate-200 tracking-wide ml-1 drop-shadow">
          Hospital Management System
        </span>
      </motion.div>

      {/* Copyright */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="absolute bottom-8 left-6 md:bottom-12 md:left-12 z-10 hidden sm:block"
      >
        <p className="text-xs text-slate-300 font-medium tracking-wide drop-shadow">
          &copy; {new Date().getFullYear()} CarePulse. All rights reserved.
        </p>
      </motion.div>

      {/* Login Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[460px] rounded-[24px] shadow-2xl p-10 flex flex-col backdrop-blur-xl border border-white/20 group hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] transition-shadow duration-500"
        style={{ backgroundColor: 'rgba(255,255,255,0.92)' }}
      >
        <div className="flex flex-col gap-2 mb-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome Back
          </h2>
          <p className="text-sm text-slate-500 font-medium">
            Enter your credentials to access the portal.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <Input
            label="Username"
            name="username"
            prefix={User}
            {...register("username", { required: "Username is required." })}
            error={errors.username?.message}
            required
            className="h-[52px]"
          />

          <Input
            label="Password"
            type="password"
            name="password"
            prefix={LockKeyhole}
            {...register("password", { required: "Password is required." })}
            error={errors.password?.message}
            required
            className="h-[52px]"
          />

          <div className="flex items-center justify-between mt-2 mb-2">
            <label className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer select-none group/checkbox">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  className="peer h-5 w-5 appearance-none rounded-md border border-slate-300 bg-white checked:border-primary-500 checked:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all cursor-pointer"
                  {...register("rememberMe")}
                />
                <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" viewBox="0 0 16 16" fill="currentColor">
                  <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="font-medium group-hover/checkbox:text-slate-900 transition-colors">Remember me</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <Button 
            type="submit" 
            isLoading={isLoading} 
            size="lg" 
            className="w-full h-[52px] bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-lg hover:shadow-primary-500/25 border-none text-[15px]"
          >
            Sign In
          </Button>
        </form>

        <div className="mt-8 flex items-center justify-center pt-2">
          <span className="text-sm text-slate-500 font-medium">
            Are you a patient?{" "}
            <Link
              to="/register"
              className="text-primary-600 hover:text-primary-700 font-bold transition-colors ml-1 hover:underline underline-offset-4"
            >
              Create an account
            </Link>
          </span>
        </div>
      </motion.div>

      {/* Mobile Copyright */}
      <div className="absolute bottom-6 left-0 right-0 z-10 sm:hidden flex justify-center pointer-events-none">
        <p className="text-[11px] text-slate-300 font-medium tracking-wide drop-shadow">
          &copy; {new Date().getFullYear()} CarePulse. All rights reserved.
        </p>
      </div>

    </div>
  );
};

export default Login;
