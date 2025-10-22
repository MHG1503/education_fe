import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import apiService from "../services/api";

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

      // Layout dashboard yêu cầu 'user' và 'token' trong localStorage
      localStorage.setItem("token", loginData.token);
      const userToStore = {
        username: loginData.username,
        role: loginData.role,
      };
      localStorage.setItem("user", JSON.stringify(userToStore));

      const userRole: string = loginData.role;

      if (userRole === "USER") {
        navigate("/student");
      } else if (userRole === "ADMIN") {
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
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          id="username"
          label="Tên đăng nhập"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          variant="dark"
          autoComplete="username"
        />

        <div>
          <div className="flex justify-between items-baseline mb-1">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-200"
            >
              Mật khẩu
            </label>
            <a href="#" className="text-sm text-sky-400 hover:underline">
              Quên mật khẩu?
            </a>
          </div>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            variant="dark"
            className="mt-0"
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p className="text-red-400 text-sm text-center !mt-4">{error}</p>
        )}

        <div>
          <Button
            type="submit"
            className="w-full justify-center py-3"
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
