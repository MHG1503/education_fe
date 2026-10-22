import React from "react";
import Button from "../../Button";
import type { Exam } from "../../../types";
import { getExamStatus } from "../../../services/examExport";

interface ExamListProps {
  exams: Exam[];
  onEditExam: (exam: Exam) => void;
  onDeleteExam: (examId: number) => void;
  onExportExam: (exam: Exam, format: "pdf" | "word") => void;
  onTogglePublished: (exam: Exam) => void;
}

const ExamList: React.FC<ExamListProps> = ({
  exams,
  onEditExam,
  onDeleteExam,
  onExportExam,
  onTogglePublished,
}) => {
  const labels = { DRAFT: "Bản nháp", SCHEDULED: "Đã lên lịch", OPEN: "Đang mở", CLOSED: "Đã kết thúc" };
  const colors = { DRAFT: "bg-slate-100 text-slate-700", SCHEDULED: "bg-amber-100 text-amber-800", OPEN: "bg-emerald-100 text-emerald-800", CLOSED: "bg-rose-100 text-rose-800" };
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-800">Danh sách bài thi</h3>
      </div>
      {exams.length > 0 ? (
        <ul className="space-y-3">
          {exams.map((exam) => (
            <li
              key={exam.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-sky-200 hover:shadow-md md:flex md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-700">{exam.title}</p>
                  <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">{exam.subject?.subjectName || "Chưa xác định môn"}</span>
                  {exam.grade && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-sky-100 text-sky-800 rounded-full">
                      {exam.grade.gradeName}
                    </span>
                  )}
                  {(() => { const status = getExamStatus(exam); return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${colors[status]}`}>{labels[status]}</span>; })()}
                </div>
                <p className="text-sm text-slate-500">
                  {exam.description || "Không có mô tả"} · {exam.questions?.length ?? 0} câu · {exam.durationMinutes} phút
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 md:mt-0 md:justify-end">
                <Button variant="ghost" size="sm" onClick={() => onExportExam(exam, "pdf")}>PDF</Button>
                <Button variant="ghost" size="sm" onClick={() => onExportExam(exam, "word")}>Word</Button>
                <Button variant={exam.isPublished ? "light" : "success"} size="sm" onClick={() => onTogglePublished(exam)}>{exam.isPublished ? "Ẩn đề" : "Công bố"}</Button>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => onEditExam(exam)}
                >
                  Sửa
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => onDeleteExam(exam.id)}
                >
                  Xóa
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-500 text-center py-4">
          Chưa có bài thi nào được tạo.
        </p>
      )}
    </div>
  );
};

export default ExamList;
