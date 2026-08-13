import axiosInstance from "./axiosInstance";

const authService = {
  login: async (username, password) => {
    const response = await axiosInstance.post("/accounts/login/", {
      username,
      password,
    });
    return response.data;
  },

  register: async (patientData) => {
    const response = await axiosInstance.post("/accounts/register/", patientData);
    return response.data;
  },

  getProfile: async () => {
    const response = await axiosInstance.get("/accounts/profile/");
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await axiosInstance.put("/accounts/profile/", profileData);
    return response.data;
  },

  forgotPassword: async (email) => {
    // Standard endpoint placeholder for forgot password triggers
    const response = await axiosInstance.post("/accounts/forgot-password/", { email });
    return response.data;
  },
};

export default authService;
