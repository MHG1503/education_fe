import React, { useState, useEffect, useCallback } from "react";
import Button from "../../Button";
import MathEditor from "../../MathEditor";
import apiService from "../../../services/api";
import type { Option, SaveQuestionRequest, QuestionType } from "../../../types";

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
  const [options, setOptions] = useState<Option[]>([
    { content: "", isCorrect: true },
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const resetState = useCallback(() => {
    setContent("");
    setType("SINGLE_CHOICE");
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
      type,
      subjectId: subjectId,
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

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-4xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            {editingQuestionId ? "Cập nhật câu hỏi" : "Tạo câu hỏi mới"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800"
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
          <p>Đang tải câu hỏi...</p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 max-h-[80vh] overflow-y-auto pr-2"
          >
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                Nội dung câu hỏi
              </label>
              <MathEditor value={content} onChange={setContent} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                Loại câu hỏi
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as QuestionType)}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm rounded-md"
              >
                <option value="SINGLE_CHOICE">Một đáp án</option>
                <option value="MULTIPLE_CHOICE">Nhiều đáp án</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-600">
                Các đáp án
              </label>
              {options.map((opt, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type={type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                    name="correctOption"
                    checked={opt.isCorrect}
                    onChange={() => handleCorrectChange(index)}
                    className="h-5 w-5 text-sky-600"
                  />
                  <div className="flex-grow">
                    <MathEditor
                      value={opt.content}
                      onChange={(val) => handleOptionChange(index, val)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50"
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
              ))}
            </div>
            <Button type="button" variant="light" size="sm" onClick={addOption}>
              Thêm đáp án
            </Button>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                type="button"
                variant="light"
                onClick={onClose}
                disabled={isSaving}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Đang lưu..." : "Lưu câu hỏi"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default QuestionModal;
