import React from "react";

interface QuizHeaderProps {
  title: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  timeLeft: number;
}

const QuizHeader: React.FC<QuizHeaderProps> = ({
  title,
  currentQuestionIndex,
  totalQuestions,
  timeLeft,
}) => {
  const formatTime = (seconds: number) => {
    if (seconds < 0) return "00:00";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours ? `${hours}:` : ""}${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="mt-1 text-sm font-medium text-slate-500">
          Câu hỏi {currentQuestionIndex + 1}/{totalQuestions}
        </p>
      </div>
      <div role="timer" aria-label="Thời gian còn lại" className={`flex w-fit shrink-0 items-center space-x-2 rounded-xl px-4 py-2.5 font-black tabular-nums ${timeLeft <= 300 ? "animate-pulse bg-red-100 text-red-700" : "bg-slate-900 text-white"}`}>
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
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>{formatTime(timeLeft)}</span>
      </div>
    </div>
  );
};

export default QuizHeader;
