import React, { useState, useEffect, useCallback, useRef } from "react";
import { App as AntApp, Alert, Select } from "antd";
import Button from "../../Button";
import Input from "../../Input";
import apiService from "../../../services/api";
import { loadMyAssignments } from "../../../services/teacherScope";
import { getExamEnd } from "../../../services/examExport";
import MathContent from "../../MathContent";
import type {
  Exam,
  Question,
  SaveExamRequest,
  PagedResponse,
  Grade,
  SchoolClass,
} from "../../../types";

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveExamRequest) => Promise<void>;
  editingExam: Exam | null;
  subjectId: number;
}

const formatMoment = (value: Date) => value.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });

const ExamModal: React.FC<ExamModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingExam,
  subjectId,
}) => {
  const { message, modal } = AntApp.useApp();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [time, setTime] = useState("");
  const [totalMarks, setTotalMarks] = useState(10);
  // Nút bấm quyết định lưu nháp hay công bố; đề đang công bố thì giữ nguyên khi sửa.
  const publishRef = useRef(false);
  const wasPublished = editingExam?.isPublished ?? false;
  const [selectedGradeId, setSelectedGradeId] = useState<number | undefined>();
  const [selectedClassId, setSelectedClassId] = useState<number | "all" | undefined>();
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<number>>(
    new Set()
  );

  // State for self-managed question list
  const [questionsPage, setQuestionsPage] =
    useState<PagedResponse<Question> | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const searchTimeout = useRef<number | null>(null);
  const requestSequence = useRef(0);

  const [isSaving, setIsSaving] = useState(false);

  const fetchQuestions = useCallback(
    async (page: number, keyword: string) => {
      const sequence = ++requestSequence.current;
      setIsQuestionsLoading(true);
      try {
        const data = await apiService.questions.getList({
          subjectId,
          pageNum: page - 1,
          pageSize: 10,
          keyword,
        });
        if (sequence === requestSequence.current) setQuestionsPage(data);
      } catch (err) {
        console.error("Failed to fetch questions:", err);
      } finally {
        if (sequence === requestSequence.current) setIsQuestionsLoading(false);
      }
    },
    [subjectId]
  );

  const fetchGrades = useCallback(async () => {
    try {
      const gradeData = await apiService.grades.getList(1, 100); // Assuming max 100 grades
      setGrades(gradeData.content);
    } catch (err) {
      console.error("Failed to fetch grades:", err);
    }
  }, []);

  const fetchClasses = useCallback(async () => {
    try {
      const [classData, assignments] = await Promise.all([apiService.school_classes.getList(1, 500), loadMyAssignments()]);
      // Giáo viên chỉ giao riêng được cho lớp mình dạy đúng môn của đề.
      const allowed = assignments && new Set(assignments.filter((item) => item.subjectId === subjectId).map((item) => item.classId));
      setClasses(allowed ? classData.content.filter((item) => allowed.has(item.id)) : classData.content);
    } catch (err) { console.error("Failed to fetch classes:", err); }
  }, [subjectId]);

  // Helper to format date for datetime-local input
  const formatDateTimeForInput = (dateTimeString: string | undefined) => {
    if (!dateTimeString) return "";
    // The input requires 'YYYY-MM-DDTHH:MM'. The backend might send 'YYYY-MM-DD HH:mm'.
    // This handles both, converts space to 'T' and ensures correct length.
    return dateTimeString.replace(" ", "T").slice(0, 16);
  };

  useEffect(() => {
    if (isOpen) {
      // Reset state and fetch data when modal opens
      if (editingExam) {
        setTitle(editingExam.title);
        setDescription(editingExam.description);
        setDurationMinutes(editingExam.durationMinutes);
        setTime(formatDateTimeForInput(editingExam.time));
        setTotalMarks(editingExam.totalMarks ?? 10);
        setSelectedGradeId(editingExam.grade?.id);
        setSelectedClassId(editingExam.classId ?? "all");
        setSelectedQuestionIds(new Set(editingExam.questions.map((q) => q.id)));
      } else {
        setTitle("");
        setDescription("");
        setDurationMinutes(45);
        setTime("");
        setTotalMarks(10);
        setSelectedGradeId(undefined);
        setSelectedClassId("all");
        setSelectedQuestionIds(new Set());
      }
      setSearchKeyword("");
      setDebouncedKeyword("");
      setCurrentPage(1);
      fetchGrades();
      fetchClasses();
    }
  }, [editingExam, isOpen, fetchQuestions, fetchGrades, fetchClasses]);

  useEffect(() => {
    if (isOpen) {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
      const timeoutId = setTimeout(() => {
        setCurrentPage(1);
        setDebouncedKeyword(searchKeyword);
      }, 500);
      searchTimeout.current = timeoutId;
    }
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchKeyword, isOpen]);

  useEffect(() => {
    if (isOpen) {
      fetchQuestions(currentPage, debouncedKeyword);
    }
  }, [currentPage, isOpen, fetchQuestions, debouncedKeyword]);

  const handleToggleQuestion = (questionId: number) => {
    setSelectedQuestionIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleSelectAllOnPage = () => {
    const pageIds = (questionsPage?.content || []).map((q) => q.id);
    setSelectedQuestionIds((prev) => new Set([...prev, ...pageIds]));
  };

  const handleDeselectAll = () => {
    setSelectedQuestionIds(new Set());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isPublished = publishRef.current;
    if (isPublished && selectedQuestionIds.size === 0) {
      void message.warning("Đề chưa có câu hỏi. Hãy chọn câu hỏi trước khi công bố, hoặc lưu nháp.");
      return;
    }
    if (!title.trim() || !selectedClassId || !selectedGradeId || durationMinutes <= 0 || totalMarks < 0) {
      void message.warning(
        "Vui lòng nhập tiêu đề, chọn đối tượng và khối lớp, nhập thời lượng > 0 và điểm >= 0."
      );
      return;
    }
    const end = getExamEnd(time, durationMinutes);
    if (isPublished && end && end < new Date() && !(await modal.confirm({
      title: "Giờ làm bài đã qua",
      content: `Với giờ mở này, đề đã đóng lúc ${formatMoment(end)} và học sinh không vào làm được. Để trống ô giờ mở nếu muốn học sinh làm bất cứ lúc nào.`,
      okText: "Vẫn lưu", cancelText: "Sửa lại giờ",
    }))) return;
    setIsSaving(true);

    const dataToSave: SaveExamRequest = {
      id: editingExam?.id || null,
      title: title.trim(),
      description: description.trim(),
      durationMinutes: durationMinutes,
      time: time ? time.replace("T", " ") : undefined, // Format for backend: YYYY-MM-DD HH:mm
      totalMarks: totalMarks,
      subjectId: subjectId,
      questionIds: Array.from(selectedQuestionIds),
      gradeId: selectedGradeId,
      classId: selectedClassId === "all" ? undefined : selectedClassId,
      isPublished: isPublished,
    };

    try {
      await onSave(dataToSave);
    } catch {
      // Trang cha đã báo lỗi; giữ form mở để sửa.
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const examEnd = getExamEnd(time, durationMinutes);
  const modalQuestions = questionsPage?.content || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden bg-slate-100"
    >
      <div
        className="flex h-dvh w-full max-w-[1500px] flex-col overflow-hidden bg-white p-4 shadow-2xl xl:my-4 xl:h-[calc(100dvh-2rem)] xl:rounded-3xl xl:p-6 xl:ring-1 xl:ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            {editingExam ? "Cập nhật đề kiểm tra" : "Tạo đề kiểm tra"}
          </h3>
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
        <form
          id="exam-modal-form"
          onSubmit={handleSubmit}
          className="min-h-0 grow grid grid-cols-1 gap-6 overflow-y-auto lg:grid-cols-[minmax(20rem,0.8fr)_minmax(28rem,1.2fr)] lg:overflow-hidden"
        >
          {/* Left Column: Form */}
          <div className="min-w-0 flex flex-col space-y-4 overflow-visible pr-1 lg:overflow-y-auto lg:pr-3">
            <Input
              id="examTitle"
              label="Tên đề kiểm tra"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Ví dụ: Đề thi giữa kỳ I"
            />
            <Input
              id="examDescription"
              label="Mô tả (tùy chọn)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn về đề kiểm tra"
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Đối tượng làm đề <span className="text-red-500">*</span></label>
              <Select
                size="large"
                className="w-full"
                showSearch
                optionFilterProp="label"
                placeholder="Chọn tất cả học sinh hoặc một lớp"
                value={selectedClassId}
                onChange={(classId) => {
                  setSelectedClassId(classId);
                  const selected = classes.find((item) => item.id === classId);
                  if (selected) setSelectedGradeId(selected.gradeId);
                }}
                options={[
                  { value: "all", label: "Tất cả học sinh (kể cả chưa có lớp)" },
                  ...classes.map((item) => ({ value: item.id, label: `${item.code} — ${item.name}` })),
                ]}
              />
              <p className="mt-1 text-xs text-slate-500">Mặc định mọi học sinh đã đăng nhập có thể làm đề sau khi công bố. Chọn một lớp nếu muốn giao riêng.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Khối lớp
              </label>
              {grades.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  {grades.map((grade) => {
                    const isSelected = selectedGradeId === grade.id;
                    return (
                      <button
                        type="button"
                        key={grade.id}
                        onClick={() =>
                          setSelectedGradeId(isSelected ? undefined : grade.id)
                        }
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap
                                                    ${
                                                      isSelected
                                                        ? "bg-sky-600 text-white shadow"
                                                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                                    }`}
                      >
                        {grade.gradeName}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500 bg-slate-100 p-3 rounded-md">
                  Không có khối lớp nào. Vui lòng tạo khối lớp ở trang "Khối lớp"
                  trước.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="examDuration"
                label="Thời gian làm bài (phút)"
                type="number"
                value={String(durationMinutes)}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                required
                min="1"
              />
              <Input
                id="examTotalMarks"
                label="Tổng điểm"
                type="number"
                value={String(totalMarks)}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                required
                step="0.5"
                min="0"
              />
            </div>

            <Input
              id="examTime"
              label="Giờ mở đề (tùy chọn)"
              type="datetime-local"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            {examEnd ? <Alert showIcon type={examEnd < new Date() ? "error" : "warning"} message={examEnd < new Date() ? `Đề đã đóng lúc ${formatMoment(examEnd)}. Học sinh không vào làm được.` : `Đề tự đóng lúc ${formatMoment(examEnd)}. Sau giờ này học sinh không vào làm được nữa.`} />
              : <p className="text-sm text-slate-600">Để trống thì học sinh làm được bất cứ lúc nào sau khi công bố.</p>}
          </div>

          {/* Right Column: Question Selection */}
          <div className="min-h-[28rem] min-w-0 flex flex-col overflow-hidden lg:min-h-0 lg:border-l lg:border-slate-200 lg:pl-6">
            <h4 className="font-bold text-slate-800 mb-2">Chọn câu hỏi</h4>
            <Input
              id="questionSearch"
              placeholder="Tìm kiếm trong ngân hàng câu hỏi..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <div className="mt-2 mb-2 flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium text-slate-700">
                Đã chọn: {selectedQuestionIds.size} /{" "}
                {questionsPage?.totalElements || 0}
              </span>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <button
                  type="button"
                  onClick={handleSelectAllOnPage}
                  className="text-sky-600 hover:underline font-medium"
                >
                  Chọn tất cả (trang này)
                </button>
                <button
                  type="button"
                  onClick={handleDeselectAll}
                  className="text-sky-600 hover:underline font-medium"
                >
                  Bỏ chọn tất cả
                </button>
              </div>
            </div>
            <div className="grow border rounded-md p-2 overflow-y-auto space-y-2 bg-slate-50 relative">
              {isQuestionsLoading && (
                <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                  <p>Đang tải...</p>
                </div>
              )}
              {!isQuestionsLoading && modalQuestions.length === 0 && (
                <p className="text-center text-slate-500 py-4">
                  Không tìm thấy câu hỏi nào.
                </p>
              )}
              {modalQuestions.map((q) => (
                <label
                  key={q.id}
                  className={`flex items-start gap-3 p-2 border rounded-md cursor-pointer transition-colors ${
                    selectedQuestionIds.has(q.id)
                      ? "bg-sky-100 border-sky-300"
                      : "bg-white hover:bg-slate-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="h-5 w-5 mt-1 text-sky-600 rounded shrink-0"
                    checked={selectedQuestionIds.has(q.id)}
                    onChange={() => handleToggleQuestion(q.id)}
                  />
                  <MathContent content={q.content} className="flex-1 text-sm text-slate-800" />
                </label>
              ))}
            </div>
            {/* Pagination for questions */}
            {questionsPage && questionsPage.totalPages > 1 && (
              <div className="mt-2 flex justify-between items-center shrink-0">
                <Button
                  onClick={() => setCurrentPage((p) => p - 1)}
                  disabled={currentPage === 1}
                  variant="light"
                  size="sm"
                >
                  Trước
                </Button>
                <span className="text-sm text-slate-600">
                  Trang {currentPage} / {questionsPage.totalPages}
                </span>
                <Button
                  onClick={() => setCurrentPage((p) => p + 1)}
                  disabled={currentPage === questionsPage.totalPages}
                  variant="light"
                  size="sm"
                >
                  Sau
                </Button>
              </div>
            )}
          </div>
        </form>
        <div className="flex shrink-0 flex-col-reverse gap-2 pt-4 border-t sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="light"
            onClick={onClose}
            disabled={isSaving}
          >
            Hủy
          </Button>
          {/* Nút đầu tiên là nút mặc định khi nhấn Enter nên phải là nút an toàn. */}
          {wasPublished ? <Button type="submit" form="exam-modal-form" disabled={isSaving} onClick={() => { publishRef.current = true; }}>{isSaving ? "Đang lưu..." : "Lưu thay đổi"}</Button> : <>
            <Button type="submit" variant="light" form="exam-modal-form" disabled={isSaving} onClick={() => { publishRef.current = false; }}>Lưu nháp</Button>
            <Button type="submit" form="exam-modal-form" disabled={isSaving} onClick={() => { publishRef.current = true; }}>{isSaving ? "Đang lưu..." : "Công bố cho học sinh"}</Button>
          </>}
        </div>
      </div>
    </div>
  );
};

export default ExamModal;
