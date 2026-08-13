import axiosInstance from "./axiosInstance";

export const departmentService = {
  getAll: async () => {
    const response = await axiosInstance.get("/departments/");
    return response.data;
  },
  getById: async (id) => {
    const response = await axiosInstance.get(`/departments/${id}/`);
    return response.data;
  },
};

export const doctorService = {
  getAll: async (params = {}) => {
    const response = await axiosInstance.get("/doctors/", { params });
    if (response.data && response.data.results) {
      return response.data.results;
    }
    return Array.isArray(response.data) ? response.data : [];
  },
  getById: async (id) => {
    const response = await axiosInstance.get(`/doctors/${id}/`);
    return response.data;
  },
  getSchedules: async () => {
    const response = await axiosInstance.get("/doctor-schedules/");
    return response.data;
  },
};

export const patientService = {
  getAll: async () => {
    const response = await axiosInstance.get("/patients/");
    return response.data;
  },
  getById: async (id) => {
    const response = await axiosInstance.get(`/patients/${id}/`);
    return response.data;
  },
};

export const appointmentService = {
  getAll: async (params = {}) => {
    const response = await axiosInstance.get("/appointments/", { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await axiosInstance.get(`/appointments/${id}/`);
    return response.data;
  },
  create: async (data) => {
    const response = await axiosInstance.post("/appointments/", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await axiosInstance.put(`/appointments/${id}/`, data);
    return response.data;
  },
  getToday: async () => {
    const response = await axiosInstance.get("/appointments/today/");
    return response.data;
  },
};

export const consultationService = {
  create: async (data) => {
    const response = await axiosInstance.post("/consultations/", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await axiosInstance.put(`/consultations/${id}/`, data);
    return response.data;
  },
  complete: async (id) => {
    const response = await axiosInstance.post(`/consultations/${id}/complete/`);
    return response.data;
  },
  getActive: async (patientId) => {
    const response = await axiosInstance.get(`/consultations/active/?patient_id=${patientId}`);
    return response.data;
  },
};

export const medicalRecordService = {
  getAll: async () => {
    const response = await axiosInstance.get("/medical-records/");
    return response.data;
  },
  getById: async (id) => {
    const response = await axiosInstance.get(`/medical-records/${id}/`);
    return response.data;
  },
  create: async (data) => {
    const response = await axiosInstance.post("/medical-records/", data);
    return response.data;
  },
  getPatientHistory: async (patientId) => {
    const response = await axiosInstance.get(`/medical-records/patient-history/?patient_id=${patientId}`);
    return response.data;
  },
};

export const prescriptionService = {
  getAll: async () => {
    const response = await axiosInstance.get("/prescriptions/");
    return response.data;
  },
  getById: async (id) => {
    const response = await axiosInstance.get(`/prescriptions/${id}/`);
    return response.data;
  },
  create: async (data) => {
    const response = await axiosInstance.post("/prescriptions/", data);
    return response.data;
  },
};

export const pharmacyService = {
  // Medicines Inventory
  getMedicines: async () => {
    const response = await axiosInstance.get("/medicines/");
    return response.data;
  },
  getMedicineById: async (id) => {
    const response = await axiosInstance.get(`/medicines/${id}/`);
    return response.data;
  },
  createMedicine: async (data) => {
    const response = await axiosInstance.post("/medicines/", data);
    return response.data;
  },
  updateMedicine: async (id, data) => {
    const response = await axiosInstance.put(`/medicines/${id}/`, data);
    return response.data;
  },
  deleteMedicine: async (id) => {
    const response = await axiosInstance.delete(`/medicines/${id}/`);
    return response.data;
  },
  getInStockMedicines: async () => {
    const response = await axiosInstance.get("/medicines/in-stock/");
    return response.data;
  },
  getLowStockMedicines: async () => {
    const response = await axiosInstance.get("/medicines/low-stock/");
    return response.data;
  },

  // Dispenses
  getDispensedMedicines: async () => {
    const response = await axiosInstance.get("/dispensed-medicines/");
    return response.data;
  },
  dispenseMedicine: async (data) => {
    const response = await axiosInstance.post("/dispensed-medicines/", data);
    return response.data;
  },
  getPendingPrescriptions: async () => {
    const response = await axiosInstance.get("/prescriptions/pending/");
    return response.data;
  },

  getPrescriptionDispensed: async (id) => {
    const response = await axiosInstance.get(`/prescriptions/${id}/dispensed/`);
    return response.data;
  },
};

export const laboratoryService = {
  // Lab Tests
  getLabTests: async () => {
    const response = await axiosInstance.get("/lab-tests/");
    return response.data;
  },
  getLabTestById: async (id) => {
    const response = await axiosInstance.get(`/lab-tests/${id}/`);
    return response.data;
  },
  orderLabTest: async (data) => {
    const response = await axiosInstance.post("/lab-tests/", data);
    return response.data;
  },
  getPendingLabTests: async () => {
    const response = await axiosInstance.get("/lab-tests/pending/");
    return response.data;
  },
  getCompletedLabTests: async () => {
    const response = await axiosInstance.get("/lab-tests/completed/");
    return response.data;
  },

  // Lab Reports
  getLabReports: async () => {
    const response = await axiosInstance.get("/lab-reports/");
    return response.data;
  },
  uploadLabReport: async (data) => {
    const response = await axiosInstance.post("/lab-reports/", data);
    return response.data;
  },
  getPatientReports: async () => {
    const response = await axiosInstance.get("/lab-reports/patient/");
    return response.data;
  },
  getDoctorReports: async () => {
    const response = await axiosInstance.get("/lab-reports/doctor/");
    return response.data;
  },
};

export const dashboardService = {
  getStats: async (role) => {
    const response = await axiosInstance.get(`/dashboard/${role.toLowerCase()}/`);
    return response.data;
  },
};
