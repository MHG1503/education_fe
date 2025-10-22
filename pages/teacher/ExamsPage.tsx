import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type { Subject, SaveSubjectRequest } from "../../types";
import SubjectCard from "../../components/teacher/SubjectCard";
import SubjectModal from "../../components/teacher/SubjectModal";

const ExamsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const fetchSubjects = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await apiService.subjects.getList(0, 50);
      setSubjects(response.content);
      setError(null);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const handleOpenCreateModal = () => {
    setEditingSubject(null);
    setIsSubjectModalOpen(true);
  };

  const handleOpenEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setIsSubjectModalOpen(true);
  };

  const handleDeleteSubject = async (subjectId: number) => {
    if (
      window.confirm(
        "Bạn có chắc chắn muốn xóa môn học này? Mọi câu hỏi và bài thi liên quan cũng có thể bị ảnh hưởng."
      )
    ) {
      try {
        await apiService.subjects.delete(subjectId);
        await fetchSubjects();
        alert("Xóa môn học thành công!");
      } catch (err) {
        if (err instanceof Error) {
          alert(`Lỗi khi xóa môn học: ${err.message}`);
        }
      }
    }
  };

  const handleSaveSubject = async (data: SaveSubjectRequest) => {
    try {
      await apiService.subjects.save(data);
      setIsSubjectModalOpen(false);
      await fetchSubjects();
      alert(
        editingSubject
          ? "Cập nhật môn học thành công!"
          : "Tạo môn học thành công!"
      );
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi lưu môn học: ${err.message}`);
      }
      // Re-throw to indicate saving failed
      throw err;
    }
  };

  if (isLoading) {
    return <div>Đang tải danh sách môn học...</div>;
  }

  if (error) {
    return <div className="text-red-500">Lỗi: {error}</div>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">Chọn môn học</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteSubject}
          />
        ))}
        <div onClick={handleOpenCreateModal} className="h-full cursor-pointer">
          <Card className="border-2 border-dashed border-slate-300 hover:border-sky-500 hover:text-sky-600 transition-colors flex flex-col items-center justify-center text-slate-500 h-full">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="font-bold">Thêm môn học mới</h3>
          </Card>
        </div>
      </div>

      <SubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        onSave={handleSaveSubject}
        editingSubject={editingSubject}
      />
    </div>
  );
};

export default ExamsPage;
