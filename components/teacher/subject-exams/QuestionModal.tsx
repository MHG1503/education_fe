import React, { useState, useEffect, useCallback, useRef } from "react";
import Button from "../../Button";
import apiService from "../../../services/api";
import type { Option, SaveQuestionRequest, QuestionType } from "../../../types";
import Input from "../../Input";
import MathEditorModal from "../../MathEditorModal";
import MathContent from "../../MathContent";

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingQuestionId: number | null;
  subjectId: number;
}

const QuestionModal: React.FC<QuestionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingQuestionId,
  subjectId,
}) => {
  const [content, setContent] = useState("");
  const [type, setType] = useState<QuestionType>("SINGLE_CHOICE");
  const [level, setLevel] = useState("easy"); // Changed to English value
  const [mark, setMark] = useState(1);
  const [options, setOptions] = useState<Option[]>([
    { content: "", isCorrect: true },
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // States and refs for MathLive integration
  const [isMathModalOpen, setIsMathModalOpen] = useState(false);
  const [mathTarget, setMathTarget] = useState<{
    type: "content" | "option";
    index?: number;
  } | null>(null);
  const [activeTextarea, setActiveTextarea] = useState<{
    element: HTMLTextAreaElement;
    selectionStart: number;
    selectionEnd: number;
  } | null>(null);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const optionRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  // Helper to map level from API (potentially Vietnamese) to state value (English)
  const levelApiToState = (apiLevel?: string): string => {
    if (!apiLevel) return "easy";
    const mapping: { [key: string]: string } = {
      Dễ: "easy",
      "Trung bình": "medium",
      Khó: "hard",
    };
    return mapping[apiLevel] || apiLevel; // Return mapped value or original if already English
  };

  const resetState = useCallback(() => {
    setContent("");
    setType("SINGLE_CHOICE");
    setLevel("easy"); // Changed to English value
    setMark(1);
    setOptions([
      { content: "", isCorrect: true },
      { content: "", isCorrect: false },
      { content: "", isCorrect: false },
      { content: "", isCorrect: false },
    ]);
  }, []);

  useEffect(() => {
    if (isOpen && editingQuestionId) {
      setIsLoading(true);
      apiService.questions
        .getDetail(editingQuestionId)
        .then((data) => {
          setContent(data.content);
          setType(data.type);
          setOptions(data.options);
          setLevel(levelApiToState(data.level)); // Use mapping function
          setMark(data.mark || 1);
        })
        .catch((err) => alert(`Lỗi tải câu hỏi: ${err.message}`))
        .finally(() => setIsLoading(false));
    } else if (isOpen) {
      resetState();
    }
  }, [isOpen, editingQuestionId, resetState]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index].content = value;
    setOptions(newOptions);
  };

  const handleCorrectChange = (index: number) => {
    const newOptions = options.map((opt, i) => {
      if (type === "SINGLE_CHOICE") {
        return { ...opt, isCorrect: i === index };
      }
      if (i === index) {
        return { ...opt, isCorrect: !opt.isCorrect };
      }
      return opt;
    });
    setOptions(newOptions);
  };

  const addOption = () => {
    setOptions([...options, { content: "", isCorrect: false }]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      alert("Một câu hỏi phải có ít nhất 2 đáp án.");
      return;
    }
    setOptions(options.filter((_, i) => i !== index));
  };

  // FIX: Removed event parameter to match Button's onClick prop type which expects `() => void`.
  // The button's `type` is "button", so `event.preventDefault()` is not strictly needed.
  const handleOpenMathModal = (target: {
    type: "content" | "option";
    index?: number;
  }) => {
    let textareaEl: HTMLTextAreaElement | null = null;
    if (target.type === "content") {
      textareaEl = contentRef.current;
    } else if (target.type === "option" && target.index !== undefined) {
      textareaEl = optionRefs.current[target.index];
    }

    if (textareaEl) {
      setActiveTextarea({
        element: textareaEl,
        selectionStart: textareaEl.selectionStart,
        selectionEnd: textareaEl.selectionEnd,
      });
      setMathTarget(target);
      setIsMathModalOpen(true);
    }
  };

  const handleInsertFormula = (latex: string, displayMode: "inline" | "block") => {
    if (!activeTextarea || !mathTarget) return;

    const { element, selectionStart, selectionEnd } = activeTextarea;
    const { value } = element;
    const formula = displayMode === "block" ? `\n$$${latex.trim()}$$\n` : ` $${latex.trim()}$ `;
    const newValue =
      value.substring(0, selectionStart) +
      formula +
      value.substring(selectionEnd);

    if (mathTarget.type === "content") {
      setContent(newValue);
    } else if (mathTarget.type === "option" && mathTarget.index !== undefined) {
      const newOptions = [...options];
      newOptions[mathTarget.index].content = newValue;
      setOptions(newOptions);
    }

    // After state update, focus back and set cursor position.
    setTimeout(() => {
      element.focus();
      const newCursorPos = selectionStart + formula.length;
      element.setSelectionRange(newCursorPos, newCursorPos);
    }, 50);

    setIsMathModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!content.trim()) {
      setFormError("Vui lòng nhập nội dung câu hỏi.");
      return;
    }
    if (options.some((opt) => !opt.content.trim())) {
      setFormError("Vui lòng nhập nội dung cho tất cả các đáp án.");
      return;
    }
    if (!options.some((opt) => opt.isCorrect)) {
      setFormError("Vui lòng chọn ít nhất một đáp án đúng.");
      return;
    }

    setIsSaving(true);
    const dataToSave: SaveQuestionRequest = {
      id: editingQuestionId,
      content,
      subjectId: subjectId,
      level,
      mark,
      options: options.map(({ id, ...rest }) => ({ ...rest, id: id || null })),
    };

    try {
      await apiService.questions.save(dataToSave);
      alert("Lưu câu hỏi thành công!");
      onSave();
      onClose();
    } catch (err) {
      if (err instanceof Error) setFormError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const textAreaClasses =
    "embedded-textarea block min-h-24 w-full resize-y border-0 bg-transparent px-0 py-2 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0 sm:text-sm";

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden bg-slate-100"
      >
        <div
          className="relative flex h-dvh w-full max-w-7xl flex-col overflow-hidden bg-white shadow-2xl xl:my-4 xl:h-[calc(100dvh-2rem)] xl:rounded-3xl xl:ring-1 xl:ring-slate-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header - Fixed */}
          <div className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-4 sm:px-6">
            <h3 className="text-xl font-bold text-slate-800">
              {editingQuestionId ? "Cập nhật câu hỏi" : "Tạo câu hỏi mới"}
            </h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors"
              type="button"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {isLoading ? (
            <div className="p-6 text-center text-slate-600">
              Đang tải câu hỏi...
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col flex-1 overflow-hidden"
            >
              {/* Scrollable Content */}
              <div className="mx-auto min-h-0 min-w-0 w-full max-w-5xl flex-1 overflow-y-auto px-4 py-5 space-y-6 sm:px-8">
                <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4 sm:p-5">
                  <p className="font-bold text-sky-950">Soạn câu hỏi theo cách thông thường</p>
                  <p className="mt-1 text-sm leading-6 text-sky-800">Bạn chỉ cần gõ nội dung bằng tiếng Việt. Khi cần phân số, căn, phương trình hóa học hoặc ký hiệu vật lý, chọn <strong>Thêm công thức</strong> và chọn mẫu trực quan.</p>
                  <ol className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                    {["Gõ phần chữ", "Đặt con trỏ tại vị trí cần chèn", "Chọn mẫu và điền số"].map((step, index) => <li key={step} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-sky-100"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">{index + 1}</span>{step}</li>)}
                  </ol>
                </div>
                {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{formError}</p>}
                {/* Question Content */}
                <div>
                  <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <label className="block text-sm font-medium text-slate-700">
                      Nội dung câu hỏi
                    </label>
                    {/* FIX: Changed onClick to pass a function without arguments to match Button's prop type. */}
                    <Button
                      type="button"
                      variant="light"
                      size="sm"
                      onClick={() => handleOpenMathModal({ type: "content" })}
                      className="py-1! px-2! text-xs"
                    >
                      + Thêm công thức
                    </Button>
                  </div>
                  <textarea
                    ref={contentRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Nhập nội dung câu hỏi..."
                    className={textAreaClasses}
                    rows={4}
                  />
                  {content.trim() && (
                    <div className="mt-3 rounded-xl border border-sky-100 bg-sky-50/70 p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-sky-700">Xem trước nội dung và công thức</p>
                      <MathContent content={content} className="leading-7 text-slate-800" />
                    </div>
                  )}
                </div>

                {/* Type, Level, Mark Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="questionType"
                      className="block text-sm font-medium text-slate-700 mb-2"
                    >
                      Loại câu hỏi
                    </label>
                    <select
                      id="questionType"
                      value={type}
                      onChange={(e) => setType(e.target.value as QuestionType)}
                      className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm text-sm bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                    >
                      <option value="SINGLE_CHOICE">Một đáp án</option>
                      <option value="MULTIPLE_CHOICE">Nhiều đáp án</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="questionLevel"
                      className="block text-sm font-medium text-slate-700 mb-2"
                    >
                      Độ khó
                    </label>
                    <select
                      id="questionLevel"
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm text-sm bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                    >
                      <option value="easy">Dễ</option>
                      <option value="medium">Trung bình</option>
                      <option value="hard">Khó</option>
                    </select>
                  </div>

                  <Input
                    id="questionMark"
                    label="Điểm số"
                    type="number"
                    value={mark}
                    onChange={(e) => setMark(Number(e.target.value))}
                    min={0}
                    step={0.5}
                  />
                </div>

                {/* Options */}
                <div className="space-y-3">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Các đáp án</p>
                      <p className="text-xs text-slate-500">
                        {type === "SINGLE_CHOICE" ? "Chọn một đáp án đúng bằng nút tròn." : "Có thể đánh dấu nhiều đáp án đúng."}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-slate-500">Tối thiểu 2 đáp án</span>
                  </div>
                  {options.map((opt, index) => (
                    <div
                      key={index}
                      className={`group rounded-2xl border p-3 transition sm:p-4 ${opt.isCorrect ? "border-emerald-400 bg-emerald-50/50 ring-1 ring-emerald-100" : "border-slate-200 bg-white hover:border-slate-300"}`}
                    >
                      <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
                        <label className="flex min-w-0 cursor-pointer items-center gap-3">
                          <input
                            type={type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                            name="correctOption"
                            checked={opt.isCorrect}
                            onChange={() => handleCorrectChange(index)}
                            className="h-5 w-5 shrink-0 cursor-pointer border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          />
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${opt.isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                            {String.fromCharCode(65 + index)}
                          </span>
                          <span className={`truncate text-sm font-semibold ${opt.isCorrect ? "text-emerald-800" : "text-slate-700"}`}>
                            {opt.isCorrect ? "Đáp án đúng" : `Đáp án ${index + 1}`}
                          </span>
                        </label>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="light"
                            size="sm"
                            onClick={() =>
                              handleOpenMathModal({ type: "option", index })
                            }
                            className="px-2! py-1! text-xs"
                          >
                            + Công thức
                          </Button>
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            disabled={options.length <= 2}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                            title={options.length <= 2 ? "Cần ít nhất 2 đáp án" : "Xóa đáp án"}
                            aria-label={`Xóa đáp án ${index + 1}`}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 shadow-sm focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-100">
                        <textarea
                          ref={(el) => {
                            optionRefs.current[index] = el;
                          }}
                          value={opt.content}
                          onChange={(e) =>
                            handleOptionChange(index, e.target.value)
                          }
                          placeholder={`Nội dung đáp án ${index + 1}...`}
                          className={textAreaClasses}
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="light"
                    size="sm"
                    onClick={addOption}
                  >
                    + Thêm đáp án
                  </Button>
                </div>
              </div>

              {/* Footer - Fixed */}
              <div className="flex shrink-0 flex-col-reverse gap-2 border-t bg-slate-50 px-4 py-4 sm:flex-row sm:justify-end sm:px-8">
                <Button
                  type="button"
                  variant="light"
                  onClick={onClose}
                  disabled={isSaving}
                >
                  Hủy
                </Button>
                <Button type="submit" variant="primary" disabled={isSaving}>
                  {isSaving ? "Đang lưu..." : "Lưu câu hỏi"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      <MathEditorModal
        isOpen={isMathModalOpen}
        onClose={() => setIsMathModalOpen(false)}
        onInsert={handleInsertFormula}
        insertLabel={mathTarget?.type === "option" ? "Chèn vào đáp án" : "Chèn vào câu hỏi"}
      />
    </>
  );
};

export default QuestionModal;
