import React from "react";
import Button from "../../Button";
import type { Exam } from "../../../types";

interface ExamListProps {
  exams: Exam[];
  onCreateExam: () => void;
  onEditExam: (exam: Exam) => void;
  onDeleteExam: (examId: number) => void;
}

const ExamList: React.FC<ExamListProps> = ({
  exams,
  onCreateExam,
  onEditExam,
  onDeleteExam,
}) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-800">Danh sách bài thi</h3>
        <Button onClick={onCreateExam}>Tạo bài thi mới</Button>
      </div>
      {exams.length > 0 ? (
        <ul className="space-y-2">
          {exams.map((exam) => (
            <li
              key={exam.id}
              className="p-3 bg-slate-50 rounded-md flex justify-between items-center"
            >
              <div>
                <p className="font-semibold text-slate-700">{exam.title}</p>
                {/* FIX: Corrected property 'duration' to 'durationMinutes' to match the Exam type definition. */}
                <p className="text-sm text-slate-500">
                  {exam.description} - {exam.durationMinutes} phút
                </p>
              </div>
              <div className="flex items-center gap-2">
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
