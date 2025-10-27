import React, { useState, useEffect, useCallback, useRef } from "react";
import Button from "../../Button";
import apiService from "../../../services/api";
import type { Option, SaveQuestionRequest, QuestionType } from "../../../types";
import Input from "../../Input";
import MathEditorModal from "../../MathEditorModal";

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

  const handleInsertFormula = (latex: string) => {
    if (!activeTextarea || !mathTarget) return;

    const { element, selectionStart, selectionEnd } = activeTextarea;
    const { value } = element;
    const formula = ` $$${latex.trim()}$$ `;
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

    if (!content.trim()) {
      alert("Vui lòng nhập nội dung câu hỏi.");
      return;
    }
    if (options.some((opt) => !opt.content.trim())) {
      alert("Vui lòng nhập nội dung cho tất cả các đáp án.");
      return;
    }
    if (!options.some((opt) => opt.isCorrect)) {
      alert("Vui lòng chọn ít nhất một đáp án đúng.");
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
      if (err instanceof Error) alert(`Lỗi: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const textAreaClasses =
    "block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm text-slate-900 bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500 sm:text-sm";

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header - Fixed */}
          <div className="flex justify-between items-center border-b px-6 py-4 shrink-0">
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
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
                {/* Question Content */}
                <div>
                  <div className="flex justify-between items-center mb-2">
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
                      Chèn công thức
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
                  <label className="block text-sm font-medium text-slate-700">
                    Các đáp án
                  </label>
                  {options.map((opt, index) => (
                    <div key={index} className="flex items-start gap-3 group">
                      <input
                        type={type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                        name="correctOption"
                        checked={opt.isCorrect}
                        onChange={() => handleCorrectChange(index)}
                        className="h-5 w-5 mt-2.5 text-sky-600 border-slate-300 focus:ring-sky-500 cursor-pointer shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex justify-end mb-1">
                          {/* FIX: Changed onClick to pass a function without arguments to match Button's prop type. */}
                          <Button
                            type="button"
                            variant="light"
                            size="sm"
                            onClick={() =>
                              handleOpenMathModal({ type: "option", index })
                            }
                            className="py-1! px-2! text-xs"
                          >
                            Chèn công thức
                          </Button>
                        </div>
                        {/* FIX: Wrapped ref callback in braces `{}` to ensure it returns void, matching the expected Ref type. */}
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
                      <div className="flex items-center mt-1.5 space-x-1">
                        <button
                          type="button"
                          onClick={() => removeOption(index)}
                          className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-all duration-200 opacity-0 group-hover:opacity-100"
                          title="Xóa đáp án"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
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
              <div className="flex justify-end gap-3 px-6 py-4 border-t bg-slate-50 shrink-0">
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
      />
    </>
  );
};

export default QuestionModal;
