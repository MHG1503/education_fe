import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import AuthRoleSwitcher from "../components/auth/AuthRoleSwitcher";
import Button from "../components/Button";
import Input from "../components/Input";

type Role = "student" | "teacher";

const LoginPage: React.FC = () => {
  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Fake login logic
    if (role === "student") {
      navigate("/student");
    } else {
      navigate("/teacher");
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
      <AuthRoleSwitcher role={role} setRole={setRole} />

      <form onSubmit={handleSubmit} className="space-y-6 pt-4">
        <Input
          id="email"
          label="Email hoặc Tên đăng nhập"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          variant="dark"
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
          />
        </div>

        <div>
          <Button type="submit" className="w-full justify-center py-3">
            Đăng nhập
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
