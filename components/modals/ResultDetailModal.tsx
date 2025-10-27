import React, { useState, useEffect } from "react";
import apiService from "../../services/api";
import type { ExamResultDetail, Option } from "../../types";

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
      document.body.style.overflow = "auto"; // Restore scrolling on unmount
    };
  }, [examId, userId, isAdminView]);

  useEffect(() => {
    if (details && !isLoading && window.MathJax?.typesetPromise) {
      window.MathJax.typesetPromise();
    }
  }, [details, isLoading]);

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
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">Chi tiết kết quả</h3>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800"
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
        {isLoading && <p>Đang tải chi tiết...</p>}
        {error && <p className="text-red-500">Lỗi: {error}</p>}
        {details && (
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-md">
              <div>
                <h4 className="font-bold text-lg">
                  {details.exam?.title || "Không có tiêu đề"}
                </h4>
                <p className="text-sm text-slate-600">
                  Học sinh: {details.user.username}
                </p>
              </div>
              <p className="font-bold text-xl text-sky-600">
                Điểm: {details.score}/10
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

              const userMadeIncorrectChoice =
                userAnswer && !isAnswerActuallyCorrect;

              return (
                <div key={q.id} className="border-t pt-4">
                  <p className="font-semibold text-slate-800 mb-2">
                    Câu {index + 1}:
                  </p>
                  {q.imageUrl && (
                    <div className="mb-3">
                      <img
                        src={q.imageUrl}
                        alt="Hình ảnh minh họa"
                        className="max-w-full md:max-w-md mx-auto rounded-lg"
                      />
                    </div>
                  )}
                  <div
                    className="text-slate-800 mb-3"
                    dangerouslySetInnerHTML={{ __html: q.content }}
                  ></div>
                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const isSelectedByUser =
                        userAnswer?.selectedOptions.includes(opt.id!) ?? false;

                      let badge = null;
                      if (isSelectedByUser) {
                        badge = (
                          <span
                            className={`ml-4 flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
                              opt.isCorrect
                                ? "bg-green-200 text-green-800"
                                : "bg-red-200 text-red-800"
                            }`}
                          >
                            Lựa chọn của bạn
                          </span>
                        );
                      } else if (opt.isCorrect && userMadeIncorrectChoice) {
                        badge = (
                          <span className="ml-4 flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-green-200 text-green-800">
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
                          <span
                            className="flex-1"
                            dangerouslySetInnerHTML={{ __html: opt.content }}
                          ></span>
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
