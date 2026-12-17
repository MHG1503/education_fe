import React, { useState, useEffect, useCallback, useRef } from "react";
import { App, Empty, Result, Skeleton } from "antd";
import { Link, useParams, useNavigate } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import { formatScore } from "../../services/examResult";
import type { Exam, Question, UserAnswerRequest } from "../../types";
import QuizHeader from "../../components/student/quiz/QuizHeader";
import QuestionDisplay from "../../components/student/quiz/QuestionDisplay";
import QuizPalette from "../../components/student/quiz/QuizPalette";

interface QuizDraft {
  startedAt: number;
  answers: Record<number, number[]>;
}

// Backend từ chối bài nộp sau giờ đóng đề, nên tự nộp sớm vài giây để bù độ trễ mạng.
const CLOSING_MARGIN_MS = 5_000;

const readDraft = (key: string): QuizDraft | null => {
  try {
    const draft = JSON.parse(localStorage.getItem(key) || "null") as QuizDraft | null;
    return draft && typeof draft.startedAt === "number" && draft.answers ? draft : null;
  } catch {
    return null;
  }
};

const getDeadline = (exam: Exam, startedAt: number) => {
  const durationMs = exam.durationMinutes * 60_000;
  const personalEnd = startedAt + durationMs;
  if (!exam.time) return personalEnd;
  const closesAt = new Date(exam.time.replace(" ", "T")).getTime() + durationMs;
  return Math.min(personalEnd, closesAt - CLOSING_MARGIN_MS);
};

// Backend lưu LocalDateTime theo giờ địa phương, không nhận múi giờ kèm theo.
const toLocalDateTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return new Date(timestamp - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
};

const QuizPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const examId = Number(quizId);

  const [exam, setExam] = useState<Exam | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number[]>>({}); // questionId: [optionId]
  const [startedAt, setStartedAt] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const autoSubmitted = useRef(false);
  const submitted = useRef(false);
  const userId = (JSON.parse(localStorage.getItem("user") || "{}") as { id?: number }).id ?? "guest";
  const storageKey = `exam-draft-${userId}-${examId}`;

  const handleSubmit = useCallback(async () => {
    if (!exam || isSubmitting || submitted.current) return;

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
        startedAt: toLocalDateTime(startedAt),
        finishedAt: toLocalDateTime(Date.now()),
      });
      submitted.current = true;
      localStorage.removeItem(storageKey);
      try {
        for (let attempt = 0; attempt < 30 && (receipt.status === "PENDING" || receipt.status === "PROCESSING"); attempt += 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 1000));
          receipt = await apiService.exam_results.getSubmissionStatus(receipt.submissionId);
        }
      } catch {
        // Bài đã được lưu; mất kết nối khi chờ điểm không phải là lỗi nộp bài.
      }
      navigate("/student/history");
      if (receipt.status === "COMPLETED") {
        modal.success({ title: "Nộp bài thành công", content: `Điểm của bạn: ${formatScore(receipt.score ?? 0)}/10`, okText: "Xem kết quả" });
      } else if (receipt.status === "FAILED") {
        modal.warning({ title: "Bài đã lưu nhưng chưa chấm được", content: receipt.message, okText: "Đã hiểu" });
      } else {
        modal.info({ title: "Đã nhận bài làm", content: "Bài làm đã được lưu an toàn và đang chờ chấm điểm.", okText: "Đã hiểu" });
      }
    } catch (err) {
      message.error(`Chưa nộp được bài: ${err instanceof Error ? err.message : "lỗi không xác định"}. Đáp án vẫn được giữ trên thiết bị này.`, 8);
    } finally {
      setIsSubmitting(false);
    }
  }, [exam, answers, navigate, startedAt, isSubmitting, storageKey, message, modal]);

  const submitRef = useRef(handleSubmit);
  useEffect(() => { submitRef.current = handleSubmit; }, [handleSubmit]);

  useEffect(() => {
    if (isNaN(examId)) {
      setError("ID bài thi không hợp lệ.");
      setIsLoading(false);
      return;
    }
    let active = true;

    const fetchExam = async () => {
      try {
        setIsLoading(true);
        const [examData, results] = await Promise.all([
          apiService.exams.getAvailableDetail(examId),
          apiService.user.getMyExamResults(1, 500),
        ]);
        if (!active) return;
        if (results.content.some((result) => result.exam.id === examId)) {
          localStorage.removeItem(storageKey);
          setAlreadySubmitted(true);
          return;
        }
        const now = Date.now();
        const draft = readDraft(storageKey);
        const hasAnswers = Object.values(draft?.answers ?? {}).some((selected) => selected.length > 0);
        // Chỉ mở xem rồi rời đi thì lần sau được bắt đầu lại; đã trả lời thì đồng hồ vẫn chạy tiếp.
        const resume = draft && (hasAnswers || getDeadline(examData, draft.startedAt) > now);
        const start = resume ? draft.startedAt : now;
        setStartedAt(start);
        setAnswers(resume ? draft.answers : {});
        setTimeLeft(Math.max(0, Math.ceil((getDeadline(examData, start) - now) / 1000)));
        setExam(examData);
        setError(null);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định.");
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void fetchExam();
    return () => { active = false; };
  }, [examId, storageKey]);

  useEffect(() => {
    if (exam && !submitted.current) {
      localStorage.setItem(storageKey, JSON.stringify({ startedAt, answers } satisfies QuizDraft));
    }
  }, [answers, exam, startedAt, storageKey]);

  useEffect(() => {
    const preventAccidentalLeave = (event: BeforeUnloadEvent) => {
      if (!exam || submitted.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", preventAccidentalLeave);
    return () => window.removeEventListener("beforeunload", preventAccidentalLeave);
  }, [exam]);

  // Tính từ mốc kết thúc thay vì trừ dần, để đồng hồ không chậm khi tab chạy nền.
  useEffect(() => {
    if (!exam || exam.questions.length === 0) return;
    const deadline = getDeadline(exam, startedAt);
    const tick = () => setTimeLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [exam, startedAt]);

  // Tự nộp đúng một lần khi hết giờ; nếu lỗi, học sinh bấm nộp lại thay vì gửi lặp vô hạn.
  useEffect(() => {
    if (!exam || exam.questions.length === 0 || timeLeft > 0 || autoSubmitted.current) return;
    if (getDeadline(exam, startedAt) > Date.now()) return;
    autoSubmitted.current = true;
    void handleSubmit();
  }, [timeLeft, exam, startedAt, handleSubmit]);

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

  if (isLoading) return <Card><Skeleton active paragraph={{ rows: 8 }} /></Card>;
  if (alreadySubmitted) return (
    <Card>
      <Result status="success" title="Bạn đã nộp bài kiểm tra này" subTitle="Mỗi đề chỉ được nộp một lần. Bạn có thể xem lại bài làm trong Kết quả học tập." extra={<Button as={Link} to="/student/history">Xem kết quả</Button>} />
    </Card>
  );
  if (error || !exam) return (
    <Card>
      <Result status="warning" title="Không mở được bài thi" subTitle={error || "Không tìm thấy bài thi."} extra={<Button as={Link} to="/student/practice">Về danh sách đề</Button>} />
    </Card>
  );

  const currentQuestion: Question | undefined =
    exam.questions[currentQuestionIndex];

  if (!currentQuestion) return (
    <Card><Empty description="Đề này chưa có câu hỏi. Hãy báo giáo viên kiểm tra lại đề." /></Card>
  );

  const answeredCount = exam.questions.filter((question) => (answers[question.id]?.length ?? 0) > 0).length;

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4">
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
            const missing = exam.questions.length - answeredCount;
            modal.confirm({
              title: "Nộp bài kiểm tra?",
              content: missing > 0
                ? `Bạn còn ${missing} câu chưa trả lời. Sau khi nộp sẽ không thể sửa lại.`
                : `Bạn đã trả lời đủ ${exam.questions.length} câu. Sau khi nộp sẽ không thể sửa lại.`,
              okText: "Nộp bài",
              cancelText: "Làm tiếp",
              onOk: () => { void submitRef.current(); },
            });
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
