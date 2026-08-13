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
import { Save, Key, AlertCircle } from "lucide-react";

const PatientProfile = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPw, setIsChangingPw] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const {
    register: regPw, handleSubmit: handlePwSubmit, reset: resetPw, watch,
    formState: { errors: pwErrors },
  } = useForm();

  useEffect(() => {
    const fetch = async () => {
      try {
        const [meRes, profileRes] = await Promise.allSettled([
          axiosInstance.get("/accounts/me/"),
          axiosInstance.get("/patients/my-profile/"),
        ]);
        const merged = {
          ...(meRes.status === "fulfilled" ? meRes.value.data : {}),
          ...(profileRes.status === "fulfilled" ? profileRes.value.data : {}),
        };
        setProfile(merged);
        reset(merged);
      } catch {
        showToast("Failed to load profile.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const onSave = async (data) => {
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
      showToast("Password changed successfully. Please log in again.", "success");
      resetPw();
      setTimeout(() => logout(), 1500);
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to change password.", "error");
    } finally {
      setIsChangingPw(false);
    }
  };

  const newPw = watch("new_password");

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader size="lg" /></div>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
        <p className="text-xs text-slate-500 mt-1">View and update your personal information and password.</p>
      </div>

      {/* Profile Header */}
      <Card>
        <div className="flex items-center gap-5">
          <Avatar name={user?.username || "P"} size="lg" />
          <div>
            <p className="text-lg font-bold text-slate-800">{user?.username}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <div className="flex gap-2 mt-2">
              <Badge variant="info">PATIENT</Badge>
              {profile?.patient_id && (
                <span className="text-xs font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  {profile.patient_id}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Patient specific info chips */}
        {profile && (
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              { label: "Blood Group", value: profile.blood_group },
              { label: "Gender",      value: profile.gender },
              { label: "DOB",         value: profile.date_of_birth },
              { label: "Phone",       value: profile.phone },
            ].map(({ label, value }) => (
              value ? (
                <div key={label} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-400 font-semibold">{label}</p>
                  <p className="text-slate-800 font-bold mt-1">{value}</p>
                </div>
              ) : null
            ))}
          </div>
        )}

        {profile?.allergies && (
          <div className="mt-3 p-3 bg-rose-50 rounded-xl border border-rose-100 flex items-start gap-2 text-xs">
            <AlertCircle className="h-4 w-4 text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-rose-600 font-bold">Allergies</p>
              <p className="text-rose-700 mt-0.5">{profile.allergies}</p>
            </div>
          </div>
        )}
      </Card>

      {/* Edit Account Info */}
      <Card title="Account Information" subtitle="Update your display name and email">
        <form onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Username" required error={errors.username?.message}
              {...register("username", { required: "Username is required." })} />
            <Input label="Email" type="email"
              {...register("email")} />
            <Input label="First Name" {...register("first_name")} />
            <Input label="Last Name"  {...register("last_name")} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={isSaving} icon={Save}>Save Changes</Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card title="Change Password" subtitle="Keep your account secure with a strong password">
        <form onSubmit={handlePwSubmit(onChangePassword)} className="flex flex-col gap-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input label="Current Password" type="password" placeholder="••••••••" required
              error={pwErrors.old_password?.message}
              {...regPw("old_password", { required: "Current password is required." })} />
            <Input label="New Password" type="password" placeholder="••••••••" required
              error={pwErrors.new_password?.message}
              {...regPw("new_password", {
                required: "New password is required.",
                minLength: { value: 8, message: "At least 8 characters." },
              })} />
            <Input label="Confirm Password" type="password" placeholder="••••••••" required
              error={pwErrors.confirm_password?.message}
              {...regPw("confirm_password", {
                required: "Please confirm your new password.",
                validate: (v) => v === newPw || "Passwords do not match.",
              })} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="secondary" isLoading={isChangingPw} icon={Key}>
              Change Password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default PatientProfile;
