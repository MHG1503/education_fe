import React, { useState, useEffect } from "react";
import ProfileCard from "../../components/profile/ProfileCard";
import Card from "../../components/Card";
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
            user.image ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              user.fullname || user.username
            )}&background=4338ca&color=fff&size=150`
          }
        />
      </div>

      <div className="lg:col-span-2 space-y-6">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">
            Thông tin cá nhân
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Họ và tên
              </label>
              <p className="mt-1 text-slate-900">
                {user.fullname || "Chưa cập nhật"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Tên đăng nhập
              </label>
              <p className="mt-1 text-slate-900">{user.username}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600">
                Email
              </label>
              <p className="mt-1 text-slate-900">{user.email}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeacherProfilePage;
