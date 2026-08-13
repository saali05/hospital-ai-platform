import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Input from "../components/Input";
import Select from "../components/Select";
import Button from "../components/Button";

const Register = () => {
  const { registerPatient } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: "",
      email: "",
      phone: "",
      password: "",
      confirm_password: "",
      date_of_birth: "",
      gender: "",
      blood_group: "",
      address: "",
      city: "",
      state: "",
      country: "USA",
      pincode: "",
    },
  });

  const password = watch("password");

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await registerPatient(data);
      showToast("Registration successful! Please login.", "success");
      navigate("/login");
    } catch (err) {
      showToast(
        err.response?.data?.username?.[0] ||
          err.response?.data?.detail ||
          "Registration failed. Please review your details.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const genderOptions = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" },
  ];

  const bloodGroupOptions = [
    { value: "O+", label: "O+" },
    { value: "O-", label: "O-" },
    { value: "A+", label: "A+" },
    { value: "A-", label: "A-" },
    { value: "B+", label: "B+" },
    { value: "B-", label: "B-" },
    { value: "AB+", label: "AB+" },
    { value: "AB-", label: "AB-" },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 justify-center items-center">
      <div className="w-full max-w-2xl bg-white p-8 rounded-card border border-slate-100 shadow-card flex flex-col gap-6 my-6">
        <div className="flex flex-col gap-1 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Activity className="h-6 w-6 text-primary-500" />
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              CarePulse
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-800">
            Create patient account
          </h2>
          <p className="text-xs text-slate-500">
            Register to schedule appointments and view medical records.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Username"
              placeholder="Choose username"
              error={errors.username?.message}
              required
              {...register("username", { required: "Username is required." })}
            />
            <Input
              label="Email address"
              type="email"
              placeholder="example@gmail.com"
              error={errors.email?.message}
              required
              {...register("email", {
                required: "Email is required.",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              required
              {...register("password", {
                required: "Password is required.",
                minLength: { value: 8, message: "Minimum 8 characters" },
              })}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              error={errors.confirm_password?.message}
              required
              {...register("confirm_password", {
                required: "Please confirm your password.",
                validate: (val) => val === password || "Passwords do not match.",
              })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Date of Birth"
              type="date"
              error={errors.date_of_birth?.message}
              required
              {...register("date_of_birth", {
                required: "Date of birth is required.",
              })}
            />
            <Input
              label="Phone number"
              placeholder="10 digit number"
              error={errors.phone?.message}
              required
              {...register("phone", {
                required: "Phone is required.",
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: "Must be exactly 10 digits",
                },
              })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Gender"
              options={genderOptions}
              error={errors.gender?.message}
              required
              {...register("gender", { required: "Gender is required." })}
            />
            <Select
              label="Blood Group"
              options={bloodGroupOptions}
              error={errors.blood_group?.message}
              required
              {...register("blood_group", {
                required: "Blood group is required.",
              })}
            />
          </div>

          <Input
            label="Address line"
            placeholder="Apartment, suite, street address"
            error={errors.address?.message}
            required
            {...register("address", { required: "Address is required." })}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="City"
              placeholder="Metropolis"
              error={errors.city?.message}
              required
              {...register("city", { required: "City is required." })}
            />
            <Input
              label="State"
              placeholder="NY"
              error={errors.state?.message}
              required
              {...register("state", { required: "State is required." })}
            />
            <Input
              label="Pincode"
              placeholder="10001"
              error={errors.pincode?.message}
              required
              {...register("pincode", { required: "Pincode is required." })}
            />
          </div>

          <Button type="submit" isLoading={isLoading} className="w-full mt-4">
            Register Account
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 mt-2">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-primary-600 hover:text-primary-700 font-bold transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
