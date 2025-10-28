import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { Exam, Question, UserAnswerRequest } from "../../types";
import QuizHeader from "../../components/student/quiz/QuizHeader";
import QuestionDisplay from "../../components/student/quiz/QuestionDisplay";
import QuizPalette from "../../components/student/quiz/QuizPalette";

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
  const [startTime, setStartTime] = useState<Date | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!exam) return;

    const finishedAt = new Date();
    const startedAtISO = startTime
      ? startTime.toISOString()
      : finishedAt.toISOString();
    const finishedAtISO = finishedAt.toISOString();

    const userAnswersToSubmit: UserAnswerRequest[] = Object.entries(
      answers
    ).flatMap(([questionId, selectedOptions]) => {
      if (selectedOptions.length === 0) {
        return [{ questionId: Number(questionId), selectedOptionId: null }];
      }
      return selectedOptions.map((optionId) => ({
        questionId: Number(questionId),
        selectedOptionId: optionId,
      }));
    });

    try {
      await apiService.exam_results.submitExam({
        examId: exam.id,
        answerRequests: userAnswersToSubmit,
        startedAt: startedAtISO,
        finishedAt: finishedAtISO,
      });
      alert("Nộp bài thành công!");
      navigate("/student/history");
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi nộp bài: ${err.message}`);
      } else {
        alert("Đã xảy ra lỗi không xác định khi nộp bài.");
      }
    }
  }, [exam, answers, navigate, startTime]);

  useEffect(() => {
    if (isNaN(examId)) {
      setError("ID bài thi không hợp lệ.");
      setIsLoading(false);
      return;
    }

    const fetchExam = async () => {
      try {
        setIsLoading(true);
        const examData = await apiService.exams.getDetail(examId);
        setExam(examData);
        setTimeLeft(examData.durationMinutes * 60); // Convert minutes to seconds
        setStartTime(new Date()); // Set start time when exam loads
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

  const handleAnswerSelect = useCallback(
    (questionId: number, optionId: number) => {
      const question = exam?.questions.find((q) => q.id === questionId);
      if (!question) return;

      const isMultipleChoice = question.type === "MULTIPLE_CHOICE";

      setAnswers((prev) => {
        const existingSelection = prev[questionId] || [];
        let newSelection;

        if (isMultipleChoice) {
          // For multiple choice, toggle selection
          if (existingSelection.includes(optionId)) {
            newSelection = existingSelection.filter((id) => id !== optionId);
          } else {
            newSelection = [...existingSelection, optionId];
          }
        } else {
          // For single choice, just set the new selection
          newSelection = [optionId];
        }

        return { ...prev, [questionId]: newSelection };
      });
    },
    [exam]
  );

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
      <QuizHeader
        title={exam.title}
        currentQuestionIndex={currentQuestionIndex}
        totalQuestions={exam.questions.length}
        timeLeft={timeLeft}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3">
          <QuestionDisplay
            question={currentQuestion}
            userAnswers={answers}
            onAnswerSelect={handleAnswerSelect}
          />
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

        <QuizPalette
          questions={exam.questions}
          currentQuestionIndex={currentQuestionIndex}
          userAnswers={answers}
          onQuestionSelect={setCurrentQuestionIndex}
          onSubmit={handleSubmit}
        />
      </div>
    </Card>
  );
};

export default QuizPage;
