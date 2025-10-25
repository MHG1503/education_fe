import React, { useEffect } from "react";
import type { Question, Option as OptionType } from "../../../types";

interface QuestionDisplayProps {
  question: Question;
  userAnswers: Record<number, number[]>;
  onAnswerSelect: (questionId: number, optionId: number) => void;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  userAnswers,
  onAnswerSelect,
}) => {
  const isMultipleChoice = question.type === "MULTIPLE_CHOICE";
  const selectedOptions = userAnswers[question.id] || [];

  useEffect(() => {
    // Trigger MathJax to re-render formulas when the question changes.
    if (window.MathJax?.typesetPromise) {
      window.MathJax.typesetPromise();
    }
  }, [question]);

  return (
    <div className="mb-6">
      {question.imageUrl && (
        <div className="mb-4">
          <img
            src={question.imageUrl}
            alt="Hình ảnh minh họa"
            className="max-w-full md:max-w-lg mx-auto rounded-lg shadow-sm"
          />
        </div>
      )}
      <h3
        className="text-xl font-semibold text-slate-900 mb-4"
        dangerouslySetInnerHTML={{ __html: question.content }}
      />
      <div className="space-y-3">
        {question.options.map((option: OptionType, index) => (
          <label
            key={option.id || index}
            className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
              selectedOptions.includes(option.id!)
                ? "bg-sky-100 border-sky-500 shadow"
                : "hover:bg-slate-50"
            }`}
          >
            <input
              type={isMultipleChoice ? "checkbox" : "radio"}
              name={`question-${question.id}`}
              value={option.id}
              checked={selectedOptions.includes(option.id!)}
              onChange={() => onAnswerSelect(question.id, option.id!)}
              className={`h-5 w-5 text-sky-600 focus:ring-sky-500 ${
                isMultipleChoice ? "rounded-sm" : ""
              }`}
            />
            <span
              className="ml-4 text-slate-700"
              dangerouslySetInnerHTML={{ __html: option.content }}
            />
          </label>
        ))}
      </div>
    </div>
  );
};

export default QuestionDisplay;
