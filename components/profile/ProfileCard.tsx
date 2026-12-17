import React from "react";
import Card from "../Card";

interface ProfileCardProps {
  name: string;
  email: string;
  avatarUrl?: string | null;
}

const ProfileCard: React.FC<ProfileCardProps> = ({
  name,
  email,
  avatarUrl,
}) => {
  return (
    <Card className="text-center">
      {avatarUrl ? <img
        className="mx-auto mb-4 h-28 w-28 rounded-3xl object-cover ring-4 ring-sky-100"
        src={avatarUrl}
        alt={`Ảnh đại diện của ${name}`}
      /> : <span className="mx-auto mb-4 grid h-28 w-28 place-items-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-4xl font-black text-white shadow-xl ring-4 ring-sky-100">{name.trim().charAt(0).toLocaleUpperCase("vi")}</span>}
      <h3 className="text-2xl font-bold text-slate-800">{name}</h3>
      <p className="break-all text-slate-500">{email}</p>
      <p className="mt-5 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">Hồ sơ học tập đã xác thực</p>
    </Card>
  );
};

export default ProfileCard;
