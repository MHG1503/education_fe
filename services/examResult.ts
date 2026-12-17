import type { ExamResult } from "../types";

export type GradedResult = ExamResult & { score: number };

// Bài vừa nộp có score = null cho tới khi chấm xong; không được tính là 0 điểm trong thống kê.
export const isGraded = (result: ExamResult): result is GradedResult => result.score != null;

export const formatScore = (score: number | null | undefined) =>
  score == null ? "Chờ chấm" : score.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

export const matchesScoreFilter = (
  result: ExamResult,
  filter: "all" | "pass" | "fail" | "excellent"
) => {
  if (filter === "all") return true;
  if (!isGraded(result)) return false;
  if (filter === "excellent") return result.score >= 8;
  return filter === "pass" ? result.score >= 5 : result.score < 5;
};

export const scoreTone = (score: number | null) =>
  score == null ? "bg-slate-100 text-slate-700" : score >= 8 ? "bg-emerald-100 text-emerald-800" : score >= 5 ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800";

/** Số bài theo từng khoảng 1 điểm; điểm 10 gộp vào khoảng cuối. Cột dưới 5 điểm đổi màu để thấy ngay phần cần hỗ trợ. */
export const scoreBuckets = (results: ExamResult[]) => {
  const graded = results.filter(isGraded);
  return Array.from({ length: 10 }, (_, from) => {
    const value = graded.filter((item) => Math.min(9, Math.floor(item.score)) === from).length;
    return { label: `${from}–${from + 1}`, value, detail: `Từ ${from} đến ${from === 9 ? "10" : `dưới ${from + 1}`} điểm: ${value} bài`, color: from < 5 ? "#f43f5e" : "#3b82f6" };
  });
};
