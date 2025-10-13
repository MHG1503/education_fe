import React from "react";

type Role = "student" | "teacher";

interface AuthRoleSwitcherProps {
  role: Role;
  setRole: (role: Role) => void;
  studentText?: string;
  teacherText?: string;
}

const AuthRoleSwitcher: React.FC<AuthRoleSwitcherProps> = ({
  role,
  setRole,
  studentText = "Học sinh",
  teacherText = "Giáo viên",
}) => {
  return (
    <div className="flex justify-center border-b border-white/20">
      <button
        onClick={() => setRole("student")}
        className={`px-6 py-3 text-lg font-medium transition-colors duration-300 ${
          role === "student"
            ? "border-b-2 border-sky-400 text-sky-300"
            : "text-gray-300 hover:text-white"
        }`}
      >
        {studentText}
      </button>
      <button
        onClick={() => setRole("teacher")}
        className={`px-6 py-3 text-lg font-medium transition-colors duration-300 ${
          role === "teacher"
            ? "border-b-2 border-sky-400 text-sky-300"
            : "text-gray-300 hover:text-white"
        }`}
      >
        {teacherText}
      </button>
    </div>
  );
};

export default AuthRoleSwitcher;
