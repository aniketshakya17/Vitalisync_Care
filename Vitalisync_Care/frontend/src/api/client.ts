import axios, { AxiosHeaders } from "axios";

// Build a sensible default that follows the current host and protocol
const protocol = typeof window !== "undefined" ? window.location.protocol : "http:";
const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
const defaultBase = `${protocol}//${host}:5000/api`;

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || defaultBase,
    withCredentials: true,
});

// With httpOnly cookies on the server, we don't need to attach Authorization headers.
api.interceptors.request.use((config) => config);

api.interceptors.response.use(
  (res) => res,
  async (error: any) => {
    const original: any = error?.config || {};
    if (error?.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        // Server reads refresh token from httpOnly cookie
        const resp = await api.post("/auth/refresh");
        // Retry original request; cookies carry the new access token
        return api(original);
      } catch (e) {
        // If refresh fails, reject and let callers handle logout
      }
    }
    return Promise.reject(error);
  }
);

export default api;


