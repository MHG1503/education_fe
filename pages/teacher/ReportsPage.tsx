import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircleOutlined, EyeOutlined, FileDoneOutlined, SearchOutlined, TeamOutlined, WarningOutlined } from "@ant-design/icons";
import { Alert, Collapse, Empty, Input, Modal, Pagination, Progress, Select, Skeleton, message } from "antd";
import Button from "../../components/Button";
import Card from "../../components/Card";
import ResultDetailModal from "../../components/modals/ResultDetailModal";
import apiService from "../../services/api";
import type { ExamResult, PagedResponse } from "../../types";

const ReportsPage: React.FC = () => {
  const [resultsPage, setResultsPage] = useState<PagedResponse<ExamResult> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [groupPages, setGroupPages] = useState<Record<string, number>>({});
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);
  const [keyword, setKeyword] = useState("");
  const [scoreFilter, setScoreFilter] = useState<"all" | "pass" | "fail">("all");

  const fetchReports = useCallback(async () => {
    try {
      setIsLoading(true);
      setResultsPage(await apiService.exam_results.getList(1, 500));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải kết quả thi.");
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { void fetchReports(); }, [fetchReports]);

  const filteredResults = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return (resultsPage?.content ?? []).filter((result) => {
      const text = `${result.exam.title} ${result.exam.subjectName ?? ""} ${result.exam.className ?? ""} ${result.studentCode ?? ""} ${result.user?.username ?? ""} ${result.user?.fullname ?? ""}`.toLocaleLowerCase("vi");
      const matchesScore = scoreFilter === "all" || (scoreFilter === "pass" ? result.score >= 5 : result.score < 5);
      return text.includes(normalized) && matchesScore;
    });
  }, [keyword, resultsPage, scoreFilter]);

  const groups = useMemo(() => Array.from(filteredResults.reduce((map, result) => {
    const key = String(result.exam.id);
    const group = map.get(key);
    if (group) group.results.push(result);
    else map.set(key, { exam: result.exam, results: [result] });
    return map;
  }, new Map<string, { exam: ExamResult["exam"]; results: ExamResult[] }>()).values()), [filteredResults]);

  const average = filteredResults.length ? filteredResults.reduce((sum, item) => sum + item.score, 0) / filteredResults.length : 0;
  const passed = filteredResults.filter((item) => item.score >= 5).length;
  const formatDate = (value: string | null) => value ? new Date(value).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "Chưa hoàn thành";

  const removeResult = (result: ExamResult) => Modal.confirm({
    title: "Xóa kết quả thi?",
    content: `Kết quả của ${result.user.username} trong đề “${result.exam.title}” sẽ bị xóa vĩnh viễn.`,
    okText: "Xóa kết quả", cancelText: "Giữ lại", okButtonProps: { danger: true },
    onOk: async () => {
      try { await apiService.exam_results.delete(result.id); message.success("Đã xóa kết quả"); await fetchReports(); }
      catch (err) { message.error(err instanceof Error ? err.message : "Không thể xóa kết quả"); }
    },
  });

  const studentName = (result: ExamResult) => `${result.studentCode || result.user.username} - ${result.user.fullname || result.user.username}`;
  const rows = (pageKey: string, results: ExamResult[]) => {
    const pageSize = 10;
    const page = Math.min(groupPages[pageKey] ?? 1, Math.max(1, Math.ceil(results.length / pageSize)));
    const visible = results.slice((page - 1) * pageSize, page * pageSize);
    return <>
    <div className="grid gap-3 md:hidden">{visible.map((result) => <article key={result.id} className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-slate-900">{studentName(result)}</p><p className="mt-1 text-xs text-slate-500">{formatDate(result.finishedAt)}</p></div><span className={`rounded-full px-3 py-1 text-sm font-bold ${result.score >= 5 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{result.score}/10</span></div>
      <div className="mt-4 flex gap-2"><Button variant="light" size="sm" className="flex-1" onClick={() => setSelectedResult(result)}><EyeOutlined /> Xem bài làm</Button><Button variant="danger" size="sm" onClick={() => removeResult(result)}>Xóa</Button></div>
    </article>)}</div>
    <div className="responsive-table-shell hidden md:block"><table className="responsive-table w-full"><thead><tr><th>Học sinh</th><th>Điểm</th><th>Hoàn thành</th><th>Thao tác</th></tr></thead><tbody>{visible.map((result) => <tr key={result.id}><td className="font-semibold text-slate-900">{studentName(result)}</td><td><span className={`rounded-full px-3 py-1 font-bold ${result.score >= 5 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>{result.score}/10</span></td><td>{formatDate(result.finishedAt)}</td><td><div className="flex justify-end gap-2"><Button variant="light" size="sm" onClick={() => setSelectedResult(result)}><EyeOutlined /> Xem bài làm</Button><Button variant="danger" size="sm" onClick={() => removeResult(result)}>Xóa</Button></div></td></tr>)}</tbody></table></div>
    {results.length > pageSize && <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row"><span className="text-sm text-slate-500">Hiển thị {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} trong {results.length} học sinh</span><Pagination size="small" current={page} pageSize={pageSize} total={results.length} showSizeChanger={false} onChange={(next) => setGroupPages((old) => ({ ...old, [pageKey]: next }))} /></div>}
  </>;
  };

  const content = () => {
    if (isLoading) return <Skeleton active paragraph={{ rows: 6 }} />;
    if (error) return <Alert showIcon type="error" message="Không tải được kết quả" description={error} action={<Button size="sm" variant="light" onClick={() => fetchReports()}>Thử lại</Button>} />;
    if (!resultsPage?.content.length) return <Empty description="Chưa có học sinh hoàn thành bài thi" />;
    if (!groups.length) return <Empty description="Không có bài thi phù hợp bộ lọc" />;
    return <Collapse accordion className="results-by-exam" items={groups.map(({ exam, results }) => {
      const groupAverage = results.reduce((sum, result) => sum + result.score, 0) / results.length;
      const groupPassed = results.filter((result) => result.score >= 5).length;
      const passRate = Math.round(groupPassed / results.length * 100);
      const classGroups = Array.from(results.reduce((map, result) => {
        const classKey = String(result.exam.classId ?? `unassigned-${result.exam.className ?? "none"}`);
        const current = map.get(classKey);
        if (current) current.results.push(result);
        else map.set(classKey, { className: result.exam.className || "Chưa gắn lớp", results: [result] });
        return map;
      }, new Map<string, { className: string; results: ExamResult[] }>()).entries());
      return {
        key: String(exam.id),
        label: <div className="grid min-w-0 gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="truncate text-base font-bold text-slate-900">{exam.title}</p><p className="mt-1 text-sm font-medium text-blue-600">{exam.subjectName || "Chưa xác định môn"} · {classGroups.length} lớp có kết quả</p></div><div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-blue-50 px-3 py-1.5 font-semibold text-blue-700">{results.length} lượt nộp</span><span className="rounded-full bg-violet-50 px-3 py-1.5 font-semibold text-violet-700">TB {groupAverage.toFixed(1)}</span><span className={`rounded-full px-3 py-1.5 font-semibold ${passRate >= 50 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>Đạt {passRate}%</span></div></div>,
        children: <Collapse className="results-by-class" items={classGroups.map(([classKey, classGroup]) => {
          const classPassed = classGroup.results.filter((result) => result.score >= 5).length;
          const classPassRate = Math.round(classPassed / classGroup.results.length * 100);
          const classAverage = classGroup.results.reduce((sum, result) => sum + result.score, 0) / classGroup.results.length;
          return {
            key: `${exam.id}-${classKey}`,
            label: <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 py-1"><div><p className="font-bold text-slate-800">{classGroup.className}</p><p className="mt-1 text-xs text-slate-500">Nhấn để xem kết quả học sinh trong lớp</p></div><div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">{classGroup.results.length} học sinh</span><span className="rounded-full bg-violet-50 px-3 py-1.5 font-semibold text-violet-700">TB {classAverage.toFixed(1)}</span></div></div>,
            children: <div><div className="mb-4 rounded-2xl bg-slate-50 p-4"><div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-slate-700">Tỷ lệ học sinh đạt của lớp</span><span className="text-slate-500">{classPassed}/{classGroup.results.length} học sinh</span></div><Progress percent={classPassRate} strokeColor={classPassRate >= 50 ? "#10b981" : "#f43f5e"} /></div>{rows(`${exam.id}-${classKey}`, classGroup.results)}</div>,
          };
        })} />,
      };
    })} />;
  };

  return <><div className="space-y-5">
    <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-6 text-white shadow-lg sm:p-8"><p className="text-sm font-semibold uppercase tracking-[.18em] text-blue-200">Theo dõi học tập</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">Kết quả theo bài thi và lớp học</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Chọn bài thi, mở lớp cần theo dõi rồi xem điểm và bài làm của từng học sinh.</p></section>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
      ["Bài thi", groups.length, "trong kết quả đang lọc", <FileDoneOutlined />, "from-blue-500 to-cyan-400", "bg-blue-50 text-blue-600"],
      ["Điểm trung bình", average.toFixed(1), "trên thang điểm 10", <TeamOutlined />, "from-violet-500 to-fuchsia-400", "bg-violet-50 text-violet-600"],
      ["Lượt đạt", passed, `${filteredResults.length ? Math.round(passed / filteredResults.length * 100) : 0}% tổng lượt nộp`, <CheckCircleOutlined />, "from-emerald-500 to-teal-400", "bg-emerald-50 text-emerald-600"],
      ["Cần hỗ trợ", filteredResults.length - passed, "lượt dưới 5 điểm", <WarningOutlined />, "from-rose-500 to-orange-400", "bg-rose-50 text-rose-600"],
    ].map(([label, value, hint, icon, accent, tone]) => <Card key={String(label)} className="report-kpi-card overflow-hidden"><div className={`h-1.5 bg-gradient-to-r ${accent}`} /><div className="flex min-h-[112px] items-center justify-between gap-4 p-5"><div className="min-w-0"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{value}</p><p className="mt-1 truncate text-xs text-slate-400">{hint}</p></div><div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${tone}`}>{icon}</div></div></Card>)}</div>
    <Card><div className="mb-5"><h3 className="text-xl font-bold text-slate-800">Danh sách bài thi</h3><p className="mt-1 text-sm text-slate-500">Luồng xem kết quả: chọn bài thi → chọn lớp → xem tối đa 10 học sinh mỗi trang.</p></div><div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[minmax(220px,1fr)_200px]"><Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm bài thi, môn, lớp, mã hoặc tên học sinh..." value={keyword} onChange={(event) => setKeyword(event.target.value)} /><Select size="large" value={scoreFilter} onChange={setScoreFilter} options={[{ value: "all", label: "Tất cả mức điểm" }, { value: "pass", label: "Đạt từ 5 điểm" }, { value: "fail", label: "Dưới 5 điểm" }]} /></div>{content()}</Card>
  </div>{selectedResult && <ResultDetailModal isAdminView userId={selectedResult.user.id} examId={selectedResult.exam.id} onClose={() => setSelectedResult(null)} />}</>;
};

export default ReportsPage;
