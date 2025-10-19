import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { getExamDetail, submitExam } from "../../services/api";
import type { Exam, Question, Option, UserAnswer } from "../../types";

const QuizPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const examId = Number(quizId);

  const [exam, setExam] = useState<Exam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number[]>>({}); // questionId: [optionId]
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!exam) return;

    const userAnswers: UserAnswer[] = Object.entries(answers).map(
      ([questionId, selectedOptions]) => ({
        questionId: Number(questionId),
        selectedOptions: selectedOptions,
      })
    );

    try {
      await submitExam({ examId: exam.id, answers: userAnswers });
      alert("Nộp bài thành công!");
      navigate("/student/history");
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi nộp bài: ${err.message}`);
      } else {
        alert("Đã xảy ra lỗi không xác định khi nộp bài.");
      }
    }
  }, [exam, answers, navigate, examId]);

  useEffect(() => {
    if (isNaN(examId)) {
      setError("ID bài thi không hợp lệ.");
      setIsLoading(false);
      return;
    }

    const fetchExam = async () => {
      try {
        setIsLoading(true);
        const examData = await getExamDetail(examId);
        setExam(examData);
        setTimeLeft(examData.duration * 60);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Đã xảy ra lỗi không xác định.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchExam();
  }, [examId]);

  useEffect(() => {
    if (timeLeft === 0 && exam) {
      handleSubmit();
      return;
    }
    if (timeLeft < 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, exam, handleSubmit]);

  const handleAnswerSelect = (questionId: number, optionId: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: [optionId] }));
  };

  const formatTime = (seconds: number) => {
    if (seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  if (isLoading)
    return (
      <Card>
        <p>Đang tải đề thi...</p>
      </Card>
    );
  if (error)
    return (
      <Card>
        <p className="text-red-500">Lỗi: {error}</p>
      </Card>
    );
  if (!exam)
    return (
      <Card>
        <p>Không tìm thấy bài thi.</p>
      </Card>
    );

  const currentQuestion: Question | undefined =
    exam.questions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <Card>
        <p>Câu hỏi không hợp lệ.</p>
      </Card>
    );
  }

  return (
    <Card>
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{exam.title}</h2>
          <p className="text-slate-500">
            Câu hỏi {currentQuestionIndex + 1}/{exam.questions.length}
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
              {currentQuestion.content}
            </h3>
            <div className="space-y-3">
              {currentQuestion.options.map((option: Option, index) => (
                <label
                  key={option.id || index}
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                    answers[currentQuestion.id]?.includes(option.id!)
                      ? "bg-sky-100 border-sky-500 shadow"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option.id}
                    checked={answers[currentQuestion.id]?.includes(option.id!)}
                    onChange={() =>
                      handleAnswerSelect(currentQuestion.id, option.id!)
                    }
                    className="h-5 w-5 text-sky-600 focus:ring-sky-500"
                  />
                  <span className="ml-4 text-slate-700">{option.content}</span>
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
                  Math.min(exam.questions.length - 1, prev + 1)
                )
              }
              disabled={currentQuestionIndex === exam.questions.length - 1}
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
            {exam.questions.map((q, index) => (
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
            onClick={handleSubmit}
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
