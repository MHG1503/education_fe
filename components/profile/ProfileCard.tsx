import React from "react";
import Card from "../Card";
import Button from "../Button";

interface ProfileCardProps {
  name: string;
  email: string;
  avatarUrl: string;
}

const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  email,
  avatarUrl,
}) => {
  return (
    <Card className="text-center">
      <img
        className="w-32 h-32 rounded-full mx-auto mb-4 object-cover ring-4 ring-sky-200 grayscale"
        src={avatarUrl}
        alt={`${name}'s Avatar`}
      />
      <h3 className="text-2xl font-bold text-slate-800">{name}</h3>
      <p className="text-slate-500">{email}</p>
      <div className="mt-6">
        <Button variant="light" className="w-full font-semibold">
          Cập nhật ảnh đại diện
        </Button>
      </div>
    </Card>
  );
};

export default ProfileCard;
