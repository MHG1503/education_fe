import React, { useState, useEffect } from "react";
import ProfileCard from "../../components/profile/ProfileCard";
import Card from "../../components/Card";
import type { UserProfile } from "../../types";
import type { Student } from "../../types";
import apiService from "../../services/api";
import SecurityForm from "../../components/profile/SecurityForm";
import { App, Alert, Skeleton } from "antd";
import { CopyOutlined, IdcardOutlined, TeamOutlined } from "@ant-design/icons";
import Button from "../../components/Button";

const StudentProfilePage: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { message } = App.useApp();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const [profileData, studentData] = await Promise.all([apiService.user.getProfile(), apiService.students.getMe()]);
        setUser(profileData);
        setStudent(studentData);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Lỗi không xác định khi tải hồ sơ.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <Card><Skeleton active avatar paragraph={{ rows: 5 }} /></Card>
    );
  }

  if (error) {
    return (
      <Card>
        <p className="text-red-500">Lỗi: {error}</p>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <p>Không thể tải thông tin người dùng.</p>
      </Card>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1300px] grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <ProfileCard
          name={user.fullname || user.username}
          email={user.email}
          avatarUrl={user.image}
        />
      </div>
      <div className="grid min-w-0 grid-cols-1 content-start gap-6 lg:col-span-2">
        <section className={`rounded-3xl border p-6 shadow-sm ${student?.className ? "border-emerald-200 bg-gradient-to-br from-emerald-50 to-white" : "border-amber-200 bg-gradient-to-br from-amber-50 to-white"}`}>
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className={`text-xs font-extrabold uppercase tracking-[.16em] ${student?.className ? "text-emerald-700" : "text-amber-700"}`}>Thông tin học tập</p><h3 className="mt-1 text-2xl font-black text-slate-900">{student?.className ? `${student.classCode} · ${student.className}` : "Chưa được xếp lớp"}</h3></div><span className={`grid h-12 w-12 place-items-center rounded-2xl text-xl text-white ${student?.className ? "bg-emerald-600" : "bg-amber-500"}`}><TeamOutlined /></span></div>
          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold text-slate-500">Mã học sinh</p><p className="mt-1 font-mono text-xl font-black tracking-wider text-blue-700">{student?.code}</p></div>{student && <Button variant="light" onClick={() => void navigator.clipboard.writeText(student.code).then(() => message.success("Đã sao chép mã học sinh."))}><CopyOutlined /> Sao chép mã</Button>}</div>
          {student && !student.className && <Alert className="mt-4" showIcon type="info" message="Bạn có thể làm đề công khai ngay" description="Gửi mã cho giáo viên nếu bạn muốn nhận thêm đề riêng của lớp." />}
        </section>
        <Card>
          <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600"><IdcardOutlined /></span><div><h3 className="text-xl font-bold text-slate-800">Thông tin cá nhân</h3><p className="text-sm text-slate-500">Thông tin dùng để nhận diện tài khoản.</p></div></div>
          <dl className="grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Họ và tên</dt><dd className="mt-1 font-bold text-slate-900">{user.fullname || student?.fullName || "Chưa cập nhật"}</dd></div><div className="rounded-xl bg-slate-50 p-4"><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Tên đăng nhập</dt><dd className="mt-1 font-bold text-slate-900">{user.username}</dd></div><div className="rounded-xl bg-slate-50 p-4 sm:col-span-2"><dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</dt><dd className="mt-1 break-all font-bold text-slate-900">{user.email}</dd></div></dl>
        </Card>
        <Card>
          <h3 className="mb-2 text-xl font-bold text-slate-800">Bảo mật tài khoản</h3>
          <p className="mb-5 text-sm text-slate-500">
            Cập nhật mật khẩu mới và không chia sẻ mật khẩu với người khác.
          </p>
          <SecurityForm />
        </Card>
      </div>
    </div>
  );
};

export default StudentProfilePage;
