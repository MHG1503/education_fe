import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import { getSubjects } from "../../services/api";
import type { Subject } from "../../types";

const subjectIcons: Record<string, React.ReactNode> = {
  default: (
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
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
  "toán học": (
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
  "vật lý": (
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
  "hóa học": (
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
};

const subjectColors: Record<string, string> = {
  default: "text-slate-600",
  "toán học": "text-sky-600",
  "vật lý": "text-red-600",
  "hóa học": "text-green-600",
};

const ExamsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setIsLoading(true);
        const response = await getSubjects(0, 50); // Fetch up to 50 subjects
        setSubjects(response.content);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  if (isLoading) {
    return <div>Đang tải danh sách môn học...</div>;
  }

  if (error) {
    return <div className="text-red-500">Lỗi: {error}</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">Chọn môn học</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subject) => {
          const subjectNameLower = subject.name.toLowerCase();
          const icon = subjectIcons[subjectNameLower] || subjectIcons.default;
          const color =
            subjectColors[subjectNameLower] || subjectColors.default;

          return (
            <Link
              to={`/teacher/exams/${subject.id}`}
              key={subject.id}
              className="group block"
            >
              <Card className="hover:shadow-xl hover:-translate-y-1.5 transition-transform duration-300 h-full flex flex-col justify-between">
                <div>
                  <div className={`mb-4 ${color}`}>{icon}</div>
                  <h3 className="text-xl font-bold text-slate-800">
                    {subject.name}
                  </h3>
                  {/* API doesn't provide question count per subject on this endpoint */}
                  {/* <p className="text-slate-500">{subject.questionCount} câu hỏi</p> */}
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
          );
        })}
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
