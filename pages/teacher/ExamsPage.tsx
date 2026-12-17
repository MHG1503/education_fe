import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import apiService from "../../services/api";
import { loadManagedSubjects, NO_SUBJECT_HINT } from "../../services/teacherScope";
import type { Subject, SaveSubjectRequest } from "../../types";
import SubjectCard from "../../components/teacher/SubjectCard";
import SubjectModal from "../../components/teacher/SubjectModal";
import { App, Empty, Input, Pagination, Skeleton } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 9;

const DEFAULT_SUBJECTS: SaveSubjectRequest[] = [
  "Toán học", "Ngữ văn", "Tiếng Anh", "Vật lý", "Hóa học", "Sinh học",
  "Lịch sử", "Địa lý", "Giáo dục kinh tế và pháp luật", "Tin học", "Công nghệ", "Giáo dục thể chất",
].map((subjectName) => ({ subjectName }));

const ExamsPage: React.FC = () => {
  const { message, modal } = App.useApp();
  // Backend chỉ cho quản trị viên tạo, sửa, xóa môn học.
  const isAdmin = (JSON.parse(localStorage.getItem("user") || "{}") as { role?: string }).role === "ADMIN";
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const fetchSubjects = useCallback(async () => {
    try {
      setIsLoading(true);
      if (!isAdmin) {
        setSubjects(await loadManagedSubjects());
        setError(null);
        return;
      }
      const response = await apiService.subjects.getList(0, 100);
      const existingNames = new Set(response.content.map((item) => item.subjectName.trim().toLocaleLowerCase("vi")));
      const missingSubjects = DEFAULT_SUBJECTS.filter((item) => !existingNames.has(item.subjectName.trim().toLocaleLowerCase("vi")));
      if (missingSubjects.length > 0) {
        await Promise.all(missingSubjects.map((item) => apiService.subjects.save(item)));
        const refreshed = await apiService.subjects.getList(0, 100);
        setSubjects(refreshed.content);
      } else {
        setSubjects(response.content);
      }
      setError(null);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Không thể tải danh sách môn học.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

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

  const handleDeleteSubject = (subjectId: number) => modal.confirm({
    title: "Xóa môn học này?",
    content: "Môn đang có câu hỏi, đề kiểm tra hoặc phân công giảng dạy sẽ không xóa được.",
    okText: "Xóa môn", cancelText: "Hủy", okButtonProps: { danger: true },
    onOk: async () => {
      try {
        await apiService.subjects.delete(subjectId);
        message.success("Đã xóa môn học.");
        await fetchSubjects();
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Không thể xóa môn học.");
      }
    },
  });

  const handleSaveSubject = async (data: SaveSubjectRequest) => {
    try {
      await apiService.subjects.save(data);
      setIsSubjectModalOpen(false);
      await fetchSubjects();
      message.success(editingSubject ? "Đã cập nhật môn học." : "Đã thêm môn học.");
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Không thể lưu môn học.");
      // Re-throw to indicate saving failed
      throw err;
    }
  };

  if (isLoading && !subjects.length) {
    return <Card><Skeleton active paragraph={{ rows: 6 }} /></Card>;
  }

  if (error) {
    return <div className="text-red-500">Lỗi: {error}</div>;
  }
  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");
  const filteredSubjects = subjects.filter((subject) => subject.subjectName.toLocaleLowerCase("vi").includes(normalizedKeyword));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredSubjects.length / PAGE_SIZE)));
  const visibleSubjects = filteredSubjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <div className="mb-6 rounded-3xl border border-sky-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-sky-600">Soạn và lưu trữ nội dung</p>
            <h2 className="mt-2 text-3xl font-black text-slate-900">Kho câu hỏi theo môn</h2>
            <p className="mt-2 text-slate-600">Chọn một môn để thêm, nhập Excel, chỉnh sửa và tái sử dụng câu hỏi. Việc đặt lịch và công bố nằm ở mục Kỳ thi & lịch thi.</p>
          </div>
          <div className="rounded-2xl bg-sky-50 px-4 py-3 text-sm text-sky-900">
            <strong>{subjects.length} môn {isAdmin ? "học" : "được phân công"}</strong><span className="mx-2 text-sky-300">•</span>Nhấn vào thẻ để mở kho
          </div>
        </div>
      </div>
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
        <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Lọc môn học trong kho..." value={keyword} onChange={(event) => { setKeyword(event.target.value); setPage(1); }} className="max-w-lg" />
        <p className="mt-2 text-xs text-slate-500">Hiển thị {filteredSubjects.length}/{subjects.length} môn học</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleSubjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            canManage={isAdmin}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteSubject}
          />
        ))}
        {isAdmin && safePage === 1 && <button type="button" onClick={handleOpenCreateModal} className="h-full min-h-44 w-full rounded-2xl text-left">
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
            <h3 className="font-bold">Thêm môn vào kho</h3>
          </Card>
        </button>}
      </div>
      {filteredSubjects.length === 0 && <Empty className="mt-6" description={keyword ? "Không tìm thấy môn học phù hợp" : isAdmin ? "Chưa có môn học nào" : NO_SUBJECT_HINT} />}
      {filteredSubjects.length > PAGE_SIZE && <div className="mt-6 flex justify-center"><Pagination current={safePage} pageSize={PAGE_SIZE} total={filteredSubjects.length} showSizeChanger={false} onChange={setPage} /></div>}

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
