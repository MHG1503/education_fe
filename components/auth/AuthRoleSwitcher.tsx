import React from "react";
import type { Role } from "../../types";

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
        // FIX: Corrected role from 'student' to 'USER' to match the `Role` type ('USER' | 'ADMIN').
        onClick={() => setRole("USER")}
        className={`px-6 py-3 text-lg font-medium transition-colors duration-300 ${
          role === "USER"
            ? "border-b-2 border-sky-400 text-sky-300"
            : "text-gray-300 hover:text-white"
        }`}
      >
        {studentText}
      </button>
      <button
        // FIX: Corrected role from 'teacher' to 'ADMIN' to match the `Role` type ('USER' | 'ADMIN').
        onClick={() => setRole("ADMIN")}
        className={`px-6 py-3 text-lg font-medium transition-colors duration-300 ${
          role === "ADMIN"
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
