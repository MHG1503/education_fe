import type { FormulaSubject } from "./formulaTemplates";

/** Một ký hiệu chèn nhanh; `close` có giá trị thì bao quanh đoạn chữ đang chọn. */
export type QuickSymbol = { label: string; open: string; close?: string };

export interface SubjectProfile {
  formula: FormulaSubject;
  symbols: QuickSymbol[];
  contentPlaceholder: string;
  imageHint: string;
}

const symbols = (list: string): QuickSymbol[] => list.split(" ").map((label) => ({ label, open: label }));

const MATH: SubjectProfile = {
  formula: "math",
  symbols: symbols("² ³ √ π ° ∠ △ ⊥ ∥ ≤ ≥ ≠ ± × ÷ ∈ ∪ ∩ ∞ ⇒ ⇔"),
  contentPlaceholder: "Ví dụ: Cho tam giác ABC vuông tại A như hình vẽ. Độ dài cạnh BC bằng:",
  imageHint: "Hình học, đồ thị, bảng biến thiên",
};
const PHYSICS: SubjectProfile = {
  formula: "phys",
  symbols: symbols("² ³ ⁻¹ Δ Ω λ μ ρ φ ω π α ° °C · × ≈ →"),
  contentPlaceholder: "Ví dụ: Cho mạch điện như hình vẽ. Cường độ dòng điện qua R₁ bằng:",
  imageHint: "Mạch điện, đồ thị, sơ đồ thí nghiệm",
};
const CHEMISTRY: SubjectProfile = {
  formula: "chem",
  symbols: symbols("₂ ₃ ₄ ₅ ₆ → ⇌ ↑ ↓ ⁺ ⁻ ²⁺ ³⁺ ²⁻ °C Δ"),
  contentPlaceholder: "Ví dụ: Cho sơ đồ điều chế khí như hình vẽ. Khí X là:",
  imageHint: "Sơ đồ thí nghiệm, công thức cấu tạo",
};
const BIOLOGY: SubjectProfile = {
  formula: "bio",
  symbols: symbols("♂ ♀ × → F₁ F₂ ₂ ₃ ⁺ ⁻ α β %"),
  contentPlaceholder: "Ví dụ: Quan sát hình tế bào dưới đây. Bào quan số 1 là:",
  imageHint: "Tế bào, sơ đồ phả hệ, chuỗi thức ăn",
};
const ENGLISH: SubjectProfile = {
  formula: "math",
  symbols: [{ label: "______", open: "______" }, { label: "/ /", open: "/", close: "/" }, ...symbols("ˈ ə ɪ iː æ ʌ ɑː ɒ ɔː ʊ uː ɜː θ ð ʃ ʒ ŋ tʃ dʒ")],
  contentPlaceholder: "Dán đoạn đọc hiểu trước (nếu có), xuống dòng rồi nhập câu hỏi.",
  imageHint: "Biển báo, tranh mô tả, thông báo",
};
const GENERAL: SubjectProfile = {
  formula: "math",
  symbols: [{ label: "“ ”", open: "“", close: "”" }, { label: "( )", open: "(", close: ")" }, ...symbols("– … • → % °C km²")],
  contentPlaceholder: "Dán đoạn trích, ngữ liệu trước (nếu có), xuống dòng rồi nhập câu hỏi.",
  imageHint: "Tranh ảnh, bản đồ, bìa sách, biểu đồ",
};

const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase().trim();

export const profileForSubject = (subjectName: string): SubjectProfile => {
  const name = normalize(subjectName);
  if (/^(toan|dai so|hinh hoc|giai tich|math)/.test(name)) return MATH;
  if (/^(vat ly|vat li|physics)/.test(name)) return PHYSICS;
  if (/^(hoa|chemistry)/.test(name)) return CHEMISTRY;
  if (/^(sinh|biology)/.test(name)) return BIOLOGY;
  if (/(tieng anh|english|ngoai ngu)/.test(name)) return ENGLISH;
  return GENERAL;
};
