import React, { useState, useEffect } from "react";
import ProfileCard from "../../components/profile/ProfileCard";
import SecurityForm from "../../components/profile/SecurityForm";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";
import type { UserProfile } from "../../types";
import apiService from "../../services/api";

const TeacherProfilePage: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const profileData = await apiService.user.getProfile();
        setUser(profileData);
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

  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Chức năng cập nhật thông tin đang được phát triển!");
  };

  if (isLoading) {
    return (
      <Card>
        <p>Đang tải thông tin hồ sơ...</p>
      </Card>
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <ProfileCard
          name={user.fullname || user.username}
          email={user.email}
          avatarUrl={
            user.image || `https://i.pravatar.cc/150?u=teacher-${user.username}`
          }
        />
      </div>

      <div className="lg:col-span-2 space-y-6">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">
            Thông tin cá nhân
          </h3>
          <form onSubmit={handleSubmitInfo} className="space-y-4">
            <Input
              type="text"
              id="fullname"
              label="Họ và tên"
              value={user.fullname || ""}
              readOnly
              placeholder="Chưa cập nhật"
            />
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
            />
            <Input
              type="text"
              id="specialization"
              label="Chuyên môn"
              placeholder="Chưa cập nhật"
            />
            <Input
              type="text"
              id="school"
              label="Trường công tác"
              placeholder="Chưa cập nhật"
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
