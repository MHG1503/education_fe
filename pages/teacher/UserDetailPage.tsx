import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { UserProfile, ExamResult, PagedResponse } from "../../types";
import ResultDetailModal from "../../components/modals/ResultDetailModal";
import { Input, Pagination, Select } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 10;

const roleLabels: Record<string, string> = {
  ADMIN: "Quản trị viên",
  TEACHER: "Giáo viên",
  STUDENT: "Học sinh",
};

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
  const [keyword, setKeyword] = useState("");
  const [scoreFilter, setScoreFilter] = useState<"all" | "pass" | "fail">("all");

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
    async () => {
      if (isNaN(numericUserId)) return;
      try {
        setIsLoading(true);
        const resultsResponse = await apiService.exam_results.getList(
          1,
          500,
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

  useEffect(() => { fetchResults(); }, [fetchResults]);
  useEffect(() => { setCurrentPage(1); }, [keyword, scoreFilter]);

  const filteredResults = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return (resultsPage?.content || []).filter((result) => {
      const matchesKeyword = !normalized || `${result.exam.title} ${result.exam.subjectName || ""}`.toLocaleLowerCase("vi").includes(normalized);
      const matchesScore = scoreFilter === "all" || (scoreFilter === "pass" ? result.score >= 5 : result.score < 5);
      return matchesKeyword && matchesScore;
    });
  }, [keyword, resultsPage, scoreFilter]);
  const visibleResults = filteredResults.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE))) {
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
    if (!filteredResults.length) return <p className="py-8 text-center text-slate-500">Không tìm thấy kết quả phù hợp với bộ lọc.</p>;
    return (
      <div className="responsive-table-shell">
        <table className="responsive-table w-full divide-y divide-slate-200">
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
            {visibleResults.map((result) => (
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
    if (filteredResults.length <= PAGE_SIZE) return null;
    return <div className="mt-5 flex justify-center"><Pagination current={currentPage} pageSize={PAGE_SIZE} total={filteredResults.length} showSizeChanger={false} onChange={handlePageChange} /></div>;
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
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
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
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-slate-800">
                  {user.fullname || user.username}
                </h2>
                <p className="break-all text-slate-500">{user.email}</p>
                <p className="text-sm text-slate-500">
                  Vai trò: {roleLabels[user.role] ?? "Người dùng"}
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
          <div className="mb-5 grid gap-3 rounded-2xl bg-slate-50 p-3 sm:grid-cols-[minmax(220px,1fr)_190px]">
            <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm bài thi hoặc môn học..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            <Select size="large" value={scoreFilter} onChange={setScoreFilter} options={[{ value: "all", label: "Tất cả kết quả" }, { value: "pass", label: "Đạt từ 5 điểm" }, { value: "fail", label: "Dưới 5 điểm" }]} />
          </div>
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
