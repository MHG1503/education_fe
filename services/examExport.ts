import type { Exam } from "../types";
import { renderMathContent } from "./mathContent";

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const renderImage = (url: string | null | undefined, width: number) =>
  url ? `<p class="figure"><img src="${escapeHtml(new URL(url, window.location.origin).href).replaceAll('"', "&quot;")}" width="${width}" alt="Hình minh họa"></p>` : "";
// Word bỏ qua white-space trong CSS, cần <br> để giữ dòng thơ, đoạn trích.
const renderLines = (content: string) => renderMathContent(content).replaceAll("\n", "<br>");

const buildExamDocument = (exam: Exam) => {
  const questions = exam.questions.map((question, index) => `
    <section class="question">
      <h3>Câu ${index + 1} <span>${question.mark ?? 1} điểm</span></h3>
      <div class="content">${renderLines(question.content)}</div>
      ${renderImage(question.imageUrl, 320)}
      <ol type="A">${question.options.map((option) => `<li>${renderLines(option.content)}${renderImage(option.imageUrl, 160)}</li>`).join("")}</ol>
    </section>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(exam.title)}</title>
    <style>@page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;color:#172033;line-height:1.55;max-width:800px;margin:auto}header{text-align:center;border-bottom:2px solid #0ea5e9;padding-bottom:16px;margin-bottom:24px}h1{font-size:24px;margin:0 0 8px}.meta{color:#475569}.question{break-inside:avoid;margin:0 0 22px}.question h3{font-size:16px;margin:0 0 8px}.question h3 span{float:right;color:#64748b;font-weight:normal}.content{font-weight:600}li{padding:4px 0}.figure{margin:8px 0}.figure img{max-width:100%;height:auto}.rendered-formula{display:inline-flex;align-items:center;vertical-align:middle;margin:0 .14em}.rendered-formula math{font-size:1.08em}.rendered-formula-block{display:flex;justify-content:center;margin:10px 0}.footer{margin-top:32px;border-top:1px solid #cbd5e1;padding-top:12px;color:#64748b;font-size:12px}</style>
    </head><body><header><p>LEARNOVA</p><h1>${escapeHtml(exam.title)}</h1><div class="meta">${escapeHtml(exam.subject?.subjectName || "")} · ${exam.durationMinutes} phút · ${exam.questions.length} câu</div></header>${questions}<div class="footer">Họ và tên: ............................................................ Lớp: ........................</div></body></html>`;
};

const toBase64 = async (blob: Blob) => {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  return dataUrl.slice(dataUrl.indexOf(",") + 1).replace(/.{76}/g, "$&\r\n");
};

/** Gói hình vào cùng file (MHTML) để đề mở được khi không có mạng hoặc địa chỉ web đã đổi. */
const embedImages = async (html: string, imageUrls: string[]) => {
  const boundary = "----=_LEARNOVA_DE_THI";
  const part = (type: string, location: string, body: string) =>
    `--${boundary}\r\nContent-Type: ${type}\r\nContent-Transfer-Encoding: base64\r\nContent-Location: ${location}\r\n\r\n${body}\r\n\r\n`;
  const images = await Promise.all(imageUrls.map(async (url) => {
    const location = new URL(url, window.location.origin).href;
    const response = await fetch(location);
    if (!response.ok) throw new Error("Không tải được hình trong đề nên chưa xuất được file Word. Hãy thử lại.");
    const image = await response.blob();
    return part(image.type, location, await toBase64(image));
  }));
  const page = part('text/html; charset="utf-8"', `${window.location.origin}/de-thi.htm`, await toBase64(new Blob([html])));
  return `MIME-Version: 1.0\r\nContent-Type: multipart/related; type="text/html"; boundary="${boundary}"\r\n\r\n${page}${images.join("")}--${boundary}--\r\n`;
};

export const exportExamWord = async (exam: Exam) => {
  const html = buildExamDocument(exam);
  const imageUrls = [...new Set(exam.questions.flatMap((question) => [question.imageUrl, ...question.options.map((option) => option.imageUrl)]).filter((url): url is string => Boolean(url)))];
  const blob = new Blob([imageUrls.length ? await embedImages(html, imageUrls) : html], { type: "application/msword;charset=utf-8" });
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

/** Lúc đề tự đóng. Đề không đặt giờ mở thì không bao giờ tự đóng. */
export const getExamEnd = (time: string | undefined | null, durationMinutes: number) =>
  time ? new Date(new Date(time.replace(" ", "T")).getTime() + durationMinutes * 60_000) : null;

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
