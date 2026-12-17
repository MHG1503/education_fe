import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import Button from "../components/Button";
import Input from "../components/Input";
import apiService from "../services/api";
import { Alert, App } from "antd";
import { CheckCircleFilled, CopyOutlined, LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";

const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [studentCode, setStudentCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { message } = App.useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStudentCode(null);

    if (password !== confirmPassword) {
      setError("Mật khẩu không khớp!");
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.auth.register({
        username,
        fullName,
        email,
        password,
      });
      setStudentCode(response.studentCode || null);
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

  if (studentCode) {
    return (
      <AuthLayout
        title="Tài khoản đã sẵn sàng"
        subtitle="Lưu mã học sinh và gửi cho giáo viên để được thêm vào lớp."
        footerText=""
        footerLinkText=""
        footerTo="/login"
      >
        <div className="space-y-5 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-3xl text-emerald-600"><CheckCircleFilled /></span>
          <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">
            <p className="text-sm font-semibold text-slate-600">Mã học sinh của bạn</p>
            <p className="mt-2 break-all font-mono text-3xl font-black tracking-wider text-blue-700">{studentCode}</p>
            <Button
              variant="light"
              className="mt-4"
              onClick={() => void navigator.clipboard.writeText(studentCode).then(() => message.success("Đã sao chép mã học sinh."))}
            >
              <CopyOutlined /> Sao chép mã
            </Button>
          </div>
          <Alert showIcon type="info" message="Bạn có thể học tự do ngay" description="Sau khi đăng nhập, vào Khám phá đề để làm đề công khai. Bạn có thể gửi mã này cho giáo viên nếu muốn nhận đề riêng của lớp." />
          <Button className="h-12! w-full text-base!" onClick={() => navigate("/login")}>Đến trang đăng nhập</Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Tạo tài khoản Học sinh"
      subtitle="Bắt đầu hành trình học tập của bạn ngay hôm nay."
      footerText="Đã có tài khoản?"
      footerLinkText="Đăng nhập"
      footerTo="/login"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="fullName"
          label="Họ và tên"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          placeholder="Nguyễn Minh Anh"
          prefix={<UserOutlined className="text-slate-400!" />}
          autoComplete="name"
        />
        <Input
          id="username"
          label="Tên đăng nhập"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          placeholder="Chọn tên đăng nhập"
          prefix={<UserOutlined className="text-slate-400!" />}
          autoComplete="username"
        />

        <Input
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
          prefix={<MailOutlined className="text-slate-400!" />}
          autoComplete="email"
        />

        <Input
          id="password"
          label="Mật khẩu"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          placeholder="Tối thiểu 8 ký tự"
          prefix={<LockOutlined className="text-slate-400!" />}
          autoComplete="new-password"
        />
        <Input
          id="confirmPassword"
          label="Xác nhận Mật khẩu"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          placeholder="Nhập lại mật khẩu"
          prefix={<LockOutlined className="text-slate-400!" />}
          autoComplete="new-password"
        />

        {error && <Alert type="error" showIcon message={error} />}
        <div className="pt-2">
          <Button
            type="submit"
            className="h-12! w-full text-base!"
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
