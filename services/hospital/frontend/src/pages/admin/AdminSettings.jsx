import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Save, Building2, Clock, Phone, Mail } from "lucide-react";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { useToast } from "../../context/ToastContext";

const AdminSettings = () => {
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      hospitalName: "CarePulse General Hospital",
      contactEmail: "admin@carepulse.health",
      contactPhone: "+1-555-0100",
      address: "123 Medical District, Metropolis, NY 10001",
      openingTime: "08:00",
      closingTime: "20:00",
      workingDays: "Monday to Saturday",
      emergencyContact: "+1-555-0911",
    },
  });

  const onSubmit = async (data) => {
    setIsSaving(true);
    // Simulate save delay — connect to a real settings API endpoint if available
    await new Promise((r) => setTimeout(r, 800));
    showToast("Settings saved successfully!", "success");
    setIsSaving(false);
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure general hospital information, contact details, and working hours.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Hospital Information */}
        <Card title="Hospital Information" subtitle="Basic identification details of your medical institution">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Input
              label="Hospital Name"
              placeholder="e.g. CarePulse General Hospital"
              error={errors.hospitalName?.message}
              required
              {...register("hospitalName", { required: "Hospital name is required." })}
            />
            <Input
              label="Address"
              placeholder="Full street address"
              {...register("address")}
            />
          </div>
        </Card>

        {/* Contact Details */}
        <Card title="Contact Details" subtitle="Email and telephone numbers for public-facing communication">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <Input
              label="Contact Email"
              type="email"
              placeholder="admin@hospital.com"
              {...register("contactEmail")}
            />
            <Input
              label="Contact Phone"
              placeholder="+1-555-0100"
              {...register("contactPhone")}
            />
            <Input
              label="Emergency Hotline"
              placeholder="+1-555-0911"
              {...register("emergencyContact")}
            />
          </div>
        </Card>

        {/* Working Hours */}
        <Card title="Operating Hours" subtitle="Define standard hospital operating schedule">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <Input
              label="Opening Time"
              type="time"
              {...register("openingTime")}
            />
            <Input
              label="Closing Time"
              type="time"
              {...register("closingTime")}
            />
            <Input
              label="Working Days"
              placeholder="Monday to Saturday"
              {...register("workingDays")}
            />
          </div>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button type="submit" isLoading={isSaving} icon={Save} size="lg">
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
