import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { EducationLevel, SaveEducationLevelRequest } from "../../types";
import EducationLevelModal from "../../components/teacher/EducationLevelModal";
import { Input, Pagination } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 8;

const EducationLevelsPage: React.FC = () => {
  const [levels, setLevels] = useState<EducationLevel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState<EducationLevel | null>(null);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const fetchLevels = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await apiService.education_levels.getList();
      setLevels(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLevels();
  }, [fetchLevels]);

  const handleOpenCreateModal = () => {
    setEditingLevel(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (level: EducationLevel) => {
    setEditingLevel(level);
    setIsModalOpen(true);
  };

  const handleDelete = async (levelId: number) => {
    if (
      window.confirm(
        "Bạn có chắc chắn muốn xóa cấp học này? Các khối lớp liên quan có thể bị ảnh hưởng."
      )
    ) {
      try {
        await apiService.education_levels.delete(levelId);
        await fetchLevels();
        alert("Xóa cấp học thành công!");
      } catch (err) {
        alert(
          `Lỗi khi xóa: ${
            err instanceof Error ? err.message : "Lỗi không xác định"
          }`
        );
      }
    }
  };

  const handleSave = async (data: SaveEducationLevelRequest) => {
    try {
      await apiService.education_levels.save(data);
      setIsModalOpen(false);
      await fetchLevels();
      alert(editingLevel ? "Cập nhật thành công!" : "Tạo mới thành công!");
    } catch (err) {
      alert(
        `Lỗi khi lưu: ${
          err instanceof Error ? err.message : "Lỗi không xác định"
        }`
      );
      throw err;
    }
  };

  if (isLoading) return <p>Đang tải...</p>;
  if (error) return <p className="text-red-500">Lỗi: {error}</p>;
  const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");
  const filteredLevels = levels.filter((level) => `${level.name} ${level.code}`.toLocaleLowerCase("vi").includes(normalizedKeyword));
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredLevels.length / PAGE_SIZE)));
  const visibleLevels = filteredLevels.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl font-bold text-slate-800">Quản lý Cấp học</h2>
        <Button onClick={handleOpenCreateModal}>Thêm Cấp học</Button>
      </div>
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Lọc theo tên hoặc mã cấp học..." value={keyword} onChange={(event) => { setKeyword(event.target.value); setPage(1); }} className="max-w-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleLevels.map((level) => (
          <Card
            key={level.id}
            className="group relative text-center p-6 hover:shadow-lg transition-shadow"
          >
            <div className="absolute top-2 right-2 z-10 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleOpenEditModal(level)}
                className="p-2 text-slate-500 hover:text-sky-600 rounded-full hover:bg-slate-100"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </button>
              <button
                onClick={() => handleDelete(level.id)}
                className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-slate-100"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
            <h3 className="text-xl font-bold text-slate-800">{level.name}</h3>
            <p className="text-sm text-slate-500">{level.code}</p>
          </Card>
        ))}
      </div>
      {filteredLevels.length > PAGE_SIZE && <div className="mt-6 flex justify-center"><Pagination current={safePage} pageSize={PAGE_SIZE} total={filteredLevels.length} showSizeChanger={false} onChange={setPage} /></div>}
      <EducationLevelModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        editingLevel={editingLevel}
      />
    </div>
  );
};

export default EducationLevelsPage;
