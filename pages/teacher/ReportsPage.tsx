import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircleOutlined, EyeOutlined, FileDoneOutlined, SearchOutlined, TeamOutlined, WarningOutlined } from "@ant-design/icons";
import { Alert, App, Collapse, Empty, Input, Pagination, Progress, Segmented, Select, Skeleton } from "antd";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { BarChart } from "../../components/charts";
import ResultDetailModal from "../../components/modals/ResultDetailModal";
import apiService from "../../services/api";
import { formatScore, isGraded, matchesScoreFilter, scoreBuckets } from "../../services/examResult";
import type { ExamResult, PagedResponse, SchoolClass } from "../../types";

const scoreTone = (score: number | null) =>
  score == null ? "bg-slate-100 text-slate-700" : score >= 5 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700";

// Thống kê chỉ tính trên bài đã chấm; bài chờ chấm vẫn hiện trong danh sách.
const scoreSummary = (results: ExamResult[]) => {
  const graded = results.filter(isGraded);
  const passed = graded.filter((item) => item.score >= 5).length;
  return {
    graded: graded.length,
    passed,
    average: graded.length ? graded.reduce((sum, item) => sum + item.score, 0) / graded.length : 0,
    passRate: graded.length ? Math.round((passed / graded.length) * 100) : 0,
  };
};

const GROUPS_PER_PAGE = 10;
const PUBLIC = "public";
const classKeyOf = (result: ExamResult) => result.exam.classId == null ? PUBLIC : String(result.exam.classId);
const classNameOf = (result: ExamResult) => result.exam.classId == null ? "Đề công khai" : result.exam.className || "Lớp học";
const groupBy = (results: ExamResult[], keyOf: (result: ExamResult) => string) => Array.from(results.reduce((map, result) => {
  const group = map.get(keyOf(result));
  if (group) group.push(result); else map.set(keyOf(result), [result]);
  return map;
}, new Map<string, ExamResult[]>()));

const Pill = ({ tone, children }: { tone: string; children: React.ReactNode }) => <span className={`rounded-full px-3 py-1.5 font-semibold ${tone}`}>{children}</span>;

const ReportsPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const [params, setParams] = useSearchParams();
  const classFilter = params.get("class") ?? "all";
  const view = params.get("view") === "class" ? "class" : "exam";
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [page, setPage] = useState(1);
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
      const [resultPage, classPage] = await Promise.all([apiService.exam_results.getList(1, 500), apiService.school_classes.getList(1, 500)]);
      setResultsPage(resultPage); setClasses(classPage.content);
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
      return text.includes(normalized) && matchesScoreFilter(result, scoreFilter) && (classFilter === "all" || classKeyOf(result) === classFilter);
    });
  }, [classFilter, keyword, resultsPage, scoreFilter]);

  const compare = (first: string, second: string) => first.localeCompare(second, "vi", { numeric: true });
  const examGroups = useMemo(() => groupBy(filteredResults, (result) => String(result.exam.id)), [filteredResults]);
  const classGroups = useMemo(() => groupBy(filteredResults, classKeyOf).sort(([a, first], [b, second]) => a === PUBLIC ? 1 : b === PUBLIC ? -1 : compare(classNameOf(first[0]), classNameOf(second[0]))), [filteredResults]);
  useEffect(() => { setPage(1); }, [classFilter, keyword, scoreFilter, view]);
  const setParam = (name: "class" | "view", value?: string) => setParams((current) => {
    const next = new URLSearchParams(current);
    if (value) next.set(name, value); else next.delete(name);
    return next;
  }, { replace: true });

  // Chọn lớp theo từng khối để không phải dò trong danh sách dài.
  const classOptions = useMemo(() => {
    const grades = Array.from(new Set(classes.map((item) => item.gradeName || "Chưa phân khối"))).sort(compare);
    return [
      { label: "Phạm vi", options: [{ value: "all", label: "Tất cả lớp" }, { value: PUBLIC, label: "Đề công khai" }] },
      ...grades.map((grade) => ({ label: grade, options: classes.filter((item) => (item.gradeName || "Chưa phân khối") === grade).sort((a, b) => compare(a.code, b.code)).map((item) => ({ value: String(item.id), label: item.name })) })),
    ];
  }, [classes]);

  const totals = scoreSummary(filteredResults);
  const formatDate = (value: string | null) => value ? new Date(value).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "Chưa hoàn thành";

  const removeResult = (result: ExamResult) => modal.confirm({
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
      <div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-slate-900">{studentName(result)}</p><p className="mt-1 text-xs text-slate-500">{formatDate(result.finishedAt)}</p></div><span className={`rounded-full px-3 py-1 text-sm font-bold ${scoreTone(result.score)}`}>{formatScore(result.score)}{result.score != null && "/10"}</span></div>
      <div className="mt-4 flex gap-2"><Button variant="light" size="sm" className="flex-1" onClick={() => setSelectedResult(result)}><EyeOutlined /> Xem bài làm</Button><Button variant="danger" size="sm" onClick={() => removeResult(result)}>Xóa</Button></div>
    </article>)}</div>
    <div className="responsive-table-shell hidden md:block"><table className="responsive-table w-full"><thead><tr><th>Học sinh</th><th>Điểm</th><th>Hoàn thành</th><th>Thao tác</th></tr></thead><tbody>{visible.map((result) => <tr key={result.id}><td className="font-semibold text-slate-900">{studentName(result)}</td><td><span className={`rounded-full px-3 py-1 font-bold ${scoreTone(result.score)}`}>{formatScore(result.score)}{result.score != null && "/10"}</span></td><td>{formatDate(result.finishedAt)}</td><td><div className="flex justify-end gap-2"><Button variant="light" size="sm" onClick={() => setSelectedResult(result)}><EyeOutlined /> Xem bài làm</Button><Button variant="danger" size="sm" onClick={() => removeResult(result)}>Xóa</Button></div></td></tr>)}</tbody></table></div>
    {results.length > pageSize && <div className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row"><span className="text-sm text-slate-500">Hiển thị {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} trong {results.length} học sinh</span><Pagination size="small" current={page} pageSize={pageSize} total={results.length} showSizeChanger={false} onChange={(next) => setGroupPages((old) => ({ ...old, [pageKey]: next }))} /></div>}
  </>;
  };

  const content = () => {
    if (isLoading) return <Skeleton active paragraph={{ rows: 6 }} />;
    if (error) return <Alert showIcon type="error" message="Không tải được kết quả" description={error} action={<Button size="sm" variant="light" onClick={() => fetchReports()}>Thử lại</Button>} />;
    if (!resultsPage?.content.length) return <Empty description="Chưa có học sinh hoàn thành bài thi" />;
    const groups = view === "exam" ? examGroups : classGroups;
    if (!groups.length) return <Empty description={classFilter !== "all" && !keyword && scoreFilter === "all" ? "Lớp này chưa có bài nộp" : "Không có kết quả phù hợp bộ lọc"} />;
    const safePage = Math.min(page, Math.max(1, Math.ceil(groups.length / GROUPS_PER_PAGE)));

    const studentsPanel = (key: string, results: ExamResult[]) => {
      const { passed, passRate, graded } = scoreSummary(results);
      return <div><div className="mb-4 rounded-2xl bg-slate-50 p-4"><div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-slate-700">{view === "exam" ? "Tỷ lệ học sinh đạt của lớp" : "Tỷ lệ học sinh đạt của đề"}</span><span className="text-slate-500">{passed}/{graded} học sinh</span></div><Progress percent={passRate} strokeColor={passRate >= 50 ? "#10b981" : "#f43f5e"} /></div>{rows(key, results)}</div>;
    };

    return <><Collapse accordion key={view} className="results-by-exam" items={groups.slice((safePage - 1) * GROUPS_PER_PAGE, safePage * GROUPS_PER_PAGE).map(([key, results]) => {
      const { average, passRate } = scoreSummary(results);
      const inner = groupBy(results, view === "exam" ? classKeyOf : (result) => String(result.exam.id));
      const { exam } = results[0];
      const title = view === "exam" ? exam.title : classNameOf(results[0]);
      const note = view === "exam" ? `${exam.subjectName || "Chưa xác định môn"} · ${inner.length} lớp có kết quả` : `${key === PUBLIC ? "Mở cho mọi học sinh" : classes.find((item) => String(item.id) === key)?.gradeName ?? "Lớp học"} · ${inner.length} đề có kết quả`;
      return {
        key,
        label: <div className="grid min-w-0 gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"><div className="min-w-0"><p className="truncate text-base font-bold text-slate-900">{title}</p><p className="mt-1 text-sm font-medium text-blue-600">{note}</p></div><div className="flex flex-wrap gap-2 text-xs"><Pill tone="bg-blue-50 text-blue-700">{results.length} lượt nộp</Pill><Pill tone="bg-violet-50 text-violet-700">TB {average.toFixed(1)}</Pill><Pill tone={passRate >= 50 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}>Đạt {passRate}%</Pill></div></div>,
        children: <Collapse className="results-by-class" items={inner.map(([innerKey, innerResults]) => ({
          key: innerKey,
          label: <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 py-1"><div><p className="font-bold text-slate-800">{view === "exam" ? classNameOf(innerResults[0]) : innerResults[0].exam.title}</p><p className="mt-1 text-xs text-slate-500">{view === "exam" ? "Nhấn để xem kết quả học sinh trong lớp" : `${innerResults[0].exam.subjectName || "Chưa xác định môn"} · nhấn để xem từng học sinh`}</p></div><div className="flex flex-wrap gap-2 text-xs"><Pill tone="bg-slate-100 text-slate-700">{innerResults.length} học sinh</Pill><Pill tone="bg-violet-50 text-violet-700">TB {scoreSummary(innerResults).average.toFixed(1)}</Pill></div></div>,
          children: studentsPanel(`${key}-${innerKey}`, innerResults),
        }))} />,
      };
    })} />
    {groups.length > GROUPS_PER_PAGE && <div className="mt-5 flex justify-center"><Pagination current={safePage} pageSize={GROUPS_PER_PAGE} total={groups.length} showSizeChanger={false} onChange={setPage} /></div>}</>;
  };

  return <><div className="space-y-5">
    <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-6 text-white shadow-lg sm:p-8"><p className="text-sm font-semibold uppercase tracking-[.18em] text-blue-200">Theo dõi học tập</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">Kết quả theo bài thi và lớp học</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Chọn bài thi, mở lớp cần theo dõi rồi xem điểm và bài làm của từng học sinh.</p></section>
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">{[
      ["Bài thi", examGroups.length, "trong kết quả đang lọc", <FileDoneOutlined />, "from-blue-500 to-cyan-400", "bg-blue-50 text-blue-600"],
      ["Điểm trung bình", totals.average.toFixed(1), "trên thang điểm 10", <TeamOutlined />, "from-violet-500 to-fuchsia-400", "bg-violet-50 text-violet-600"],
      ["Lượt đạt", totals.passed, `${totals.passRate}% lượt đã chấm`, <CheckCircleOutlined />, "from-emerald-500 to-teal-400", "bg-emerald-50 text-emerald-600"],
      ["Cần hỗ trợ", totals.graded - totals.passed, "lượt dưới 5 điểm", <WarningOutlined />, "from-rose-500 to-orange-400", "bg-rose-50 text-rose-600"],
    ].map(([label, value, hint, icon, accent, tone]) => <Card key={String(label)} className="report-kpi-card overflow-hidden"><div className={`h-1.5 bg-gradient-to-r ${accent}`} /><div className="flex min-h-[112px] items-center justify-between gap-4 p-5"><div className="min-w-0"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{value}</p><p className="mt-1 truncate text-xs text-slate-400">{hint}</p></div><div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${tone}`}>{icon}</div></div></Card>)}</div>
    <Card><div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-xl font-bold text-slate-800">{view === "exam" ? "Danh sách bài thi" : "Danh sách lớp học"}</h3><p className="mt-1 text-sm text-slate-500">Luồng xem kết quả: {view === "exam" ? "chọn bài thi → chọn lớp" : "chọn lớp → chọn bài thi"} → xem tối đa 10 học sinh mỗi trang.</p></div><Segmented aria-label="Cách xem kết quả" value={view} onChange={(value) => setParam("view", value === "class" ? "class" : undefined)} options={[{ value: "exam", label: "Theo bài thi" }, { value: "class", label: "Theo lớp học" }]} /></div><div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-[minmax(220px,1fr)_240px_200px]"><Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm bài thi, môn, lớp, mã hoặc tên học sinh..." value={keyword} onChange={(event) => setKeyword(event.target.value)} /><Select size="large" aria-label="Lọc theo lớp" showSearch optionFilterProp="label" value={classFilter} onChange={(value) => setParam("class", value === "all" ? undefined : value)} options={classOptions} /><Select size="large" aria-label="Lọc theo mức điểm" value={scoreFilter} onChange={setScoreFilter} options={[{ value: "all", label: "Tất cả mức điểm" }, { value: "pass", label: "Đạt từ 5 điểm" }, { value: "fail", label: "Dưới 5 điểm" }]} /></div>{content()}</Card>
    {totals.graded > 0 && <Card className="mt-5!"><div className="mb-5"><h3 className="text-xl font-bold text-slate-800">Phân bố điểm</h3><p className="mt-1 text-sm text-slate-500">Số bài theo từng mức điểm của {totals.graded} bài đã chấm trong kết quả đang lọc.</p></div><BarChart label="Số bài theo mức điểm" data={scoreBuckets(filteredResults)} /></Card>}
  </div>{selectedResult && <ResultDetailModal isAdminView userId={selectedResult.user.id} examId={selectedResult.exam.id} onClose={() => setSelectedResult(null)} />}</>;
};

export default ReportsPage;
