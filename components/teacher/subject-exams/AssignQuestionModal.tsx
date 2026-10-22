import React, { useState } from "react";
import Button from "../../Button";
import type { Exam } from "../../../types";

interface AssignQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (examId: number) => void;
  exams: Exam[];
  selectedQuestionCount: number;
}

const AssignQuestionModal: React.FC<AssignQuestionModalProps> = ({
  isOpen,
  onClose,
  onAssign,
  exams,
  selectedQuestionCount,
}) => {
  const [targetExamId, setTargetExamId] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (targetExamId) {
      onAssign(targetExamId);
    } else {
      alert("Vui lòng chọn một bài thi.");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-2 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative my-2 max-h-[calc(100dvh-1rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-slate-200 sm:my-4 sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            Gán câu hỏi vào bài thi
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="examSelect"
              className="block text-sm font-medium text-slate-700"
            >
              Chọn bài thi để gán {selectedQuestionCount} câu hỏi vào:
            </label>
            <select
              id="examSelect"
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm rounded-md"
              value={targetExamId ?? ""}
              onChange={(e) => setTargetExamId(Number(e.target.value) || null)}
            >
              <option value="">-- Chọn một bài thi --</option>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="light" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit">Xác nhận</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignQuestionModal;
