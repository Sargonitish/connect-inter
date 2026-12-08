import axios from "axios";

function getCookie(name) {
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : "";
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  if (["post", "put", "patch", "delete"].includes(method)) {
    const isRefresh = config.url?.includes("/auth/refresh");
    const csrfToken = getCookie(isRefresh ? "csrf_refresh_token" : "csrf_access_token");
    if (csrfToken) {
      config.headers["X-CSRF-TOKEN"] = csrfToken;
    }
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const isAuthEndpoint =
      original?.url?.includes("/auth/client/login") ||
      original?.url?.includes("/auth/company/login") ||
      original?.url?.includes("/auth/refresh");

    if (status === 401 && !original._retry && !isAuthEndpoint) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = apiClient.post("/auth/refresh").finally(() => {
            refreshPromise = null;
          });
        }
        await refreshPromise;
        return apiClient(original);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export function extractApiError(err) {
  const data = err?.response?.data;
  if (data?.error) {
    return {
      code: data.error.code || "ERROR",
      message: data.error.message || "Request failed.",
      details: data.error.details || {},
    };
  }
  return {
    code: "NETWORK_ERROR",
    message: err?.message || "Unable to reach the server.",
    details: {},
  };
}

export default apiClient;
