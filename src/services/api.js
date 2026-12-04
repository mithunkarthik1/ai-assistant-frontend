import axios from "axios";
import { API_BASE_URL, APP_EVENTS, STORAGE_KEYS } from "../constants/config";

export const STORAGE_USER_KEY = STORAGE_KEYS.USER;
export const STORAGE_TOKEN_KEY = STORAGE_KEYS.TOKEN;
export const STORAGE_REFRESH_TOKEN_KEY = STORAGE_KEYS.REFRESH_TOKEN;

const AUTH_SKIP_RETRY_PATHS = [
  "/auth/login",
  "/auth/refresh",
  "/auth/logout",
  "/auth/signin",
];

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request Interceptor: Attach JWT Bearer token to all outgoing requests
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      // If sending FormData (file uploads), remove Content-Type so browser sets multipart boundary
      if (config.data instanceof FormData) {
        if (config.headers && typeof config.headers.delete === "function") {
          config.headers.delete("Content-Type");
          config.headers.delete("content-type");
        } else if (config.headers) {
          delete config.headers["Content-Type"];
          delete config.headers["content-type"];
        }
      }
    } catch (err) {
      console.error("Auth header interceptor error:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle token expiration and 401s gracefully
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (status === 401 && originalRequest && !originalRequest._retry) {
      const requestUrl = (originalRequest.url || "").toLowerCase();
      if (AUTH_SKIP_RETRY_PATHS.some((path) => requestUrl.includes(path))) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;
      const refreshToken = localStorage.getItem(STORAGE_REFRESH_TOKEN_KEY);

      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          const newAccessToken = res.data?.data?.access_token;
          if (newAccessToken) {
            localStorage.setItem(STORAGE_TOKEN_KEY, newAccessToken);
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return api(originalRequest);
          }
        } catch (refreshErr) {
          console.warn("Session expired. Logging out...", refreshErr);
          localStorage.removeItem(STORAGE_USER_KEY);
          localStorage.removeItem(STORAGE_TOKEN_KEY);
          localStorage.removeItem(STORAGE_REFRESH_TOKEN_KEY);
          window.dispatchEvent(new CustomEvent(APP_EVENTS.UNAUTHORIZED));
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
