import React from "react";
import Input from "../Input";
import Button from "../Button";

const SecurityForm: React.FC = () => {
  const handleSubmitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle password change logic
    alert("Mật khẩu đã được thay đổi!");
  };

  return (
    <form onSubmit={handleSubmitPassword} className="space-y-4">
      <Input type="password" id="currentPassword" label="Mật khẩu hiện tại" />
      <Input type="password" id="newPassword" label="Mật khẩu mới" />
      <Input
        type="password"
        id="confirmPassword"
        label="Xác nhận mật khẩu mới"
      />
      <div className="text-right">
        <Button type="submit" variant="secondary" size="sm">
          Đổi mật khẩu
        </Button>
      </div>
    </form>
  );
};

export default SecurityForm;
