import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Input from "../../components/Input";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import Avatar from "../../components/Avatar";
import { Save, Mail, Phone, Key } from "lucide-react";

const DoctorProfile = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPw, setIsChangingPw] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { register: registerPw, handleSubmit: handlePwSubmit, reset: resetPw, watch, formState: { errors: pwErrors } } = useForm();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axiosInstance.get("/accounts/me/");
        setProfile(res.data);
        reset(res.data);
      } catch {
        showToast("Failed to load profile.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const onSaveProfile = async (data) => {
    setIsSaving(true);
    try {
      await axiosInstance.put("/accounts/profile/update/", data);
      showToast("Profile updated successfully!", "success");
    } catch {
      showToast("Failed to update profile.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const onChangePassword = async (data) => {
    setIsChangingPw(true);
    try {
      await axiosInstance.post("/accounts/change-password/", {
        old_password: data.old_password,
        new_password: data.new_password,
      });
      showToast("Password changed. Please log in again.", "success");
      resetPw();
      setTimeout(() => logout(), 1500);
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to change password.", "error");
    } finally {
      setIsChangingPw(false);
    }
  };

  const newPassword = watch("new_password");

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
        <p className="text-xs text-slate-500 mt-1">View and edit your account details and password.</p>
      </div>

      {/* Profile Header Card */}
      <Card>
        <div className="flex items-center gap-5">
          <Avatar name={user?.username || "D"} size="lg" />
          <div>
            <p className="text-lg font-bold text-slate-800">Dr. {user?.username}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <div className="flex gap-2 mt-2">
              <Badge variant="info">DOCTOR</Badge>
              {profile?.is_active && <Badge variant="success">Active</Badge>}
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Profile Form */}
      <Card title="Account Information" subtitle="Update your personal details below">
        <form onSubmit={handleSubmit(onSaveProfile)} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Username" placeholder="Username" error={errors.username?.message}
              {...register("username", { required: "Username is required." })} />
            <Input label="Email" type="email" placeholder="doctor@hospital.com" error={errors.email?.message}
              {...register("email")} />
            <Input label="First Name" placeholder="First name" {...register("first_name")} />
            <Input label="Last Name" placeholder="Last name" {...register("last_name")} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={isSaving} icon={Save}>Save Profile</Button>
          </div>
        </form>
      </Card>

      {/* Change Password Form */}
      <Card title="Change Password" subtitle="Update your account password below">
        <form onSubmit={handlePwSubmit(onChangePassword)} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Current Password" type="password" placeholder="••••••••" required
              error={pwErrors.old_password?.message}
              {...registerPw("old_password", { required: "Current password is required." })} />
            <Input label="New Password" type="password" placeholder="••••••••" required
              error={pwErrors.new_password?.message}
              {...registerPw("new_password", {
                required: "New password is required.",
                minLength: { value: 8, message: "Minimum 8 characters." },
              })} />
            <Input label="Confirm New Password" type="password" placeholder="••••••••" required
              error={pwErrors.confirm_password?.message}
              {...registerPw("confirm_password", {
                required: "Please confirm your password.",
                validate: (v) => v === newPassword || "Passwords do not match.",
              })} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={isChangingPw} icon={Key} variant="secondary">Update Password</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default DoctorProfile;
