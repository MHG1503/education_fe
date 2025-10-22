import React, { useState, useEffect } from "react";
import ProfileCard from "../../components/profile/ProfileCard";
import SecurityForm from "../../components/profile/SecurityForm";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";

// Tạo type tạm cho User
interface User {
  username: string;
  email: string;
  specialization: string;
  school: string;
}

const TeacherProfilePage: React.FC = () => {
  const [user, setUser] = useState<User>({
    username: "teacher123",
    email: "teacher123@email.com",
    specialization: "Toán học",
    school: "Trường THPT Chuyên Hà Nội - Amsterdam",
  });

  useEffect(() => {
    // Nếu sau này có localStorage thì vẫn lấy được
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thông tin đã được cập nhật!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Cột trái - Thông tin profile */}
      <div className="lg:col-span-1">
        <ProfileCard
          name={user.username}
          email={user.email}
          avatarUrl={`https://i.pravatar.cc/150?u=teacher-${user.username}`}
        />
      </div>

      {/* Cột phải - Form cập nhật */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">
            Thông tin cá nhân
          </h3>
          <form onSubmit={handleSubmitInfo} className="space-y-4">
            <Input
              type="text"
              id="username"
              label="Tên đăng nhập"
              value={user.username}
              disabled
            />
            <Input
              type="email"
              id="email"
              label="Email"
              value={user.email}
              disabled
              readOnly
            />
            <Input
              type="text"
              id="specialization"
              label="Chuyên môn"
              value={user.specialization}
              onChange={(e) =>
                setUser({ ...user, specialization: e.target.value })
              }
            />
            <Input
              type="text"
              id="school"
              label="Trường công tác"
              value={user.school}
              onChange={(e) => setUser({ ...user, school: e.target.value })}
            />
            <div className="text-right">
              <Button type="submit" size="sm">
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </Card>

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

export default TeacherProfilePage;
