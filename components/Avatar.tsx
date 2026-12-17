interface AvatarProps {
  name: string;
  image?: string | null;
  role?: string;
  className?: string;
}

const tones: Record<string, string> = {
  ADMIN: "bg-[#4338ca]",
  TEACHER: "bg-[#0284c7]",
};

// Chữ đầu của từ đầu và từ cuối: "Nguyễn Minh Anh" → "NA".
const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => word.charAt(0)).join("").toLocaleUpperCase("vi") || "?";
};

// Tự vẽ chữ cái đầu tên: không gửi tên người dùng sang dịch vụ avatar bên ngoài.
const Avatar = ({ name, image, role, className = "h-12 w-12 rounded-2xl text-lg" }: AvatarProps) => image ? (
  <img className={`shrink-0 object-cover ${className}`} src={image} alt="" />
) : (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center text-white ${tones[role ?? ""] ?? "bg-[#059669]"} ${className}`}>{initials(name)}</span>
);

export default Avatar;
