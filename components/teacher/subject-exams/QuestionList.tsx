import React from "react";
import Button from "../../Button";
import Input from "../../Input";
import type { Question } from "../../../types";

interface QuestionListProps {
  questions: Question[];
  searchKeyword: string;
  onSearchChange: (keyword: string) => void;
  onOpenImportModal: () => void;
  onOpenCreateModal: () => void;
  selectedQuestionIds: Set<number>;
  onToggleQuestionSelection: (questionId: number) => void;
  onEditQuestion: (questionId: number) => void;
  onDeleteQuestion: (questionId: number) => void;
  onAssignSelected: () => void;
}

const QuestionList: React.FC<QuestionListProps> = ({
  questions,
  searchKeyword,
  onSearchChange,
  onOpenImportModal,
  onOpenCreateModal,
  selectedQuestionIds,
  onToggleQuestionSelection,
  onEditQuestion,
  onDeleteQuestion,
  onAssignSelected,
}) => {
  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
        <h3 className="text-xl font-bold text-slate-800">
          Ngân hàng câu hỏi ({questions.length})
        </h3>
        <div className="flex items-center gap-2">
          <Input
            id="search"
            placeholder="Tìm kiếm câu hỏi..."
            className="w-full md:w-64"
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <Button variant="light" onClick={onOpenImportModal}>
            Import
          </Button>
          <Button variant="secondary" onClick={onOpenCreateModal}>
            Thêm câu hỏi
          </Button>
        </div>
      </div>

      {selectedQuestionIds.size > 0 && (
        <div className="bg-sky-100 border border-sky-200 p-3 rounded-md mb-4 flex justify-between items-center sticky top-20 z-10">
          <span className="font-medium text-sky-800">
            Đã chọn {selectedQuestionIds.size} câu hỏi
          </span>
          <Button size="sm" onClick={onAssignSelected}>
            Gán vào bài thi
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {questions.length > 0 ? (
          questions.map((q) => (
            <div
              key={q.id}
              className={`flex items-start gap-4 p-3 border-t rounded-lg transition-colors ${
                selectedQuestionIds.has(q.id) ? "bg-sky-50" : ""
              }`}
            >
              <input
                type="checkbox"
                className="h-5 w-5 mt-1 text-sky-600 rounded border-gray-300 focus:ring-sky-500 cursor-pointer flex-shrink-0"
                checked={selectedQuestionIds.has(q.id)}
                onChange={() => onToggleQuestionSelection(q.id)}
              />
              <div
                className="text-slate-800 flex-1"
                dangerouslySetInnerHTML={{ __html: q.content }}
              ></div>
              <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                <button
                  onClick={() => onEditQuestion(q.id)}
                  className="text-slate-500 hover:text-sky-600 p-1.5 rounded-md hover:bg-slate-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => onDeleteQuestion(q.id)}
                  className="text-slate-500 hover:text-red-600 p-1.5 rounded-md hover:bg-slate-100"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-slate-500 py-8">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mx-auto h-12 w-12 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-slate-800">
              Chưa có câu hỏi nào
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Hãy bắt đầu bằng cách thêm câu hỏi mới hoặc import từ file.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionList;
