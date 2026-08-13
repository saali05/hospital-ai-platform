import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import axiosInstance from "../../api/axiosInstance";
import { useToast } from "../../context/ToastContext";
import Card from "../../components/Card";
import Badge from "../../components/Badge";
import Select from "../../components/Select";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import Input from "../../components/Input";
import {
  UploadCloud, CheckCircle, FlaskConical, AlertCircle, FileText,
} from "lucide-react";

const priorityVariant = { HIGH: "danger", MEDIUM: "warning", LOW: "success" };

const UploadReport = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const passedTest = location.state?.test || null;

  const [pendingTests, setPendingTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [selectedTest, setSelectedTest] = useState(passedTest);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      lab_test: passedTest?.id || "",
      findings: "",
      result: "",
      remarks: "",
    },
  });

  const watchedTestId = watch("lab_test");

  useEffect(() => {
    axiosInstance.get("/lab-tests/pending/")
      .then((res) => setPendingTests(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (watchedTestId) {
      const test = pendingTests.find((t) => String(t.id) === String(watchedTestId));
      setSelectedTest(test || null);
    }
  }, [watchedTestId, pendingTests]);

  const testOptions = pendingTests.map((t) => ({
    value: t.id,
    label: `#${t.id} — ${t.test_name} (Patient #${t.patient})`,
  }));

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) setSelectedFile(file);
  };

  const onSubmit = async (data) => {
    if (!data.lab_test) { showToast("Please select a lab test.", "error"); return; }
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("lab_test", data.lab_test);
      if (data.findings) formData.append("findings", data.findings);
      if (data.result)   formData.append("result",   data.result);
      if (data.remarks)  formData.append("remarks",  data.remarks);
      if (selectedFile)  formData.append("report_file", selectedFile);

      await axiosInstance.post("/lab-reports/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showToast("Report uploaded successfully!", "success");
      setSuccess(true);
      reset();
      setSelectedFile(null);
    } catch (err) {
      const detail = err.response?.data;
      const msg = detail?.non_field_errors?.[0] || detail?.lab_test?.[0] || detail?.detail || JSON.stringify(detail);
      showToast(msg || "Failed to upload report.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><Loader size="lg" /></div>;

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 h-[60vh]">
        <div className="p-6 bg-emerald-50 rounded-full animate-bounce-once">
          <CheckCircle className="h-16 w-16 text-emerald-500" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800">Report Uploaded!</h2>
          <p className="text-sm text-slate-500 mt-1">The lab report has been saved and is now visible to the doctor and patient.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => { setSuccess(false); }}>Upload Another</Button>
          <Button onClick={() => navigate("/laboratory/reports")}>View All Reports</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Upload Lab Report</h1>
        <p className="text-xs text-slate-500 mt-1">
          Select a pending test, enter findings and results, and optionally attach a report file.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {/* Step 1 — Test */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">1</div>
            <p className="text-sm font-bold text-slate-700">Select Lab Test</p>
          </div>

          {pendingTests.length === 0 ? (
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3 text-xs">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <p className="text-amber-800 font-semibold">No pending tests available to upload a report for.</p>
            </div>
          ) : (
            <Select
              label="Pending Test"
              options={testOptions}
              placeholder="Choose a test..."
              required
              error={errors.lab_test?.message}
              {...register("lab_test", { required: "Please select a lab test." })}
            />
          )}

          {/* Selected test preview */}
          {selectedTest && (
            <div className="mt-3 p-4 bg-purple-50 rounded-xl border border-purple-100">
              <div className="flex items-center gap-2 mb-2">
                <FlaskConical className="h-4 w-4 text-purple-500" />
                <p className="text-xs font-bold text-purple-800">{selectedTest.test_name}</p>
                <Badge variant={priorityVariant[selectedTest.priority]}>{selectedTest.priority}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] text-purple-600">
                <span>Patient #{selectedTest.patient}</span>
                <span>Doctor #{selectedTest.doctor}</span>
                <span>Ordered: {selectedTest.ordered_date}</span>
              </div>
              {selectedTest.description && (
                <p className="text-[11px] text-purple-500 mt-2 italic">{selectedTest.description}</p>
              )}
            </div>
          )}
        </Card>

        {/* Step 2 — Results */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">2</div>
            <p className="text-sm font-bold text-slate-700">Enter Results</p>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600">Findings <span className="text-danger-500">*</span></label>
              <textarea
                rows={3}
                placeholder="Detailed lab findings, observations..."
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                {...register("findings", { required: "Findings are required." })}
              />
              {errors.findings && <span className="text-xs text-danger-500">{errors.findings.message}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600">Result / Conclusion <span className="text-danger-500">*</span></label>
              <textarea
                rows={2}
                placeholder="Normal / Abnormal — brief conclusion..."
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                {...register("result", { required: "Result is required." })}
              />
              {errors.result && <span className="text-xs text-danger-500">{errors.result.message}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600">Remarks (optional)</label>
              <textarea
                rows={2}
                placeholder="Additional notes or recommendations..."
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                {...register("remarks")}
              />
            </div>
          </div>
        </Card>

        {/* Step 3 — File Upload */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">3</div>
            <p className="text-sm font-bold text-slate-700">Attach Report File <span className="text-slate-400 font-normal">(optional)</span></p>
          </div>

          {/* Drag-and-drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer
              ${dragOver ? "border-purple-400 bg-purple-50" : "border-slate-200 bg-slate-50 hover:border-purple-300 hover:bg-purple-50/50"}`}
          >
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileInput}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <UploadCloud className={`h-10 w-10 mx-auto mb-3 ${dragOver ? "text-purple-400" : "text-slate-300"}`} />
            {selectedFile ? (
              <div>
                <div className="flex items-center justify-center gap-2">
                  <FileText className="h-4 w-4 text-purple-500" />
                  <p className="text-sm font-bold text-purple-700">{selectedFile.name}</p>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {(selectedFile.size / 1024).toFixed(1)} KB &bull; Click to change
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-slate-500">Drag & drop your report file here</p>
                <p className="text-xs text-slate-400 mt-1">or <span className="text-purple-500 font-semibold">click to browse</span></p>
                <p className="text-[11px] text-slate-300 mt-2">PDF, JPG, PNG, DOC supported</p>
              </div>
            )}
          </div>

          {selectedFile && (
            <button
              type="button"
              onClick={() => setSelectedFile(null)}
              className="mt-2 text-xs text-red-500 hover:underline"
            >
              Remove file
            </button>
          )}
        </Card>

        <Button type="submit" isLoading={isSaving} icon={UploadCloud} size="lg" className="w-full">
          Submit Report
        </Button>
      </form>
    </div>
  );
};

export default UploadReport;
