import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { getExams, getUserExamResults } from "../../services/api";
import type { Exam, ExamResult } from "../../types";

interface DisplayExam extends Exam {
  status: "completed" | "available" | "locked";
  score?: number;
}

const StudentDashboard: React.FC = () => {
  const [displayExams, setDisplayExams] = useState<DisplayExam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const [examsResponse, resultsResponse] = await Promise.all([
          getExams(1, 20),
          getUserExamResults(1, 100),
        ]);

        const availableExams = examsResponse.content;
        const userResults = resultsResponse.content;

        const resultsMap = new Map<number, ExamResult>();
        userResults.forEach((result) => {
          resultsMap.set(result.exam.id, result);
        });

        const examsWithStatus: DisplayExam[] = availableExams.map((exam) => {
          const result = resultsMap.get(exam.id);
          if (result) {
            return {
              ...exam,
              status: "completed",
              score: result.score,
            };
          }
          return {
            ...exam,
            status: "available",
          };
        });

        setDisplayExams(examsWithStatus);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Đã xảy ra lỗi không xác định.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const renderExamItem = (exam: DisplayExam) => {
    let statusNode: React.ReactNode;
    switch (exam.status) {
      case "completed":
        statusNode = (
          <>
            <p className="text-sm text-green-600">
              Đã hoàn thành - Điểm: {exam.score}
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="rounded-full px-5 font-medium bg-slate-500 hover:bg-slate-600"
            >
              Xem lại
            </Button>
          </>
        );
        break;
      case "available":
        statusNode = (
          <>
            <p className="text-sm text-slate-500">
              Thời gian: {exam.duration} phút
            </p>
            <Button
              as={Link}
              to={`/student/quiz/${exam.id}`}
              size="sm"
              className="rounded-full px-5 font-medium"
            >
              Làm bài
            </Button>
          </>
        );
        break;
      case "locked":
        statusNode = (
          <>
            <p className="text-sm text-slate-500">Chưa tới giờ làm bài</p>
            <Button
              size="sm"
              disabled
              className="rounded-full px-5 font-medium bg-gray-400 text-white"
            >
              Chưa mở
            </Button>
          </>
        );
        break;
    }

    return (
      <div
        key={exam.id}
        className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${
          exam.status === "completed" ? "bg-green-50" : "hover:bg-slate-50"
        }`}
      >
        <div>
          <h4 className="font-bold text-slate-700">{exam.title}</h4>
          <p className="text-sm text-slate-500">{exam.description}</p>
        </div>
        <div className="text-right space-y-1">{statusNode}</div>
      </div>
    );
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <p className="text-center text-slate-500">
          Đang tải danh sách bài kiểm tra...
        </p>
      );
    }
    if (error) {
      return <p className="text-center text-red-500">Lỗi: {error}</p>;
    }
    if (displayExams.length === 0) {
      return (
        <p className="text-center text-slate-500">
          Hiện tại chưa có bài kiểm tra nào được giao.
        </p>
      );
    }
    return <div className="space-y-4">{displayExams.map(renderExamItem)}</div>;
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">
        Bài kiểm tra của bạn
      </h2>
      <Card>
        <h3 className="text-xl font-bold text-slate-800 mb-4">
          Danh sách bài kiểm tra
        </h3>
        {renderContent()}
      </Card>
    </div>
  );
};

export default StudentDashboard;
