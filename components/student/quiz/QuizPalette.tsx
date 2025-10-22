import React from "react";
import Button from "../../Button";
import type { Question } from "../../../types";

interface QuizPaletteProps {
  questions: Question[];
  currentQuestionIndex: number;
  userAnswers: Record<number, number[]>;
  onQuestionSelect: (index: number) => void;
  onSubmit: () => void;
}

const QuizPalette: React.FC<QuizPaletteProps> = ({
  questions,
  currentQuestionIndex,
  userAnswers,
  onQuestionSelect,
  onSubmit,
}) => {
  return (
    <div className="lg:col-span-1 border-l pl-6">
      <h4 className="font-bold text-slate-800 mb-4">Danh sách câu hỏi</h4>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, index) => (
          <button
            key={q.id}
            onClick={() => onQuestionSelect(index)}
            className={`flex items-center justify-center w-10 h-10 rounded font-medium border-2 transition ${
              index === currentQuestionIndex
                ? "bg-sky-600 text-white border-sky-600"
                : userAnswers[q.id]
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
      >
        Nộp bài
      </Button>
    </div>
  );
};

export default QuizPalette;
