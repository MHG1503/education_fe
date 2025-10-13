import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";

const dummyQuestions = [
  {
    id: 1,
    question: "Đâu là thủ đô của Việt Nam?",
    options: ["Thành phố Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Hà Nội"],
    answer: "Hà Nội",
  },
  {
    id: 2,
    question: "Kết quả của phép tính 2 + 2 * 2 là bao nhiêu?",
    options: ["8", "6", "4", "10"],
    answer: "6",
  },
  {
    id: 3,
    question: "Hành tinh nào gần Mặt Trời nhất?",
    options: ["Sao Hỏa", "Sao Kim", "Sao Thủy", "Trái Đất"],
    answer: "Sao Thủy",
  },

  ...Array.from({ length: 7 }, (_, i) => ({
    id: i + 4,
    question: `Đây là câu hỏi số ${i + 4}?`,
    options: [`Đáp án A`, `Đáp án B`, `Đáp án C`, `Đáp án D`],
    answer: "Đáp án A",
  })),
];

const QuizPage: React.FC = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes in seconds

  useEffect(() => {
    if (timeLeft === 0) {
      alert("Hết giờ làm bài!");
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleAnswerSelect = (questionId: number, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const currentQuestion = dummyQuestions[currentQuestionIndex];

  return (
    <Card>
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Kiểm tra 15 phút - Môn Toán
          </h2>
          <p className="text-slate-500">
            Câu hỏi {currentQuestionIndex + 1}/{dummyQuestions.length}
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

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-slate-900 mb-4">
              {currentQuestion.question}
            </h3>
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <label
                  key={index}
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    answers[currentQuestion.id] === option
                      ? "bg-sky-100 border-sky-500 shadow"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option}
                    checked={answers[currentQuestion.id] === option}
                    onChange={() =>
                      handleAnswerSelect(currentQuestion.id, option)
                    }
                    className="h-5 w-5 text-sky-600 focus:ring-sky-500"
                  />
                  <span className="ml-4 text-slate-700">{option}</span>
                </label>
              ))}
            </div>
          </div>
          {/* Navigation */}
          <div className="flex justify-between items-center mt-8">
            <Button
              onClick={() =>
                setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
              }
              disabled={currentQuestionIndex === 0}
              variant="light"
              className="font-medium"
            >
              Câu trước
            </Button>
            <Button
              onClick={() =>
                setCurrentQuestionIndex((prev) =>
                  Math.min(dummyQuestions.length - 1, prev + 1)
                )
              }
              disabled={currentQuestionIndex === dummyQuestions.length - 1}
              className="font-medium"
            >
              Câu sau
            </Button>
          </div>
        </div>

        {/* Question Palette */}
        <div className="lg:col-span-1 border-l pl-6">
          <h4 className="font-bold text-slate-800 mb-4">Danh sách câu hỏi</h4>
          <div className="grid grid-cols-5 gap-2">
            {dummyQuestions.map((q, index) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`flex items-center justify-center w-10 h-10 rounded font-medium border-2 transition ${
                  index === currentQuestionIndex
                    ? "bg-sky-600 text-white border-sky-600"
                    : answers[q.id]
                    ? "bg-green-200 text-green-800 border-green-300"
                    : "bg-white hover:bg-slate-100 border-slate-300"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <Button
            as={Link}
            to="/student"
            variant="success"
            className="w-full mt-6 text-center justify-center py-3"
          >
            Nộp bài
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default QuizPage;
