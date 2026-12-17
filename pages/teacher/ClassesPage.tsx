import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import apiService from "../../services/api";
import { useSearchParams } from "react-router-dom";
import { countStudents } from "../../services/schoolTree";
import type { Grade, SaveGradeRequest, EducationLevel, SchoolClass } from "../../types";
import GradeCard from "../../components/teacher/GradeCard";
import GradeModal from "../../components/teacher/GradeModal";
import { App, Empty, Input, Pagination, Select, Skeleton } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 8;

const ClassesPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [params, setParams] = useSearchParams();
  const [educationLevels, setEducationLevels] = useState<EducationLevel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [keyword, setKeyword] = useState("");
  const levelFilter = params.get("level") ?? "all";
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Fetch both grades and education levels concurrently
      const [gradesResponse, edLevelsData, classPage] = await Promise.all([
        apiService.grades.getList(1, 100),
        apiService.education_levels.getList(),
        apiService.school_classes.getList(1, 500),
      ]);

      setGrades(gradesResponse.content);
      setEducationLevels(edLevelsData);
      setClasses(classPage.content);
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

  const handleOpenCreateModal = () => {
    setEditingGrade(null);
    setIsGradeModalOpen(true);
  };

  const handleOpenEditModal = (grade: Grade) => {
    setEditingGrade(grade);
    setIsGradeModalOpen(true);
  };

  const handleDeleteGrade = (gradeId: number) => modal.confirm({
    title: "Xóa khối lớp này?",
    content: "Khối đang có lớp học hoặc đề kiểm tra sẽ không xóa được.",
    okText: "Xóa khối", cancelText: "Hủy", okButtonProps: { danger: true },
    onOk: async () => {
      try {
        await apiService.grades.delete(gradeId);
        message.success("Đã xóa khối lớp.");
        await fetchData();
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Không thể xóa khối lớp.");
      }
    },
  });

  const handleSaveGrade = async (data: SaveGradeRequest) => {
    try {
      await apiService.grades.save(data);
      setIsGradeModalOpen(false);
      await fetchData();
      message.success(editingGrade ? "Đã cập nhật khối lớp." : "Đã thêm khối lớp.");
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Không thể lưu khối lớp.");
      // Re-throw to keep modal open on failure
      throw err;
    }
  };

  if (isLoading && !grades.length) {
    return <Card><Skeleton active paragraph={{ rows: 5 }} /></Card>;
  }

  if (error) {
    return <p className="text-red-500">Lỗi: {error}</p>;
  }
  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");
  const filteredGrades = grades.filter((grade) => {
    const matchesKeyword = `${grade.gradeName ?? ""} ${grade.educationLevelName ?? ""}`.toLocaleLowerCase("vi").includes(normalizedKeyword);
    return matchesKeyword && (levelFilter === "all" || grade.educationLevelName === levelFilter);
  });
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredGrades.length / PAGE_SIZE)));
  const visibleGrades = filteredGrades.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-6">
        Quản lý Khối lớp
      </h2>
      <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[minmax(220px,1fr)_240px] sm:p-4">
        <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Lọc theo tên khối..." value={keyword} onChange={(event) => { setKeyword(event.target.value); setPage(1); }} />
        <Select size="large" aria-label="Lọc theo cấp học" value={levelFilter} onChange={(value) => { setParams(value === "all" ? {} : { level: value }, { replace: true }); setPage(1); }} options={[{ value: "all", label: "Tất cả cấp học" }, ...educationLevels.map((level) => ({ value: level.name, label: level.name }))]} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {visibleGrades.map((grade) => (
          <GradeCard
            key={grade.id}
            grade={grade}
            classCount={classes.filter((item) => item.gradeId === grade.id).length}
            studentCount={countStudents(classes.filter((item) => item.gradeId === grade.id))}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteGrade}
          />
        ))}
        {safePage === 1 && <button type="button" onClick={handleOpenCreateModal} className="h-full min-h-44 w-full rounded-2xl text-left">
          <Card className="border-2 border-dashed border-slate-300 hover:border-sky-500 hover:text-sky-600 transition-colors flex flex-col items-center justify-center text-slate-500 h-full min-h-[180px]">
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
            <h3 className="font-bold">Thêm khối lớp mới</h3>
          </Card>
        </button>}
      </div>
      {filteredGrades.length === 0 && grades.length > 0 && <Empty className="mt-6" description="Không tìm thấy khối lớp phù hợp" />}
      {filteredGrades.length > PAGE_SIZE && <div className="mt-6 flex justify-center"><Pagination current={safePage} pageSize={PAGE_SIZE} total={filteredGrades.length} showSizeChanger={false} onChange={setPage} /></div>}

      <GradeModal
        isOpen={isGradeModalOpen}
        onClose={() => setIsGradeModalOpen(false)}
        onSave={handleSaveGrade}
        editingGrade={editingGrade}
        educationLevels={educationLevels}
        defaultLevelId={educationLevels.find((level) => level.name === levelFilter)?.id}
      />
    </div>
  );
};

export default ClassesPage;
