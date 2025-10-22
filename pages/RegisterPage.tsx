import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import apiService from "../services/api";

const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Mật khẩu không khớp!");
      return;
    }

    setIsLoading(true);

    try {
      await apiService.auth.register({
        username,
        email,
        password,
      });

      setSuccess(
        "Đăng ký tài khoản thành công! Bạn sẽ được chuyển đến trang đăng nhập."
      );
      setTimeout(() => {
        navigate("/login");
      }, 2000);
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
      title="Tạo tài khoản Học sinh"
      subtitle="Bắt đầu hành trình học tập của bạn ngay hôm nay."
      footerText="Đã có tài khoản?"
      footerLinkText="Đăng nhập"
      footerTo="/login"
    >
      <form onSubmit={handleSubmit} className="space-y-6 pt-4">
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

        <Input
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          variant="dark"
          autoComplete="email"
        />

        <Input
          id="password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          variant="dark"
          autoComplete="new-password"
        />
        <Input
          id="confirmPassword"
          label="Xác nhận Mật khẩu"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          variant="dark"
          autoComplete="new-password"
        />

        {error && (
          <p className="text-red-400 text-sm text-center !mt-4">{error}</p>
        )}
        {success && (
          <p className="text-green-400 text-sm text-center !mt-4">{success}</p>
        )}

        <div className="pt-2">
          <Button
            type="submit"
            className="w-full justify-center py-3"
            disabled={isLoading || !!success}
          >
            {isLoading ? "Đang tạo tài khoản..." : "Đăng ký"}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
