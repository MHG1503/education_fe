import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type { ExamResult } from "../../types";

interface DashboardStats {
  classes: number;
  exams: number;
  submissions: number;
  users: number;
}

const StatCard: React.FC<{
  title: string;
  value: number;
  isLoading: boolean;
}> = ({ title, value, isLoading }) => (
  <Card>
    <h3 className="text-lg font-semibold text-slate-600">{title}</h3>
    {isLoading ? (
      <div className="mt-2 h-9 w-1/3 bg-slate-200 animate-pulse rounded-md"></div>
    ) : (
      <p className="text-3xl font-bold text-sky-600 mt-2">
        {value.toLocaleString("vi-VN")}
      </p>
    )}
  </Card>
);

const TeacherDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    classes: 0,
    exams: 0,
    submissions: 0,
    users: 0,
  });
  const [recentResults, setRecentResults] = useState<ExamResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        const [
          gradesResponse,
          examsResponse,
          resultsResponse,
          usersResponse,
          recentResultsResponse,
        ] = await Promise.all([
          apiService.grades.getList(1, 1),
          apiService.exams.getList(1, 1),
          apiService.exam_results.getList(1, 1),
          apiService.user.getList({ pageNum: 1, pageSize: 1 }),
          apiService.exam_results.getList(1, 5), // Fetch 5 most recent results
        ]);

        setStats({
          classes: gradesResponse.totalElements,
          exams: examsResponse.totalElements,
          submissions: resultsResponse.totalElements,
          users: usersResponse.totalElements,
        });

        setRecentResults(recentResultsResponse.content);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Đã xảy ra lỗi không xác định khi tải dữ liệu.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (error) {
    return (
      <Card>
        <h3 className="text-xl font-bold text-red-600">Lỗi</h3>
        <p className="text-slate-600">{error}</p>
      </Card>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">
        Bảng điều khiển
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Lớp học quản lý"
          value={stats.classes}
          isLoading={isLoading}
        />
        <StatCard
          title="Đề thi đã tạo"
          value={stats.exams}
          isLoading={isLoading}
        />
        <StatCard
          title="Lượt làm bài"
          value={stats.submissions}
          isLoading={isLoading}
        />
        <StatCard
          title="Tổng số người dùng"
          value={stats.users}
          isLoading={isLoading}
        />
      </div>
      <div className="mt-8">
        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-4">
            Hoạt động gần đây
          </h3>
          {isLoading ? (
            <p className="text-slate-500">Đang tải hoạt động...</p>
          ) : recentResults.length > 0 ? (
            <div className="divide-y divide-slate-200">
              {recentResults.map((result) => (
                <div
                  key={result.id}
                  className="py-3 flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm text-slate-800">
                      <span className="font-semibold">
                        {result.user?.username || "N/A"}
                      </span>{" "}
                      đã hoàn thành bài thi{" "}
                      <span className="font-semibold">{result.exam.title}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(result.finishedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">
                      Điểm: {result.score}
                    </p>
                    <Link
                      to={`/teacher/users/${result.user.id}`}
                      className="text-xs text-sky-600 hover:underline"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">Chưa có hoạt động nào.</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default TeacherDashboard;
