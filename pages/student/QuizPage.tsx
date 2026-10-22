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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const storageKey = `exam-draft-${examId}`;

  const handleSubmit = useCallback(async () => {
    if (!exam || isSubmitting) return;

    const finishedAt = new Date();
    const startedAtISO = startTime
      ? startTime.toISOString()
      : finishedAt.toISOString();
    const finishedAtISO = finishedAt.toISOString();

    const userAnswersToSubmit: UserAnswerRequest[] = Object.entries(
      answers
    ).flatMap<UserAnswerRequest>(([questionId, selectedOptions]) => {
      if (selectedOptions.length === 0) {
        return [{ questionId: Number(questionId), selectedOptionId: null }];
      }
      return selectedOptions.map((optionId) => ({
        questionId: Number(questionId),
        selectedOptionId: optionId,
      }));
    });

    try {
      setIsSubmitting(true);
      let receipt = await apiService.exam_results.submitExam({
        examId: exam.id,
        answerRequests: userAnswersToSubmit,
        startedAt: startedAtISO,
        finishedAt: finishedAtISO,
      });
      localStorage.removeItem(storageKey);
      for (let attempt = 0; attempt < 30 && (receipt.status === "PENDING" || receipt.status === "PROCESSING"); attempt += 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
        receipt = await apiService.exam_results.getSubmissionStatus(receipt.submissionId);
      }
      if (receipt.status === "FAILED") throw new Error(receipt.message);
      alert(receipt.status === "COMPLETED"
        ? `Nộp bài thành công! Điểm của bạn: ${receipt.score?.toFixed(1) ?? "0.0"}`
        : "Bài làm đã được lưu an toàn và đang chờ chấm điểm.");
      navigate("/student/history");
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi nộp bài: ${err.message}`);
      } else {
        alert("Đã xảy ra lỗi không xác định khi nộp bài.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [exam, answers, navigate, startTime, isSubmitting, storageKey]);

  useEffect(() => {
    if (isNaN(examId)) {
      setError("ID bài thi không hợp lệ.");
      setIsLoading(false);
      return;
    }

    const fetchExam = async () => {
      try {
        setIsLoading(true);
        const examData = await apiService.exams.getAvailableDetail(examId);
        setExam(examData);
        setTimeLeft(examData.durationMinutes * 60); // Convert minutes to seconds
        setStartTime(new Date()); // Set start time when exam loads
        const draft = localStorage.getItem(storageKey);
        if (draft) setAnswers(JSON.parse(draft));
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
  }, [examId, storageKey]);

  useEffect(() => {
    if (exam) localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, exam, storageKey]);

  useEffect(() => {
    const preventAccidentalLeave = (event: BeforeUnloadEvent) => {
      if (!exam || isSubmitting) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", preventAccidentalLeave);
    return () => window.removeEventListener("beforeunload", preventAccidentalLeave);
  }, [exam, isSubmitting]);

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

  const answeredCount = exam.questions.filter((question) => (answers[question.id]?.length ?? 0) > 0).length;

  return (
    <div className="mx-auto max-w-7xl space-y-4">
    <Card className="overflow-hidden p-0">
      <div className="h-1.5 bg-slate-100"><div className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all" style={{ width: `${(answeredCount / exam.questions.length) * 100}%` }} /></div>
      <div className="p-5 md:p-7">
      <QuizHeader
        title={exam.title}
        currentQuestionIndex={currentQuestionIndex}
        totalQuestions={exam.questions.length}
        timeLeft={timeLeft}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Main Content */}
        <div className="lg:col-span-3">
          <QuestionDisplay
            question={currentQuestion}
            userAnswers={answers}
            onAnswerSelect={handleAnswerSelect}
          />
          {/* Navigation */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-between">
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
          onSubmit={() => {
            if (window.confirm(`Bạn đã trả lời ${answeredCount}/${exam.questions.length} câu. Xác nhận nộp bài?`)) void handleSubmit();
          }}
          isSubmitting={isSubmitting}
        />
      </div>
      </div>
    </Card>
    <p className="text-center text-xs text-slate-500">Đáp án được tự động lưu trên thiết bị này. Đừng đóng trình duyệt khi đang nộp bài.</p>
    </div>
  );
};

export default QuizPage;
