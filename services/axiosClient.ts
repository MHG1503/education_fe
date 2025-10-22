import axios from "axios";

export const axiosClient = axios.create({
  baseURL: "http://localhost:7000/api",
  headers: { "Content-Type": "application/json" },
});

// Request: thêm token
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: xử lý lỗi (KHÔNG unwrap data)
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg =
      error.response?.data?.message ||
      error.response?.statusText ||
      "Lỗi kết nối";
    return Promise.reject(new Error(msg));
  }
);
