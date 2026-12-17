import React, { memo } from "react";
import type { Question, Option as OptionType } from "../../../types";
import MathContent from "../../MathContent";
import QuestionImage from "../../QuestionImage";

interface QuestionDisplayProps {
  question: Question;
  userAnswers: Record<number, number[]>;
  onAnswerSelect: (questionId: number, optionId: number) => void;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = memo(
  ({ question, userAnswers, onAnswerSelect }) => {
    const isMultipleChoice = question.type === "MULTIPLE_CHOICE";
    const selectedOptions = userAnswers[question.id] || [];

    return (
      <div className="mb-6 rounded-2xl bg-slate-50/70 p-4 ring-1 ring-slate-200 md:p-6">
        <MathContent content={question.content} className="mb-5 text-xl font-semibold leading-8 text-slate-900" />
        <QuestionImage src={question.imageUrl} alt="Hình của câu hỏi" className="mb-5 rounded-xl bg-white p-3 ring-1 ring-slate-200" />
        {isMultipleChoice && <p className="mb-3 text-sm font-semibold text-sky-700">Câu này có thể chọn nhiều đáp án.</p>}
        <div className="space-y-3">
          {question.options.map((option: OptionType, index) => (
            <label
              key={option.id || index}
              className={`flex items-center rounded-xl border bg-white p-4 cursor-pointer transition-all ${
                selectedOptions.includes(option.id!)
                  ? "border-sky-500 bg-sky-50 shadow-sm ring-2 ring-sky-100"
                  : "border-slate-200 hover:border-sky-300 hover:bg-sky-50/30"
              }`}
            >
              <input
                type={isMultipleChoice ? "checkbox" : "radio"}
                name={`question-${question.id}`}
                value={option.id ?? undefined}
                checked={selectedOptions.includes(option.id!)}
                onChange={() => {
                  if (option.id != null) {
                    onAnswerSelect(question.id, option.id);
                  }
                }}
                disabled={option.id == null}
                className={`h-5 w-5 shrink-0 text-sky-600 focus:ring-sky-500 ${
                  isMultipleChoice ? "rounded-sm" : ""
                }`}
              />
              <span className="ml-4 min-w-0 flex-1 space-y-2">
                {option.content && <MathContent as="span" content={option.content} className="block text-slate-700" />}
                <QuestionImage src={option.imageUrl} alt={`Hình của phương án ${index + 1}`} size="option" zoomable={false} />
              </span>
            </label>
          ))}
        </div>
      </div>
    );
  }
);

export default QuestionDisplay;
