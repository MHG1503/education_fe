import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type { Subject, Exam, SaveExamRequest } from "../../types";
import ExamModal from "../../components/teacher/subject-exams/ExamModal";
import ExamList from "../../components/teacher/subject-exams/ExamList";

const CreateExamPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    null
  );
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [subjectsResponse, examsResponse] = await Promise.all([
        apiService.subjects.getList(0, 100),
        apiService.exams.getList(1, 100),
      ]);

      setSubjects(subjectsResponse.content);
      setExams(examsResponse.content);
      setError(null);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Đã xảy ra lỗi không mong muốn.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenCreateModal = (subjectId: number) => {
    setSelectedSubjectId(subjectId);
    setEditingExam(null);
    setIsExamModalOpen(true);
  };

  const handleEditExam = async (exam: Exam) => {
    try {
      const detailedExam = await apiService.exams.getDetail(exam.id);
      setSelectedSubjectId(detailedExam.subject.id);
      setEditingExam(detailedExam);
      setIsExamModalOpen(true);
    } catch (err) {
      if (err instanceof Error)
        alert(`Lỗi khi tải chi tiết bài thi: ${err.message}`);
    }
  };

  const handleDeleteExam = async (examId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa bài thi này?")) {
      try {
        await apiService.exams.delete(examId);
        fetchData(); // Refresh exam list
      } catch (err) {
        if (err instanceof Error) alert(`Lỗi khi xóa: ${err.message}`);
      }
    }
  };

  const handleSaveExam = async (data: SaveExamRequest) => {
    try {
      await apiService.exams.save(data);
      alert(
        editingExam ? "Cập nhật bài thi thành công!" : "Tạo bài thi thành công!"
      );
      setIsExamModalOpen(false);
      fetchData(); // Refresh exam list
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi lưu bài thi: ${err.message}`);
      }
      throw err;
    }
  };

  const renderSubjectSelector = () => {
    if (isLoading) {
      return (
        <p className="text-center text-slate-500">
          Đang tải danh sách môn học...
        </p>
      );
    }
    if (error) {
      return <p className="text-center text-red-500">Lỗi: {error}</p>;
    }
    if (subjects.length === 0) {
      return (
        <p className="text-center text-slate-500">
          Không có môn học nào. Vui lòng thêm môn học ở Ngân hàng câu hỏi trước.
        </p>
      );
    }
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {subjects.map((subject) => (
          <div
            key={subject.id}
            onClick={() => handleOpenCreateModal(subject.id)}
            className="cursor-pointer"
          >
            <Card className="group h-full p-4 hover:shadow-lg hover:border-sky-500 border transition-all duration-300 text-center">
              <h3 className="font-semibold text-slate-700 group-hover:text-sky-600">
                {subject.subjectName}
              </h3>
            </Card>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-slate-800">Quản lý Bài thi</h2>

        <Card>
          <h3 className="text-xl font-bold text-slate-800 mb-4">
            Tạo bài thi mới
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            Để bắt đầu, hãy chọn một môn học để tạo bài thi cho môn đó.
          </p>
          {renderSubjectSelector()}
        </Card>

        <Card>
          <ExamList
            exams={exams}
            onEditExam={handleEditExam}
            onDeleteExam={handleDeleteExam}
          />
        </Card>
      </div>

      {isExamModalOpen && selectedSubjectId && (
        <ExamModal
          isOpen={isExamModalOpen}
          onClose={() => setIsExamModalOpen(false)}
          onSave={handleSaveExam}
          editingExam={editingExam}
          subjectId={selectedSubjectId}
        />
      )}
    </>
  );
};

export default CreateExamPage;
