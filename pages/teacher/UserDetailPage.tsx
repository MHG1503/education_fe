import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import apiService from "../../services/api";
import { formatScore, matchesScoreFilter } from "../../services/examResult";
import type { UserProfile, ExamResult, PagedResponse } from "../../types";
import ResultDetailModal from "../../components/modals/ResultDetailModal";
import { Alert, Empty, Input, Pagination, Select, Skeleton } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 10;

const scoreTone = (score: number | null) =>
  score == null ? "bg-slate-100 text-slate-700" : score >= 5 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800";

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
  const [subject, setSubject] = useState("all");
  const subjectNames = Array.from(new Set((resultsPage?.content ?? []).map((result) => result.exam.subjectName).filter(Boolean) as string[])).sort((a, b) => a.localeCompare(b, "vi"));
  const [scoreFilter, setScoreFilter] = useState<"all" | "pass" | "fail">("all");

  const fetchUser = useCallback(async () => {
    if (isNaN(numericUserId)) { setError("Mã người dùng không hợp lệ."); setIsLoading(false); return; }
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
  useEffect(() => { setCurrentPage(1); }, [keyword, scoreFilter, subject]);

  const filteredResults = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return (resultsPage?.content || []).filter((result) => {
      const matchesKeyword = !normalized || `${result.exam.title} ${result.exam.subjectName || ""}`.toLocaleLowerCase("vi").includes(normalized);
      return matchesKeyword && (subject === "all" || result.exam.subjectName === subject) && matchesScoreFilter(result, scoreFilter);
    }).sort((a, b) => (b.finishedAt || "").localeCompare(a.finishedAt || ""));
  }, [keyword, resultsPage, scoreFilter, subject]);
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
        <Skeleton active paragraph={{ rows: 5 }} />
      );
    if (!resultsPage || resultsPage.content.length === 0) {
      return (
        <Empty className="py-6" description="Người dùng này chưa hoàn thành bài thi nào." />
      );
    }
    if (!filteredResults.length) return <Empty className="py-6" description="Không tìm thấy kết quả phù hợp với bộ lọc." />;
    return (
      <>
      <div className="grid gap-3 md:hidden">
        {visibleResults.map((result) => <article key={result.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-start justify-between gap-3"><p className="min-w-0 font-semibold text-slate-900">{result.exam.title}</p><span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${scoreTone(result.score)}`}>{formatScore(result.score)}</span></div><div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3"><span className="text-xs text-slate-500">{formatDate(result.finishedAt)}</span><Button variant="light" size="sm" onClick={() => setSelectedResult(result)}>Xem chi tiết</Button></div></article>)}
      </div>
      <div className="responsive-table-shell hidden md:block">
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
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-slate-900">
                    {result.exam.title}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${scoreTone(result.score)}`}>
                    {formatScore(result.score)}{result.score != null && " / 10"}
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
      </>
    );
  };

  const renderPagination = () => {
    if (filteredResults.length <= PAGE_SIZE) return null;
    return <div className="mt-5 flex justify-center"><Pagination current={currentPage} pageSize={PAGE_SIZE} total={filteredResults.length} showSizeChanger={false} onChange={handlePageChange} /></div>;
  };

  if (error && !user)
    return (
      <Card>
        <Alert showIcon type="error" message="Không mở được hồ sơ" description={error} />
      </Card>
    );

  return (
    <>
      <div className="grid grid-cols-1 gap-6">
        <nav className="text-sm text-slate-500">
          <Link to="/teacher/users" className="hover:underline">
            Quản lý người dùng
          </Link>{" "}
          &gt; <span>{user?.fullname || user?.username || "Chi tiết"}</span>
        </nav>
        {user ? (
          <Card>
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Avatar name={user.fullname || user.username} image={user.image} role={user.role} className="h-20 w-20 rounded-full text-3xl" />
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
            <Skeleton active avatar paragraph={{ rows: 2 }} />
          </Card>
        )}
        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-4">
            Lịch sử làm bài
          </h3>
          <div className="mb-5 grid gap-3 rounded-2xl bg-slate-50 p-3 md:grid-cols-[minmax(200px,1fr)_190px_190px]">
            <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm bài thi hoặc môn học..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            <Select size="large" aria-label="Lọc theo môn học" value={subject} onChange={setSubject} options={[{ value: "all", label: "Tất cả môn học" }, ...subjectNames.map((name) => ({ value: name, label: name }))]} />
            <Select size="large" aria-label="Lọc theo mức điểm" value={scoreFilter} onChange={setScoreFilter} options={[{ value: "all", label: "Tất cả kết quả" }, { value: "pass", label: "Đạt từ 5 điểm" }, { value: "fail", label: "Dưới 5 điểm" }]} />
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
