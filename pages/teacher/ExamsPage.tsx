import React from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";

const subjects = [
  {
    name: "Toán học",
    slug: "toan-hoc",
    questionCount: 152,
    icon: (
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
          d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
    color: "text-sky-600",
  },
  {
    name: "Vật Lý",
    slug: "vat-ly",
    questionCount: 89,
    icon: (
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
          d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"
        />
      </svg>
    ),
    color: "text-red-600",
  },
  {
    name: "Hóa học",
    slug: "hoa-hoc",
    questionCount: 110,
    icon: (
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
          d="M14.25 10.25h-4.5m4.5 4.5h-4.5m4.5 4.5h-4.5m0-13.5h4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    color: "text-green-600",
  },
  {
    name: "Sinh học",
    slug: "sinh-hoc",
    questionCount: 75,
    icon: (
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
          d="M6 12L2 8.535V6.5a1 1 0 011-1h1.07c.468 0 .914.195 1.24.522l3.36 3.36a1 1 0 001.414 0l3.36-3.36c.326-.327.772-.522 1.24-.522H19a1 1 0 011 1v2.036L18 12m-6 0v6.5a1 1 0 01-1 1h-2a1 1 0 01-1-1V12"
        />
      </svg>
    ),
    color: "text-yellow-600",
  },
  {
    name: "Tiếng Anh",
    slug: "tieng-anh",
    questionCount: 230,
    icon: (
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
          d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.006 3 11.55c0 4.556 4.03 8.25 9 8.25z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 20.25c-.265 0-.525-.018-.78-.052M3.75 11.55c0-.265.018-.525.052-.78m16.446 1.56c.034-.255.052-.515.052-.78 0-4.556-4.03-8.25-9-8.25S3 7.006 3 11.55m18 0c0 .265-.018.525-.052.78"
        />
      </svg>
    ),
    color: "text-purple-600",
  },
  {
    name: "Lịch sử & Địa lý",
    slug: "lich-su-dia-ly",
    questionCount: 95,
    icon: (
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
          d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12.001c0-2.482-1.002-4.723-2.617-6.38"
        />
      </svg>
    ),
    color: "text-orange-600",
  },
];

const ExamsPage: React.FC = () => {
  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">Chọn môn học</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subject) => (
          <Link
            to={`/teacher/exams/${subject.slug}`}
            key={subject.slug}
            className="group block"
          >
            <Card className="hover:shadow-xl hover:-translate-y-1.5 transition-transform duration-300 h-full flex flex-col justify-between">
              <div>
                <div className={`mb-4 ${subject.color}`}>{subject.icon}</div>
                <h3 className="text-xl font-bold text-slate-800">
                  {subject.name}
                </h3>
                <p className="text-slate-500">
                  {subject.questionCount} câu hỏi
                </p>
              </div>
              <div className="mt-4 flex items-center text-sky-600 font-semibold text-sm">
                <span>Quản lý câu hỏi</span>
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
              </div>
            </Card>
          </Link>
        ))}
        <Card className="border-2 border-dashed border-slate-300 hover:border-sky-500 hover:text-sky-600 transition-colors flex flex-col items-center justify-center text-slate-500 cursor-pointer">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10 mb-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="font-bold">Thêm môn học mới</h3>
        </Card>
      </div>
    </div>
  );
};

export default ExamsPage;
