import React, { useState, useEffect } from "react";
import ProfileCard from "../../components/profile/ProfileCard";
import SecurityForm from "../../components/profile/SecurityForm";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";

// Nếu chưa có types, ta định nghĩa tạm tại đây (để không lỗi TypeScript)
interface User {
  username: string;
  email?: string;
  school?: string;
  className?: string;
}

const StudentProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // dữ liệu tạm (mock)
      setUser({
        username: "student01",
        email: "student01@email.com",
        school: "THPT Nguyễn Huệ",
        className: "12A1",
      });
    }
  }, []);

  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thông tin đã được cập nhật!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Cột trái - Thông tin cơ bản */}
      <div className="lg:col-span-1">
        <ProfileCard
          name={user?.username || "Student"}
          email={user?.email || "student@email.com"}
          avatarUrl={`https://i.pravatar.cc/150?u=${
            user?.username || "student"
          }`}
        />
      </div>

      {/* Cột phải - Form cập nhật */}
      <div className="lg:col-span-2 space-y-6">
        {/* Form thông tin cá nhân */}
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">
            Thông tin cá nhân
          </h3>
          <form onSubmit={handleSubmitInfo} className="space-y-4">
            <Input
              type="text"
              id="username"
              label="Tên đăng nhập"
              value={user?.username || ""}
              disabled
            />
            <Input
              type="email"
              id="email"
              label="Email"
              value={user?.email || ""}
              disabled
              readOnly
            />
            <Input
              type="text"
              id="school"
              label="Trường học"
              value={user?.school || ""}
              placeholder="Chưa cập nhật"
            />
            <Input
              type="text"
              id="class"
              label="Lớp"
              value={user?.className || ""}
              placeholder="Chưa cập nhật"
            />
            <div className="text-right">
              <Button type="submit" size="sm">
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </Card>

        {/* Form bảo mật */}
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">
            Bảo mật
          </h3>
          <SecurityForm />
        </Card>
      </div>
    </div>
  );
};

export default StudentProfilePage;
