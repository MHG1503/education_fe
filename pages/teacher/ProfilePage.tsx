import React, { useState, useEffect } from "react";
import { Skeleton } from "antd";
import ProfileCard from "../../components/profile/ProfileCard";
import Card from "../../components/Card";
import type { UserProfile } from "../../types";
import apiService from "../../services/api";
import SecurityForm from "../../components/profile/SecurityForm";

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

  if (isLoading) {
    return (
      <Card>
        <Skeleton active avatar paragraph={{ rows: 5 }} />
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
          avatarUrl={user.image}
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 content-start gap-6 lg:col-span-2">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b border-slate-200 pb-3 mb-4">
            Thông tin cá nhân
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-slate-600">
                Họ và tên
              </p>
              <p className="mt-1 text-slate-900">
                {user.fullname || "Chưa cập nhật"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">
                Tên đăng nhập
              </p>
              <p className="mt-1 text-slate-900">{user.username}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">
                Email
              </p>
              <p className="mt-1 text-slate-900">{user.email}</p>
            </div>
          </div>
        </Card>
        <Card>
          <h3 className="mb-2 text-xl font-bold text-slate-800">Bảo mật tài khoản</h3>
          <p className="mb-5 text-sm text-slate-500">
            Đổi mật khẩu định kỳ để bảo vệ dữ liệu lớp học và đề thi của bạn.
          </p>
          <SecurityForm />
        </Card>
      </div>
    </div>
  );
};

export default TeacherProfilePage;
