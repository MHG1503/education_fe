import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { UserProfile, ExamResult, PagedResponse } from "../../types";
import ResultDetailModal from "../../components/modals/ResultDetailModal";

const UserDetailPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const numericUserId = Number(userId);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [resultsPage, setResultsPage] =
    useState<PagedResponse<ExamResult> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);

  const fetchUser = useCallback(async () => {
    if (isNaN(numericUserId)) return;
    try {
      const userResponse = await apiService.user.getList({
        id: userId,
        pageSize: 1,
      });
      if (userResponse.content.length > 0) {
        setUser(userResponse.content[0]);
      } else {
        throw new Error("Không tìm thấy người dùng.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Lỗi tải thông tin người dùng."
      );
    }
  }, [userId, numericUserId]);

  const fetchResults = useCallback(
    async (page: number) => {
      if (isNaN(numericUserId)) return;
      try {
        setIsLoading(true);
        const resultsResponse = await apiService.exam_results.getList(
          page,
          10,
          numericUserId
        );
        setResultsPage(resultsResponse);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Lỗi tải lịch sử bài thi."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [numericUserId]
  );

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    fetchResults(currentPage);
  }, [currentPage, fetchResults]);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (resultsPage?.totalPages ?? 1)) {
      setCurrentPage(newPage);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Chưa hoàn thành";
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderResults = () => {
    if (isLoading)
      return (
        <p className="text-center text-slate-500 py-8">Đang tải kết quả...</p>
      );
    if (!resultsPage || resultsPage.content.length === 0) {
      return (
        <p className="text-center text-slate-500 py-8">
          Người dùng này chưa hoàn thành bài thi nào.
        </p>
      );
    }
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Bài thi
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Điểm số
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
              >
                Ngày hoàn thành
              </th>
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Hành động</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {resultsPage.content.map((result) => (
              <tr key={result.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-slate-900">
                    {result.exam.title}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {result.score} / 10
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                  {formatDate(result.finishedAt)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Button
                    variant="light"
                    size="sm"
                    onClick={() => setSelectedResult(result)}
                  >
                    Xem chi tiết
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPagination = () => {
    if (!resultsPage || resultsPage.totalPages <= 1) return null;
    return (
      <div className="mt-4 flex justify-between items-center">
        <Button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          variant="light"
          size="sm"
        >
          Trang trước
        </Button>
        <span className="text-sm text-slate-600">
          Trang {currentPage} / {resultsPage.totalPages}
        </span>
        <Button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === resultsPage.totalPages}
          variant="light"
          size="sm"
        >
          Trang sau
        </Button>
      </div>
    );
  };

  if (error && !user)
    return (
      <Card>
        <p className="text-red-500">Lỗi: {error}</p>
      </Card>
    );

  return (
    <>
      <div className="space-y-6">
        <nav className="text-sm text-slate-500">
          <Link to="/teacher/users" className="hover:underline">
            Quản lý Người dùng
          </Link>{" "}
          &gt; <span>{user?.username || "Chi tiết"}</span>
        </nav>
        {user ? (
          <Card>
            <div className="flex items-center space-x-4">
              <img
                className="h-20 w-20 rounded-full"
                src={
                  user.image ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user.fullname || user.username
                  )}&background=${
                    user.role === "ADMIN" ? "4338ca" : "0284c7"
                  }&color=fff&size=128`
                }
                alt="Avatar"
              />
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {user.fullname || user.username}
                </h2>
                <p className="text-slate-500">{user.email}</p>
                <p className="text-sm text-slate-500">
                  Vai trò: {user.role === "ADMIN" ? "Giáo viên" : "Học sinh"}
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <Card>
            <p>Đang tải thông tin người dùng...</p>
          </Card>
        )}
        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-4">
            Lịch sử làm bài
          </h3>
          {error && (
            <p className="text-center text-red-500 py-8">Lỗi: {error}</p>
          )}
          {!error && renderResults()}
          {!error && renderPagination()}
        </Card>
      </div>
      {selectedResult && (
        <ResultDetailModal
          isAdminView={true}
          userId={numericUserId}
          examId={selectedResult.exam.id}
          onClose={() => setSelectedResult(null)}
        />
      )}
    </>
  );
};
export default UserDetailPage;
