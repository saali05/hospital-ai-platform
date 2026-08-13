import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

import { tokenManager } from "../utils/tokenManager";
// Request Interceptor: Inject JWT Bearer Token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenManager.getAccessToken();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle Token Refresh & Silent Signout
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!error.response || error.response.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (originalRequest.url && originalRequest.url.includes("/accounts/token/refresh/")) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers["Authorization"] = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        })
        .catch((err) => {
          return Promise.reject(err);
        });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = tokenManager.getRefreshToken();
    if (!refreshToken) {
      isRefreshing = false;
      tokenManager.clear();
      window.location.href = "/login?session_expired=true";
      return Promise.reject(error);
    }

    try {
      const response = await axios.post("/api/accounts/token/refresh/", {
        refresh: refreshToken,
      });

      const newAccessToken = response.data.access;
      tokenManager.updateAccessToken(newAccessToken);

      if (response.data.refresh) {
        tokenManager.updateRefreshToken(response.data.refresh);
      }

      axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${newAccessToken}`;
      originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;

      processQueue(null, newAccessToken);
      isRefreshing = false;

      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      isRefreshing = false;
      tokenManager.clear();
      window.location.href = "/login?session_expired=true";
      return Promise.reject(refreshError);
    }
  }
);

export default axiosInstance;
