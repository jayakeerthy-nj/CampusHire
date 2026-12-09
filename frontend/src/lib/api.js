import axios from "axios";
import { resolveMockResponse } from "./mockData";

const TOKEN_KEY = "campushire_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 4000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;

  // If in 1-Click Demo session, serve mock responses directly with zero network delay
  if (token === "demo-preview-token" && !config.url?.includes("/auth/login")) {
    const resolved = resolveMockResponse(config.url, config.method, config.params, config.data);
    if (resolved !== null && resolved.blobData !== undefined) {
      config.adapter = () =>
        Promise.resolve({
          data: new Blob([resolved.blobData], { type: "application/pdf" }),
          status: 200,
          statusText: "OK",
          headers: { "content-type": "application/pdf" },
          config,
        });
      return config;
    }
    if (resolved !== null && resolved.data !== undefined) {
      const meta =
        resolved.meta ??
        (Array.isArray(resolved.data)
          ? {
              page: 1,
              per_page: resolved.data.length || 10,
              total: resolved.data.length,
              pages: 1,
            }
          : undefined);
      config.adapter = () =>
        Promise.resolve({
          data: { success: true, data: resolved.data, ...(meta ? { meta } : {}) },
          status: 200,
          statusText: "OK",
          headers: { "content-type": "application/json" },
          config,
        });
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data?.error;
    const isLogin = error.config?.url?.includes("/auth/login");
    const isDemoSession = tokenStore.get() === "demo-preview-token";

    if (status === 401 && !isLogin && !isDemoSession) {
      tokenStore.clear();
      window.dispatchEvent(new Event("campushire:unauthorized"));
    }

    const message =
      payload?.message ||
      (error.code === "ECONNABORTED"
        ? "The server took too long to respond. Please try again."
        : "Something went wrong. Please try again.");

    const normalized = new Error(message);
    normalized.status = status;
    normalized.code = payload?.code;
    normalized.details = payload?.details;
    normalized.config = error.config;
    throw normalized;
  }
);

export function getErrorMessage(error) {
  if (!error) return "Something went wrong.";
  if (error.details?.reasons?.length) {
    return `${error.message} ${error.details.reasons.join(" ")}`;
  }
  return error.message || "Something went wrong.";
}

export default api;
