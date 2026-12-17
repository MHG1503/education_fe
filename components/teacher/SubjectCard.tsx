import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../Card";
import type { Subject } from "../../types";

interface SubjectCardProps {
  subject: Subject;
  canManage: boolean;
  onEdit: (subject: Subject) => void;
  onDelete: (subjectId: number) => void;
}

const subjectIcons: Record<string, React.ReactNode> = {
  default: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-12 w-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
  "toán học": (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-12 w-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    </svg>
  ),
  "vật lý": (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-12 w-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"
      />
    </svg>
  ),
  "hóa học": (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-12 w-12"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.25 10.25h-4.5m4.5 4.5h-4.5m4.5 4.5h-4.5m0-13.5h4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
};

const subjectColors: Record<string, string> = {
  default: "text-slate-600",
  "toán học": "text-sky-600",
  "vật lý": "text-red-600",
  "hóa học": "text-green-600",
};

const subjectArtwork: Record<string, { symbol: string; caption: string; gradient: string }> = {
  "toán học": { symbol: "∑", caption: "Số học · Hình học", gradient: "from-blue-600 to-cyan-400" },
  "ngữ văn": { symbol: "Aa", caption: "Đọc hiểu · Nghị luận", gradient: "from-rose-600 to-orange-400" },
  "tiếng anh": { symbol: "EN", caption: "Vocabulary · Grammar", gradient: "from-indigo-600 to-violet-400" },
  "vật lý": { symbol: "⚡", caption: "Cơ · Điện · Quang", gradient: "from-amber-500 to-orange-500" },
  "hóa học": { symbol: "⚗", caption: "Nguyên tố · Phản ứng", gradient: "from-emerald-600 to-teal-400" },
  "sinh học": { symbol: "DNA", caption: "Tế bào · Di truyền", gradient: "from-green-600 to-lime-400" },
  "lịch sử": { symbol: "⌛", caption: "Dòng thời gian", gradient: "from-amber-700 to-yellow-500" },
  "địa lý": { symbol: "◎", caption: "Tự nhiên · Kinh tế", gradient: "from-sky-600 to-emerald-400" },
  "giáo dục kinh tế và pháp luật": { symbol: "⚖", caption: "Kinh tế · Pháp luật", gradient: "from-slate-700 to-blue-500" },
  "tin học": { symbol: "</>", caption: "Máy tính · Lập trình", gradient: "from-violet-700 to-fuchsia-500" },
  "công nghệ": { symbol: "⚙", caption: "Kỹ thuật · Sản xuất", gradient: "from-zinc-700 to-slate-400" },
  "giáo dục thể chất": { symbol: "★", caption: "Sức khỏe · Vận động", gradient: "from-red-600 to-rose-400" },
};

const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  canManage,
  onEdit,
  onDelete,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const subjectNameLower = (subject.subjectName || "").trim().toLowerCase();
  const icon = subjectIcons[subjectNameLower] || subjectIcons.default;
  const color = subjectColors[subjectNameLower] || subjectColors.default;
  const artwork = subjectArtwork[subjectNameLower];

  useEffect(() => setImageFailed(false), [subject.imageUrl]);

  return (
    <Card className="group relative hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 h-full flex flex-col p-0 overflow-hidden">
      {canManage && <div className="absolute top-3 right-3 z-10 flex items-center space-x-1 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
        <button
          type="button"
          aria-label={`Sửa môn ${subject.subjectName}`}
          onClick={() => onEdit(subject)}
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
          aria-label={`Xóa môn ${subject.subjectName}`}
          onClick={() => onDelete(subject.id)}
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
      </div>}

      <Link to={`/teacher/exams/${subject.id}`} className="block" tabIndex={-1} aria-hidden="true">
        <div className="h-40 bg-slate-100 flex items-center justify-center overflow-hidden">
          {subject.imageUrl && !imageFailed ? (
            <img
              src={subject.imageUrl}
              alt={subject.subjectName}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageFailed(true)}
            />
          ) : artwork ? (
            <div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${artwork.gradient} text-white`} role="img" aria-label={`Minh họa môn ${subject.subjectName}`}>
              <span className="text-4xl font-black drop-shadow-sm">{artwork.symbol}</span>
              <span className="mt-2 text-xs font-semibold tracking-wide text-white/85">{artwork.caption}</span>
            </div>
          ) : (
            <div className={`p-6 ${color}`}>{icon}</div>
          )}
        </div>
      </Link>

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-800">
            {subject.subjectName}
          </h3>
        </div>
        <div className="mt-4">
          <Link
            to={`/teacher/exams/${subject.id}`}
            className="flex items-center text-sky-700! font-semibold text-sm"
          >
            <span>Mở kho câu hỏi</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 8l4 4m0 0l-4 4m4-4H3"
              />
            </svg>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default SubjectCard;
