import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import AuthRoleSwitcher from "../components/auth/AuthRoleSwitcher";
import Button from "../components/Button";
import Input from "../components/Input";
import { register } from "../services/api";
import type { Role } from "../types";

const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<Role>("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Mật khẩu không khớp!");
      return;
    }

    setIsLoading(true);

    try {
      const data = await register({
        fullName,
        email,
        password,
        role,
      });

      const userRole = data?.role?.toLowerCase();
      if (userRole === "student") {
        navigate("/student");
      } else if (userRole === "teacher") {
        navigate("/teacher");
      } else {
        if (role === "student") {
          navigate("/student");
        } else {
          navigate("/teacher");
        }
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
      title="Tạo tài khoản"
      subtitle="Nhanh chóng và dễ dàng, hãy bắt đầu ngay."
      footerText="Đã có tài khoản?"
      footerLinkText="Đăng nhập"
      footerTo="/login"
    >
      <AuthRoleSwitcher
        role={role}
        setRole={setRole}
        studentText="Tôi là Học sinh"
        teacherText="Tôi là Giáo viên"
      />

      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <Input
          id="fullName"
          label="Họ và tên"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          variant="dark"
          autoComplete="name"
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

        <div className="pt-2">
          <Button
            type="submit"
            className="w-full justify-center py-3"
            disabled={isLoading}
          >
            {isLoading ? "Đang tạo tài khoản..." : "Đăng ký"}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
