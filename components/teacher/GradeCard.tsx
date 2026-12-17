import React from "react";
import Card from "../Card";
import { Link } from "react-router-dom";
import type { Grade } from "../../types";

interface GradeCardProps {
  grade: Grade;
  classCount: number;
  studentCount: number;
  onEdit: (grade: Grade) => void;
  onDelete: (gradeId: number) => void;
}

const GradeCard: React.FC<GradeCardProps> = ({ grade, classCount, studentCount, onEdit, onDelete }) => {
  return (
    <Card className="group relative hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 h-full flex flex-col p-0 overflow-hidden min-h-[180px]">
      <div className="absolute top-3 right-3 z-10 flex items-center space-x-1 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
        <button
          type="button"
          aria-label={`Sửa ${grade.gradeName}`}
          onClick={() => onEdit(grade)}
          className="p-2 text-slate-700 bg-white/90 shadow-sm backdrop-blur-sm hover:text-sky-600 rounded-full hover:bg-white transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label={`Xóa ${grade.gradeName}`}
          onClick={() => onDelete(grade.id)}
          className="p-2 text-slate-700 bg-white/90 shadow-sm backdrop-blur-sm hover:text-red-600 rounded-full hover:bg-white transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 text-center">
        {grade.imageUrl ? (
          <img
            src={grade.imageUrl}
            alt={grade.gradeName ?? "Grade Image"}
            className="w-20 h-20 object-cover rounded-full mb-4"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
        )}
        <h3 className="text-xl font-bold text-slate-800">{grade.gradeName}</h3>
        <p className="text-sm text-slate-500">
          <span className="block">{grade.educationLevelName || "Chưa phân cấp"}</span>{classCount} lớp · {studentCount} học sinh
        </p>
        <Link to={`/teacher/classes?grade=${grade.id}`} className="text-sm font-semibold text-blue-600! hover:text-blue-800!">Xem các lớp →</Link>
      </div>
    </Card>
  );
};

export default GradeCard;
