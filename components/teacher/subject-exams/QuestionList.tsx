import React, { useState, useEffect, useRef } from "react";
import Button from "../../Button";
import Input from "../../Input";
import type { Question } from "../../../types";

interface QuestionListProps {
  questions: Question[];
  totalQuestions: number;
  searchKeyword: string;
  onSearchChange: (keyword: string) => void;
  onOpenImportModal: () => void;
  onOpenCreateModal: () => void;
  onEditQuestion: (questionId: number) => void;
  onDeleteQuestion: (questionId: number) => void;
}

const QuestionList: React.FC<QuestionListProps> = ({
  questions,
  totalQuestions,
  searchKeyword,
  onSearchChange,
  onOpenImportModal,
  onOpenCreateModal,
  onEditQuestion,
  onDeleteQuestion,
}) => {
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(
    null
  );
  const containerRef = useRef<HTMLDivElement>(null);

  // Render MathJax khi questions thay đổi
  useEffect(() => {
    const renderMath = async () => {
      if (window.MathJax?.typesetPromise) {
        try {
          // Đợi MathJax khởi động xong
          await window.MathJax.startup.promise;

          // Clear cache cũ
          if (containerRef.current) {
            window.MathJax.typesetClear([containerRef.current]);
          }

          // Render lại
          await window.MathJax.typesetPromise(
            containerRef.current ? [containerRef.current] : undefined
          );
        } catch (err) {
          console.error("MathJax rendering error:", err);
        }
      }
    };

    // Delay nhỏ để đảm bảo DOM đã render
    const timer = setTimeout(renderMath, 50);
    return () => clearTimeout(timer);
  }, [questions, expandedQuestionId]);

  return (
    <div ref={containerRef}>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
        <h3 className="text-xl font-bold text-slate-800">
          Ngân hàng câu hỏi ({totalQuestions})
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

      <div className="space-y-1">
        {questions.length > 0 ? (
          questions.map((q) => (
            <div key={q.id} className="border-t">
              <div
                className="flex items-start gap-3 p-3 cursor-pointer hover:bg-slate-50 rounded-lg transition-colors duration-200"
                onClick={() =>
                  setExpandedQuestionId(
                    expandedQuestionId === q.id ? null : q.id
                  )
                }
              >
                <div className="flex-shrink-0 pt-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${
                      expandedQuestionId === q.id ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
                <div
                  className="text-slate-800 flex-1"
                  dangerouslySetInnerHTML={{ __html: q.content }}
                />
                <div
                  className="flex items-center gap-2 ml-4 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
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
              {expandedQuestionId === q.id && (
                <div className="pl-11 pr-4 pb-3">
                  {q.imageUrl && (
                    <div className="mb-3 p-2 border rounded-md bg-slate-100">
                      <img
                        src={q.imageUrl}
                        alt="Hình ảnh câu hỏi"
                        className="max-w-xs max-h-48 object-contain rounded-md mx-auto"
                      />
                    </div>
                  )}
                  <div className="space-y-2 bg-slate-50 p-3 rounded-md border">
                    {q.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`flex items-start p-2 rounded-md text-sm ${
                          opt.isCorrect
                            ? "bg-green-100 font-medium text-green-900"
                            : "text-slate-700"
                        }`}
                      >
                        {opt.isCorrect ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-green-600 mr-2 flex-shrink-0"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-slate-400 mr-2 flex-shrink-0"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100 2h6a1 1 0 100-2H7z" />
                          </svg>
                        )}
                        <div
                          className="flex-1"
                          dangerouslySetInnerHTML={{ __html: opt.content }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
