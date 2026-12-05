import axios from "axios";

const getApiBaseUrl = () => {
  let url = import.meta.env.VITE_API_URL;
  if (url) {
    url = url.trim().replace(/\/+$/, "");
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }
    if (!url.endsWith("/api")) {
      url += "/api";
    }
    return url;
  }

  // Local development fallback (localhost, loopback, or LAN IP)
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    const isLocal =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.startsWith("192.168.") ||
      host.startsWith("10.");
    if (isLocal) {
      return `http://${host}:5000/api`;
    }
  }

  // Production hosting fallback (adacurve.com, Vercel, Render)
  return "https://cctv-vms-backend.onrender.com/api";
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json"
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to unwrap data
api.interceptors.response.use(
  (response) => {
    // If the backend returns our standard {"status": "success", "data": ...} format
    if (response.data && response.data.status === "success" && response.data.data !== undefined) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    // Handle unauthorized or invalid token format globally
    if (error.response && (error.response.status === 401 || error.response.status === 422)) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  }
);

export default api;
