import React, { useState, useEffect, useMemo } from "react";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import { formatScore, isGraded, matchesScoreFilter } from "../../services/examResult";
import type { ExamResult, PagedResponse } from "../../types";
import ResultDetailModal from "../../components/modals/ResultDetailModal";
import { Empty, Input, Pagination, Select, Skeleton } from "antd";
import { CalendarOutlined, CheckCircleOutlined, HistoryOutlined, SearchOutlined, TrophyOutlined } from "@ant-design/icons";

const PAGE_SIZE = 10;

const scoreTone = (score: number | null) =>
  score == null ? "bg-slate-100 text-slate-700" : score >= 8 ? "bg-emerald-100 text-emerald-800" : score >= 5 ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800";

const HistoryPage: React.FC = () => {
  const [resultsPage, setResultsPage] =
    useState<PagedResponse<ExamResult> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [subject, setSubject] = useState("all");
  const subjectNames = Array.from(new Set((resultsPage?.content ?? []).map((result) => result.exam.subjectName).filter(Boolean) as string[])).sort((a, b) => a.localeCompare(b, "vi"));
  const [scoreFilter, setScoreFilter] = useState<"all" | "pass" | "fail" | "excellent">("all");

  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setIsLoading(true);
        const data = await apiService.user.getMyExamResults(1, 500);
        setResultsPage(data);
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

    fetchHistory();
  }, []);

  useEffect(() => { setCurrentPage(1); }, [keyword, scoreFilter, subject]);

  const filteredResults = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return (resultsPage?.content || []).filter((result) => {
      const matchesKeyword = !normalized || `${result.exam.title} ${result.exam.description || ""} ${result.exam.subjectName || ""}`.toLocaleLowerCase("vi").includes(normalized);
      return matchesKeyword && (subject === "all" || result.exam.subjectName === subject) && matchesScoreFilter(result, scoreFilter);
    }).sort((a, b) => (b.finishedAt || "").localeCompare(a.finishedAt || ""));
  }, [keyword, resultsPage, scoreFilter, subject]);
  const gradedResults = (resultsPage?.content || []).filter(isGraded);
  const highestScore = Math.max(0, ...gradedResults.map((item) => item.score));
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

  const renderContent = () => {
    if (isLoading) {
      return (
        <Skeleton active paragraph={{ rows: 6 }} />
      );
    }
    if (error) {
      return <p className="text-center text-red-500 py-8">Lỗi: {error}</p>;
    }
    if (!resultsPage || resultsPage.content.length === 0) {
      return (
        <Empty className="py-6" description="Bạn chưa hoàn thành bài kiểm tra nào." />
      );
    }
    if (filteredResults.length === 0) {
      return <Empty className="py-6" description="Không tìm thấy kết quả phù hợp với bộ lọc." />;
    }
    return (
      <>
      <div className="grid gap-3 md:hidden">
        {visibleResults.map((result) => <article key={result.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><span className="text-xs font-bold text-blue-600">{result.exam.subjectName || "Môn học"}</span><h4 className="mt-1 font-black text-slate-900">{result.exam.title}</h4></div><strong className={`shrink-0 rounded-xl px-3 py-2 text-lg ${scoreTone(result.score)}`}>{formatScore(result.score)}</strong></div><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-xs text-slate-500"><CalendarOutlined /> {formatDate(result.finishedAt)}</span><Button variant="light" size="sm" onClick={() => setSelectedResult(result)}>Xem chi tiết</Button></div></article>)}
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
                  <div className="text-sm font-semibold text-slate-900">
                    {result.exam.title}
                  </div>
                  <div className="line-clamp-2 text-sm text-slate-500">
                    {result.exam.description}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold leading-5 ${scoreTone(result.score)}`}>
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

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-700 via-violet-600 to-fuchsia-600 p-7 text-white shadow-[0_24px_60px_rgb(109_40_217/.2)] sm:p-9"><div className="pointer-events-none absolute -right-12 -top-14 text-[12rem] text-white/5"><HistoryOutlined /></div><div className="relative"><span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em]"><CheckCircleOutlined /> Kết quả đã lưu</span><h2 className="mt-4 text-3xl font-black sm:text-4xl">Nhìn lại để tiến bộ nhanh hơn</h2><p className="mt-3 max-w-2xl leading-7 text-indigo-100">Tìm bài đã làm, xem điểm và mở chi tiết từng câu để biết phần kiến thức cần củng cố.</p></div></section>
      <section className="grid gap-3 sm:grid-cols-3"><div className="student-stat student-stat--blue"><span><HistoryOutlined /></span><div><p>Tổng bài đã làm</p><strong>{resultsPage?.content.length || 0}</strong><small>kết quả đã lưu</small></div></div><div className="student-stat student-stat--emerald"><span><TrophyOutlined /></span><div><p>Điểm cao nhất</p><strong>{highestScore.toFixed(1)}</strong><small>trên thang điểm 10</small></div></div><div className="student-stat student-stat--violet"><span><CheckCircleOutlined /></span><div><p>Bài đạt yêu cầu</p><strong>{gradedResults.filter((item) => item.score >= 5).length}</strong><small>đạt từ 5 điểm</small></div></div></section>
      <Card>
        <h3 className="mb-1 text-xl font-bold text-slate-800">Tra cứu kết quả</h3>
        <p className="mb-4 text-sm text-slate-500">Tìm và lọc theo tên bài, môn học hoặc mức điểm.</p>
        <div className="mb-5 grid gap-3 rounded-2xl bg-slate-50 p-3 md:grid-cols-[minmax(200px,1fr)_190px_190px]">
          <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm tên bài thi, môn học..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          <Select size="large" aria-label="Lọc theo môn học" value={subject} onChange={setSubject} options={[{ value: "all", label: "Tất cả môn học" }, ...subjectNames.map((name) => ({ value: name, label: name }))]} />
            <Select size="large" aria-label="Lọc theo mức điểm" value={scoreFilter} onChange={setScoreFilter} options={[{ value: "all", label: "Tất cả kết quả" }, { value: "excellent", label: "Tốt từ 8 điểm" }, { value: "pass", label: "Đạt từ 5 điểm" }, { value: "fail", label: "Chưa đạt dưới 5" }]} />
        </div>
        {renderContent()}
        {renderPagination()}
      </Card>

      {selectedResult && (
        <ResultDetailModal
          examId={selectedResult.exam.id}
          onClose={() => setSelectedResult(null)}
        />
      )}
    </div>
  );
};

export default HistoryPage;
