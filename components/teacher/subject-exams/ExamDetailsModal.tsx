import React, { useState, useEffect } from "react";
import Button from "../../Button";
import apiService from "../../../services/api";
import type { Exam, RemoveQuestionsRequest } from "../../../types";

interface ExamDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void; // Callback to refresh parent data
  examId: number;
}

const ExamDetailsModal: React.FC<ExamDetailsModalProps> = ({
  isOpen,
  onClose,
  onUpdate,
  examId,
}) => {
  const [examDetails, setExamDetails] = useState<Exam | null>(null);
  const [questionsToRemove, setQuestionsToRemove] = useState<Set<number>>(
    new Set()
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchDetails = async () => {
        setIsLoading(true);
        try {
          const detailedExam = await apiService.exams.getDetail(examId);
          setExamDetails(detailedExam);
          setQuestionsToRemove(new Set()); // Reset selection
        } catch (err) {
          if (err instanceof Error) alert(`Lỗi: ${err.message}`);
        } finally {
          setIsLoading(false);
        }
      };
      fetchDetails();
    }
  }, [isOpen, examId]);

  useEffect(() => {
    if (examDetails && window.MathJax?.typesetPromise) {
      window.MathJax.typesetPromise();
    }
  }, [examDetails]);

  const toggleQuestionForRemoval = (questionId: number) => {
    setQuestionsToRemove((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) newSet.delete(questionId);
      else newSet.add(questionId);
      return newSet;
    });
  };

  const handleRemoveSelectedQuestions = async () => {
    if (!examDetails || questionsToRemove.size === 0) return;
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa ${questionsToRemove.size} câu hỏi khỏi bài thi này?`
      )
    )
      return;

    const requestData: RemoveQuestionsRequest = {
      examId: examDetails.id,
      questionIds: Array.from(questionsToRemove),
    };
    try {
      await apiService.exams.removeQuestions(requestData);
      alert("Xóa câu hỏi thành công!");
      onUpdate(); // Trigger parent to refetch data
      onClose(); // Close the modal on success
    } catch (err) {
      if (err instanceof Error) alert(`Lỗi: ${err.message}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-3xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {isLoading ? (
          <p>Đang tải chi tiết...</p>
        ) : (
          examDetails && (
            <>
              <div className="flex justify-between items-center border-b pb-3 mb-4">
                <h3 className="text-xl font-bold text-slate-800">
                  Chi tiết bài thi: {examDetails.title}
                </h3>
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
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-slate-800">
                    Câu hỏi trong bài thi ({examDetails.questions.length})
                  </h4>
                  {questionsToRemove.size > 0 && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={handleRemoveSelectedQuestions}
                    >
                      Xóa {questionsToRemove.size} câu hỏi
                    </Button>
                  )}
                </div>
                <div className="space-y-2 max-h-[50vh] overflow-y-auto p-1">
                  {examDetails.questions.length > 0 ? (
                    examDetails.questions.map((q) => (
                      <div
                        key={q.id}
                        className={`flex items-start gap-3 p-2 border rounded-md transition-colors ${
                          questionsToRemove.has(q.id)
                            ? "bg-red-50 border-red-200"
                            : "bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-5 w-5 mt-1 text-sky-600 rounded border-gray-300 focus:ring-sky-500 cursor-pointer"
                          checked={questionsToRemove.has(q.id)}
                          onChange={() => toggleQuestionForRemoval(q.id)}
                        />
                        <div
                          className="flex-1"
                          dangerouslySetInnerHTML={{ __html: q.content }}
                        ></div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-slate-500 py-4">
                      Bài thi này chưa có câu hỏi nào.
                    </p>
                  )}
                </div>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
};

export default ExamDetailsModal;
