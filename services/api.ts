import axios from "axios";
import type { LoginRequest, RegisterRequest, AuthResponse } from "../types";

const apiClient = axios.create({
  baseURL: "http://localhost:7000/api/auth",
  headers: {
    "Content-Type": "application/json",
  },
});

const handleApiError = (error: unknown): never => {
  let errorMessage = "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.";

  if (axios.isAxiosError(error)) {
    if (error.response) {
      const responseData = error.response.data;
      if (
        typeof responseData === "object" &&
        responseData !== null &&
        "message" in responseData
      ) {
        errorMessage = String(responseData.message);
      } else {
        errorMessage = error.response.statusText || errorMessage;
      }
    } else if (error.request) {
      errorMessage =
        "Không nhận được phản hồi từ máy chủ. Vui lòng kiểm tra kết nối mạng.";
    } else {
      errorMessage = error.message;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  throw new Error(errorMessage);
};

export const login = async (
  credentials: LoginRequest
): Promise<AuthResponse> => {
  try {
    const response = await apiClient.post<AuthResponse>("/login", credentials);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const register = async (
  details: RegisterRequest
): Promise<AuthResponse> => {
  try {
    const payload = {
      ...details,
      role: details.role.toUpperCase(),
    };
    const response = await apiClient.post<AuthResponse>("/register", payload);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};
