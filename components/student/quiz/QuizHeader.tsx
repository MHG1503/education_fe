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
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="flex justify-between items-center border-b pb-4 mb-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-slate-500">
          Câu hỏi {currentQuestionIndex + 1}/{totalQuestions}
        </p>
      </div>
      <div className="flex items-center space-x-2 bg-red-100 text-red-700 font-bold px-4 py-2 rounded-lg">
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
