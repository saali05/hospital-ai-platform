import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Activity, ArrowLeft } from "lucide-react";
import authService from "../api/auth";
import { useToast } from "../context/ToastContext";
import Input from "../components/Input";
import Button from "../components/Button";

const ForgotPassword = () => {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(data.email);
      showToast("Password reset link sent to your email!", "success");
      setIsSent(true);
    } catch (err) {
      // Show success anyway or friendly msg to protect user email discovery
      showToast("If an account exists, a reset link was sent.", "success");
      setIsSent(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 justify-center items-center p-6">
      <div className="w-full max-w-md bg-white p-8 rounded-card border border-slate-100 shadow-card flex flex-col gap-6">
        <div className="flex flex-col gap-1 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Activity className="h-6 w-6 text-primary-500" />
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              CarePulse
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Forgot Password</h2>
          <p className="text-xs text-slate-500">
            Enter your email and we'll send you a password reset link.
          </p>
        </div>

        {isSent ? (
          <div className="flex flex-col gap-4 text-center">
            <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 text-xs rounded-xl">
              A password reset link has been successfully dispatched to your email
              address. Please follow the instructions to reset your password.
            </div>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-primary-600 hover:text-primary-750 transition-colors mt-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Sign In
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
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

            <Button type="submit" isLoading={isLoading} className="w-full mt-2">
              Send Reset Link
            </Button>
          </form>
        )}

        {!isSent && (
          <div className="text-center text-xs">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-750 font-bold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
