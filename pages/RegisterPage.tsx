import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import AuthRoleSwitcher from "../components/auth/AuthRoleSwitcher";
import Button from "../components/Button";
import Input from "../components/Input";

type Role = "student" | "teacher";

const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<Role>("student");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Mật khẩu không khớp!");
      return;
    }
    // Fake registration logic
    if (role === "student") {
      navigate("/student");
    } else {
      navigate("/teacher");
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
        />

        <Input
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          variant="dark"
        />

        <Input
          id="password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          variant="dark"
        />
        <Input
          id="confirmPassword"
          label="Xác nhận Mật khẩu"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          variant="dark"
        />

        <div className="pt-2">
          <Button type="submit" className="w-full justify-center py-3">
            Đăng ký
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
