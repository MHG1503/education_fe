import type { Exam } from "../types";
import { renderMathContent } from "./mathContent";

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const buildExamDocument = (exam: Exam) => {
  const questions = exam.questions.map((question, index) => `
    <section class="question">
      <h3>Câu ${index + 1} <span>${question.mark ?? 1} điểm</span></h3>
      <div class="content">${renderMathContent(question.content)}</div>
      <ol type="A">${question.options.map((option) => `<li>${renderMathContent(option.content)}</li>`).join("")}</ol>
    </section>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(exam.title)}</title>
    <style>@page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;color:#172033;line-height:1.55;max-width:800px;margin:auto}header{text-align:center;border-bottom:2px solid #0ea5e9;padding-bottom:16px;margin-bottom:24px}h1{font-size:24px;margin:0 0 8px}.meta{color:#475569}.question{break-inside:avoid;margin:0 0 22px}.question h3{font-size:16px;margin:0 0 8px}.question h3 span{float:right;color:#64748b;font-weight:normal}.content{font-weight:600}li{padding:4px 0}.rendered-formula{display:inline-flex;align-items:center;vertical-align:middle;margin:0 .14em}.rendered-formula math{font-size:1.08em}.rendered-formula-block{display:flex;justify-content:center;margin:10px 0}.footer{margin-top:32px;border-top:1px solid #cbd5e1;padding-top:12px;color:#64748b;font-size:12px}</style>
    </head><body><header><p>LEARNOVA</p><h1>${escapeHtml(exam.title)}</h1><div class="meta">${escapeHtml(exam.subject?.subjectName || "")} · ${exam.durationMinutes} phút · ${exam.questions.length} câu</div></header>${questions}<div class="footer">Họ và tên: ............................................................ Lớp: ........................</div></body></html>`;
};

export const exportExamWord = (exam: Exam) => {
  const blob = new Blob([buildExamDocument(exam)], { type: "application/msword;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${exam.title.replace(/[^a-zA-Z0-9À-ỹ _-]/g, "").trim() || "de-thi"}.doc`;
  anchor.click();
  URL.revokeObjectURL(url);
};

export const exportExamPdf = (exam: Exam) => {
  const popup = window.open("", "_blank");
  if (!popup) throw new Error("Trình duyệt đang chặn cửa sổ xuất PDF. Hãy cho phép pop-up và thử lại.");
  popup.opener = null;
  popup.document.open();
  popup.document.write(buildExamDocument(exam));
  popup.document.close();
  popup.addEventListener("load", () => {
    popup.focus();
    popup.print();
  }, { once: true });
};

export type ExamStatus = "DRAFT" | "SCHEDULED" | "OPEN" | "CLOSED";

export const getExamStatus = (exam: Exam): ExamStatus => {
  if (!exam.isPublished) return "DRAFT";
  if (!exam.time) return "OPEN";
  const start = new Date(exam.time.replace(" ", "T"));
  const end = new Date(start.getTime() + exam.durationMinutes * 60_000);
  const now = new Date();
  if (now < start) return "SCHEDULED";
  if (now > end) return "CLOSED";
  return "OPEN";
};
