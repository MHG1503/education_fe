import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { Role } from "../types";

interface StoredUser {
  role?: Role;
}

interface ProtectedRouteProps {
  allowedRoles: Role[];
  children: ReactElement;
}

const ProtectedRoute = ({ allowedRoles, children }: ProtectedRouteProps) => {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  if (!token || !storedUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  try {
    const user = JSON.parse(storedUser) as StoredUser;
    if (user.role && allowedRoles.includes(user.role)) return children;
    // Đã đăng nhập nhưng sai khu vực: đưa về đúng trang chủ thay vì bắt đăng nhập lại.
    if (user.role === "STUDENT" || user.role === "USER") return <Navigate to="/student" replace />;
    if (user.role === "TEACHER" || user.role === "ADMIN" || user.role === "MANAGER") return <Navigate to="/teacher" replace />;
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  return <Navigate to="/login" replace />;
};

export default ProtectedRoute;
