import React from "react";
import ProfileCard from "../../components/profile/ProfileCard";
import SecurityForm from "../../components/profile/SecurityForm";
import Card from "../../components/Card";
import Input from "../../components/Input";
import Button from "../../components/Button";

const TeacherProfilePage: React.FC = () => {
  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle info update logic
    alert("Thông tin đã được cập nhật!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Profile Card */}
      <div className="lg:col-span-1">
        <ProfileCard
          name="Thầy ABC"
          email="teacher@example.com"
          avatarUrl="https://i.pravatar.cc/150?u=teacher"
        />
      </div>

      {/* Right Column - Forms */}
      <div className="lg:col-span-2 space-y-6">
        {/* Personal Information Form */}
        <Card>
          <h3 className="text-xl font-bold text-slate-800 border-b pb-3 mb-4">
            Thông tin cá nhân
          </h3>
          <form onSubmit={handleSubmitInfo} className="space-y-4">
            <Input
              type="text"
              id="fullName"
              label="Họ và tên"
              defaultValue="Thầy ABC"
            />
            <Input
              type="email"
              id="email"
              label="Email"
              defaultValue="teacher@example.com"
              disabled
            />
            <Input
              type="text"
              id="specialization"
              label="Chuyên môn"
              defaultValue="Toán học"
            />
            <Input
              type="text"
              id="school"
              label="Trường công tác"
              defaultValue="THCS Chu Văn An"
            />
            <div className="text-right">
              <Button type="submit" size="sm">
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </Card>

        {/* Security Form */}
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
