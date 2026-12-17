import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import apiService from "../services/api";
import { Alert } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const loginData = await apiService.auth.login({ username, password });

      if (!loginData || !loginData.token) {
        throw new Error(
          "Thông tin đăng nhập không hợp lệ hoặc không nhận được token."
        );
      }

      const userRole: string = loginData.role;

      if (userRole === "STUDENT" || userRole === "USER") {
        navigate("/student");
      } else if (
        userRole === "TEACHER" ||
        userRole === "ADMIN" ||
        userRole === "MANAGER"
      ) {
        navigate("/teacher");
      } else {
        throw new Error(
          "Không thể xác định vai trò người dùng. Vui lòng thử lại."
        );
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Đã xảy ra lỗi không xác định.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Chào mừng trở lại!"
      subtitle="Đăng nhập để tiếp tục hành trình của bạn."
      footerText="Chưa có tài khoản?"
      footerLinkText="Đăng ký"
      footerTo="/register"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="username"
          label="Email"
          type="email"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          placeholder="Nhập email đã đăng ký"
          prefix={<UserOutlined className="text-slate-400!" />}
          autoComplete="username"
        />

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700"
            >
              Mật khẩu
            </label>
            <span className="text-xs font-medium text-slate-500" title="Liên hệ giáo viên hoặc quản trị viên để được đặt lại mật khẩu">
              Cần hỗ trợ? Liên hệ quản trị viên
            </span>
          </div>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Nhập mật khẩu"
            prefix={<LockOutlined className="text-slate-400!" />}
            autoComplete="current-password"
          />
        </div>

        {error && <Alert type="error" showIcon message={error} />}

        <div>
          <Button
            type="submit"
            className="h-12! w-full text-base!"
            disabled={isLoading}
          >
            {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
