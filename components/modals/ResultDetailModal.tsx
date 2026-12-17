import React, { useState, useEffect } from "react";
import { Skeleton } from "antd";
import apiService from "../../services/api";
import { formatScore } from "../../services/examResult";
import type { ExamResultDetail, Option } from "../../types";
import MathContent from "../MathContent";
import QuestionImage from "../QuestionImage";

interface ResultDetailModalProps {
  examId: number;
  userId?: number;
  isAdminView?: boolean;
  onClose: () => void;
}

const ResultDetailModal: React.FC<ResultDetailModalProps> = ({
  examId,
  userId,
  isAdminView = false,
  onClose,
}) => {
  const [details, setDetails] = useState<ExamResultDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        document.body.style.overflow = "hidden"; // Prevent background scrolling

        let resultData: ExamResultDetail;
        if (isAdminView && userId) {
          resultData = await apiService.exam_results.getDetailByAdmin(
            userId,
            examId
          );
        } else {
          resultData = await apiService.user.getMyExamResultDetail(examId);
        }

        setDetails(resultData);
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
    fetchDetails();

    return () => {
      document.body.style.overflow = ""; // Restore scrolling on unmount
    };
  }, [examId, userId, isAdminView]);

  const getOptionClass = (option: Option, questionId: number): string => {
    const userAnswer = details?.userAnswers.find(
      (a) => a.questionId === questionId
    );
    const isSelected =
      userAnswer?.selectedOptions.includes(option.id!) ?? false;

    if (option.isCorrect) {
      return "border-green-500 bg-green-50"; // Correct option
    }
    if (isSelected && !option.isCorrect) {
      return "border-red-500 bg-red-50"; // User's incorrect choice
    }
    return "border-slate-200 bg-white"; // Default
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden bg-slate-100"
    >
      <div
        className="relative h-dvh w-full max-w-6xl overflow-y-auto bg-white p-4 shadow-xl sm:p-6 xl:my-4 xl:h-[calc(100dvh-2rem)] xl:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">Chi tiết kết quả</h3>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="-m-2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        {isLoading && <Skeleton active paragraph={{ rows: 8 }} />}
        {error && <p className="text-red-500">Lỗi: {error}</p>}
        {details && (
          <div className="mx-auto max-w-5xl space-y-4 pr-0 sm:pr-2">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <h4 className="font-bold text-lg">
                  {details.exam?.title || "Không có tiêu đề"}
                </h4>
                <p className="text-sm text-slate-600">
                  Học sinh: {details.user.fullname || details.user.username}
                </p>
              </div>
              <p className="font-bold text-xl text-sky-600">
                Điểm: {formatScore(details.score)}/10
              </p>
            </div>

            {details.exam?.questions.map((q, index) => {
              const userAnswer = details.userAnswers.find(
                (a) => a.questionId === q.id
              );

              const correctOptionIds = new Set(
                q.options.filter((opt) => opt.isCorrect).map((opt) => opt.id)
              );
              const selectedOptionIds = new Set(
                userAnswer?.selectedOptions || []
              );

              const isAnswerActuallyCorrect =
                correctOptionIds.size === selectedOptionIds.size &&
                [...correctOptionIds].every((id) => selectedOptionIds.has(id!));

              const isAnswered = selectedOptionIds.size > 0;

              return (
                <div key={q.id} className="border-t pt-4">
                  <p className="mb-2 flex items-center gap-2 font-semibold text-slate-800">
                    Câu {index + 1}
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${!isAnswered ? "bg-slate-100 text-slate-600" : isAnswerActuallyCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {!isAnswered ? "Chưa trả lời" : isAnswerActuallyCorrect ? "Đúng" : "Sai"}
                    </span>
                  </p>
                  <MathContent content={q.content} className="mb-3 text-slate-800" />
                  <QuestionImage src={q.imageUrl} alt={`Hình của câu ${index + 1}`} className="mb-3" />
                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const isSelectedByUser =
                        userAnswer?.selectedOptions.includes(opt.id!) ?? false;

                      let badge = null;
                      if (isSelectedByUser) {
                        badge = (
                          <span
                            className={`ml-4 shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
                              opt.isCorrect
                                ? "bg-green-200 text-green-800"
                                : "bg-red-200 text-red-800"
                            }`}
                          >
                            {isAdminView ? "Học sinh chọn" : "Lựa chọn của bạn"}
                          </span>
                        );
                      } else if (opt.isCorrect) {
                        badge = (
                          <span className="ml-4 shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-green-200 text-green-800">
                            Đáp án đúng
                          </span>
                        );
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-3 border rounded-md text-sm flex justify-between items-center ${getOptionClass(
                            opt,
                            q.id
                          )}`}
                        >
                          <span className="min-w-0 flex-1 space-y-2">
                            {opt.content && <MathContent as="span" content={opt.content} className="block" />}
                            <QuestionImage src={opt.imageUrl} alt="Hình của phương án" size="option" />
                          </span>
                          {badge}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDetailModal;
