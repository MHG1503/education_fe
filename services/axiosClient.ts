import axios, { type InternalAxiosRequestConfig } from "axios";
import type { LoginResponse } from "../types";
import { clearSession, saveSession } from "./session";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const axiosClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Bean Validation trả map { field: message }, không có khóa "message".
const validationMessage = (data: unknown): string => {
  if (!data || typeof data !== "object" || data instanceof Blob || "error" in data) return "";
  return Object.values(data).filter((value): value is string => typeof value === "string").join(" · ");
};

let refreshRequest: Promise<LoginResponse> | null = null;

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config as RetryableRequest | undefined;
    const isAuthRequest = request?.url?.startsWith("/auth/");

    if (error.response?.status === 401 && request && !request._retry && !isAuthRequest) {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        request._retry = true;
        try {
          refreshRequest ??= axios
            .post<LoginResponse>(`${baseURL}/auth/refresh`, { refreshToken })
            .then((response) => response.data)
            .finally(() => {
              refreshRequest = null;
            });
          const session = await refreshRequest;
          saveSession(session);
          request.headers.Authorization = `Bearer ${session.token}`;
          return axiosClient(request);
        } catch {
          clearSession();
          window.location.hash = "#/login";
          return Promise.reject(new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."));
        }
      }
    }

    if (error.response?.status === 401) {
      clearSession();
      if (!isAuthRequest) {
        window.location.hash = "#/login";
        return Promise.reject(new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."));
      }
    }
    if (error.response?.status === 429) {
      const retryAfter = Number(error.response.headers?.["retry-after"] || 1);
      return Promise.reject(
        new Error(`Bạn thao tác quá nhanh. Vui lòng thử lại sau ${retryAfter} giây.`)
      );
    }
    if ([502, 503, 504].includes(error.response?.status ?? 0)) {
      return Promise.reject(new Error("Máy chủ ứng dụng tạm thời chưa sẵn sàng. Vui lòng thử lại sau ít phút."));
    }
    const responseData = error.response?.data;
    const serverMessage = typeof responseData === "string"
      ? responseData.trim()
      : responseData?.message || validationMessage(responseData);
    const message = serverMessage ||
      (isAuthRequest && (error.response?.status === 401 || error.response?.status === 403)
        ? "Email hoặc mật khẩu không chính xác."
        : error.response?.status === 403
          ? "Bạn không có quyền thực hiện thao tác này."
        : error.response
          ? `Máy chủ từ chối yêu cầu (${error.response.status}).`
          : "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.");
    return Promise.reject(new Error(message));
  }
);
