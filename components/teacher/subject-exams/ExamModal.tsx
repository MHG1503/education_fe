import React, { useState, useEffect } from "react";
import Button from "../../Button";
import Input from "../../Input";
import type { Exam, Question, SaveExamRequest } from "../../../types";

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveExamRequest) => Promise<void>;
  editingExam: Exam | null;
  subjectId: number;
  availableQuestions: Question[];
}

const ExamModal: React.FC<ExamModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingExam,
  subjectId,
  availableQuestions,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<number>>(
    new Set()
  );
  const [searchKeyword, setSearchKeyword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (editingExam) {
        setTitle(editingExam.title);
        setDescription(editingExam.description);
        {
          /* FIX: Corrected property 'duration' to 'durationMinutes' to match the Exam type definition. */
        }
        setDurationMinutes(editingExam.durationMinutes);
        const initialSelectedIds = new Set(
          editingExam.questions.map((q) => q.id)
        );
        setSelectedQuestionIds(initialSelectedIds);
      } else {
        setTitle("");
        setDescription("");
        setDurationMinutes(45);
        setSelectedQuestionIds(new Set());
      }
      setSearchKeyword("");
    }
  }, [editingExam, isOpen]);

  useEffect(() => {
    // Typeset MathJax when the filtered list changes
    if (isOpen && window.MathJax?.typesetPromise) {
      // Use a timeout to ensure the DOM has updated
      setTimeout(() => window.MathJax.typesetPromise(), 0);
    }
  }, [isOpen, searchKeyword, availableQuestions]);

  const handleToggleQuestion = (questionId: number) => {
    setSelectedQuestionIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    const allFilteredIds = filteredQuestions.map((q) => q.id);
    setSelectedQuestionIds(new Set(allFilteredIds));
  };

  const handleDeselectAll = () => {
    setSelectedQuestionIds(new Set());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || durationMinutes <= 0) {
      alert("Vui lòng nhập đầy đủ thông tin (Tiêu đề, Thời gian > 0).");
      return;
    }
    setIsSaving(true);
    const dataToSave: SaveExamRequest = {
      id: editingExam?.id || null,
      title: title.trim(),
      description: description.trim(),
      durationMinutes: durationMinutes,
      subjectId: subjectId,
      questionIds: Array.from(selectedQuestionIds),
    };

    try {
      await onSave(dataToSave);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const filteredQuestions = availableQuestions.filter((q) =>
    // A simple way to filter without parsing HTML
    q.content
      .toLowerCase()
      .replace(/<[^>]+>/g, " ")
      .includes(searchKeyword.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-5xl h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4 flex-shrink-0">
          <h3 className="text-xl font-bold text-slate-800">
            {editingExam ? "Cập nhật bài thi" : "Tạo bài thi mới"}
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
        {/* FIX: Add an ID to the form to link the external submit button. */}
        <form
          id="exam-modal-form"
          onSubmit={handleSubmit}
          className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden"
        >
          {/* Left Column: Form */}
          <div className="flex flex-col space-y-4">
            <Input
              id="examTitle"
              label="Tiêu đề bài thi"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Ví dụ: Đề thi giữa kỳ I"
            />
            <Input
              id="examDescription"
              label="Mô tả (tùy chọn)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn về bài thi"
            />
            <Input
              id="examDuration"
              label="Thời gian làm bài (phút)"
              type="number"
              value={String(durationMinutes)}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              required
            />
          </div>

          {/* Right Column: Question Selection */}
          <div className="flex flex-col overflow-hidden">
            <h4 className="font-bold text-slate-800 mb-2">Chọn câu hỏi</h4>
            <Input
              id="questionSearch"
              placeholder="Tìm kiếm trong ngân hàng câu hỏi..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <div className="flex justify-between items-center mt-2 mb-2 text-sm">
              <span className="font-medium text-slate-700">
                Đã chọn: {selectedQuestionIds.size} /{" "}
                {availableQuestions.length}
              </span>
              <div>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-sky-600 hover:underline font-medium mr-4"
                >
                  Chọn tất cả
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="text-sky-600 hover:underline font-medium"
                >
                  Bỏ chọn tất cả
                </button>
              </div>
            </div>
            <div className="flex-grow border rounded-md p-2 overflow-y-auto space-y-2 bg-slate-50">
              {filteredQuestions.map((q) => (
                <label
                  key={q.id}
                  className={`flex items-start gap-3 p-2 border rounded-md cursor-pointer transition-colors ${
                    selectedQuestionIds.has(q.id)
                      ? "bg-sky-100 border-sky-300"
                      : "bg-white hover:bg-slate-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="h-5 w-5 mt-1 text-sky-600 rounded flex-shrink-0"
                    checked={selectedQuestionIds.has(q.id)}
                    onChange={() => handleToggleQuestion(q.id)}
                  />
                  <div
                    className="flex-1 text-sm text-slate-800"
                    dangerouslySetInnerHTML={{ __html: q.content }}
                  ></div>
                </label>
              ))}
            </div>
          </div>
        </form>
        <div className="flex justify-end gap-2 pt-4 border-t flex-shrink-0">
          <Button
            type="button"
            variant="light"
            onClick={onClose}
            disabled={isSaving}
          >
            Hủy
          </Button>
          {/* FIX: Remove the problematic onClick handler and add the `form` attribute to link this button to the form. */}
          <Button type="submit" form="exam-modal-form" disabled={isSaving}>
            {isSaving ? "Đang lưu..." : "Lưu bài thi"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ExamModal;
