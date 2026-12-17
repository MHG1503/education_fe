import React from "react";
import Button from "../../Button";
import type { Question } from "../../../types";

interface QuizPaletteProps {
  questions: Question[];
  currentQuestionIndex: number;
  userAnswers: Record<number, number[]>;
  onQuestionSelect: (index: number) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

const QuizPalette: React.FC<QuizPaletteProps> = ({
  questions,
  currentQuestionIndex,
  userAnswers,
  onQuestionSelect,
  onSubmit,
  isSubmitting = false,
}) => {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-1 lg:sticky lg:top-28 lg:self-start">
      <h4 className="font-bold text-slate-800 mb-4">Danh sách câu hỏi</h4>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
        {questions.map((q, index) => (
          <button
            key={q.id}
            type="button"
            aria-label={`Câu ${index + 1}, ${userAnswers[q.id]?.length ? "đã trả lời" : "chưa trả lời"}`}
            aria-current={index === currentQuestionIndex ? "step" : undefined}
            onClick={() => onQuestionSelect(index)}
            className={`flex items-center justify-center h-10 w-full max-w-12 rounded-lg font-semibold border-2 transition ${
              index === currentQuestionIndex
                ? "bg-sky-600 text-white border-sky-600"
                : userAnswers[q.id]?.length
                ? "bg-green-200 text-green-800 border-green-300"
                : "bg-white hover:bg-slate-100 border-slate-300"
            }`}
          >
            {index + 1}
          </button>
        ))}
      </div>
      <Button
        onClick={onSubmit}
        variant="success"
        className="w-full mt-6 text-center justify-center py-3"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Đang nộp..." : "Nộp bài"}
      </Button>
      <div className="mt-4 flex items-center gap-4 text-xs text-slate-500"><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded bg-green-200" />Đã trả lời</span><span><i className="mr-1 inline-block h-2.5 w-2.5 rounded bg-white ring-1 ring-slate-300" />Chưa trả lời</span></div>
    </aside>
  );
};

export default QuizPalette;
