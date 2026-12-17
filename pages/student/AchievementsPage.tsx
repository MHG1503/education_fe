import React, { useEffect, useMemo, useState } from "react";
import apiService from "../../services/api";
import { isGraded, type GradedResult } from "../../services/examResult";
import { CheckCircleFilled, FireFilled, RiseOutlined, StarFilled, TrophyFilled } from "@ant-design/icons";
import { Progress, Skeleton } from "antd";

const AchievementsPage: React.FC = () => {
  const [results, setResults] = useState<GradedResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiService.user.getMyExamResults(1, 500)
      .then((page) => setResults(page.content.filter(isGraded)))
      .catch((err) => setError(err instanceof Error ? err.message : "Không thể tải thành tích."))
      .finally(() => setIsLoading(false));
  }, []);

  const metrics = useMemo(() => {
    const scores = results.map((result) => result.score);
    const average = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
    return {
      average,
      highest: scores.length ? Math.max(...scores) : 0,
      excellent: scores.filter((score) => score >= 8).length,
      passed: scores.filter((score) => score >= 5).length,
    };
  }, [results]);

  const recentResults = [...results].sort((a, b) => (a.finishedAt || "").localeCompare(b.finishedAt || "")).slice(-8);

  if (isLoading) return <div className="rounded-2xl bg-white p-8 shadow-sm"><Skeleton active paragraph={{ rows: 9 }} /></div>;
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 p-7 text-white shadow-[0_24px_60px_rgb(234_88_12/.22)] sm:p-9">
        <TrophyFilled aria-hidden className="pointer-events-none absolute! -bottom-10 -right-4 text-[9rem] text-white/15! sm:text-[15rem] sm:text-white!" />
        <div className="relative"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-100">Hành trình học tập</p><h2 className="mt-2 text-3xl font-black sm:text-4xl">Mọi nỗ lực đều được ghi nhận</h2><p className="mt-3 max-w-2xl leading-7 text-orange-50">Theo dõi điểm số, tỷ lệ đạt và những cột mốc bạn đã mở khóa từ dữ liệu làm bài thực tế.</p></div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Bài đã hoàn thành", results.length, "student-stat--blue", <CheckCircleFilled />],
          ["Điểm trung bình", metrics.average.toFixed(1), "student-stat--violet", <RiseOutlined />],
          ["Điểm cao nhất", metrics.highest.toFixed(1), "student-stat--emerald", <TrophyFilled />],
          ["Bài đạt từ 8 điểm", metrics.excellent, "student-stat--amber", <StarFilled />],
        ].map(([label, value, color, icon]) => (
          <article key={String(label)} className={`student-stat ${color}`}>
            <span>{icon}</span><div><p>{label}</p><strong>{value}</strong><small>cập nhật từ kết quả thật</small></div>
          </article>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-end justify-between gap-4"><div><p className="student-eyebrow">Xu hướng điểm số</p><h3 className="mt-1 text-xl font-black text-slate-900">8 bài gần nhất</h3></div><strong className="text-sm text-slate-500">Thang điểm 10</strong></div>{recentResults.length ? <div className="mt-8 flex h-56 items-end gap-2 sm:gap-4">{recentResults.map((result, index) => <div key={result.id} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-black text-slate-700">{result.score.toFixed(1)}</span><div className={`w-full rounded-t-xl bg-gradient-to-t ${result.score >= 8 ? "from-emerald-600 to-emerald-300" : result.score >= 5 ? "from-blue-600 to-cyan-300" : "from-amber-600 to-amber-300"} transition group-hover:brightness-110`} style={{ height: `${Math.max(result.score * 8, 4)}%` }} title={result.exam.title} /><span className="max-w-full truncate text-xs font-semibold text-slate-500" title={result.exam.title}>Bài {index + 1}</span></div>)}</div> : <p className="mt-8 text-sm text-slate-500">Hoàn thành bài đầu tiên để xem biểu đồ.</p>}</article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><p className="student-eyebrow">Tỷ lệ đạt</p><h3 className="mt-1 text-xl font-black text-slate-900">Nền tảng kiến thức</h3><div className="mt-7 flex justify-center"><Progress type="dashboard" percent={results.length ? Math.round(metrics.passed * 100 / results.length) : 0} size={180} strokeColor={{ "0%": "#2563eb", "100%": "#10b981" }} format={(value) => <div><strong className="text-3xl text-slate-900">{value}%</strong><p className="text-xs text-slate-500">bài đạt từ 5</p></div>} /></div></article>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><p className="student-eyebrow">Cột mốc</p><h3 className="mt-1 text-xl font-black text-slate-900">Huy hiệu của bạn</h3><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
        { title: "Khởi động", note: "Hoàn thành bài đầu tiên", unlocked: results.length >= 1, icon: <FireFilled /> },
        { title: "Bền bỉ", note: "Hoàn thành 5 bài", unlocked: results.length >= 5, icon: <CheckCircleFilled /> },
        { title: "Điểm sáng", note: "Có bài đạt từ 8 điểm", unlocked: metrics.excellent >= 1, icon: <StarFilled /> },
        { title: "Chinh phục", note: "Có bài đạt điểm 10", unlocked: metrics.highest >= 10, icon: <TrophyFilled /> },
      ].map((badge) => <div key={badge.title} className={`rounded-2xl border p-4 ${badge.unlocked ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-slate-50 opacity-60"}`}><span className={`grid h-11 w-11 place-items-center rounded-xl text-lg ${badge.unlocked ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-500"}`}>{badge.icon}</span><strong className="mt-3 block text-slate-900">{badge.title}</strong><p className="mt-1 text-xs text-slate-500">{badge.note}</p></div>)}</div></section>

      {results.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Bạn chưa có kết quả. Hãy hoàn thành đề thi đầu tiên để mở khóa thành tích.</div>}
    </div>
  );
};

export default AchievementsPage;
