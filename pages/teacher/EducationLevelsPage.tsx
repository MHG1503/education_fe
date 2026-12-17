import React, { useState, useEffect, useCallback } from "react";
import Card from "../../components/Card";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { EducationLevel, SaveEducationLevelRequest } from "../../types";
import EducationLevelModal from "../../components/teacher/EducationLevelModal";
import { App, Empty, Input, Pagination, Skeleton } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 8;

const EducationLevelsPage: React.FC = () => {
  const { message, modal } = App.useApp();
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
        err instanceof Error ? err.message : "Không thể tải danh sách cấp học."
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

  const handleDelete = (level: EducationLevel) => modal.confirm({
    title: `Xóa cấp học ${level.name}?`,
    content: "Các khối lớp thuộc cấp này vẫn được giữ lại nhưng sẽ chuyển thành “Chưa phân cấp”.",
    okText: "Xóa cấp học", cancelText: "Hủy", okButtonProps: { danger: true },
    onOk: async () => {
      try {
        await apiService.education_levels.delete(level.id);
        message.success("Đã xóa cấp học.");
        await fetchLevels();
      } catch (err) {
        message.error(err instanceof Error ? err.message : "Không thể xóa cấp học.");
      }
    },
  });

  const handleSave = async (data: SaveEducationLevelRequest) => {
    try {
      await apiService.education_levels.save(data);
      setIsModalOpen(false);
      await fetchLevels();
      message.success(editingLevel ? "Đã cập nhật cấp học." : "Đã thêm cấp học.");
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Không thể lưu cấp học.");
      throw err;
    }
  };

  if (isLoading && !levels.length) return <Card><Skeleton active paragraph={{ rows: 5 }} /></Card>;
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
            className="relative pt-8! text-center hover:shadow-lg transition-shadow"
          >
            <div className="absolute top-2 right-2 z-10 flex items-center space-x-1">
              <button
                type="button"
                aria-label={`Sửa ${level.name}`}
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
                type="button"
                aria-label={`Xóa ${level.name}`}
                onClick={() => handleDelete(level)}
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
            <Link to={`/teacher/grades?level=${encodeURIComponent(level.name)}`} className="text-sm font-semibold text-blue-600! hover:text-blue-800!">Xem các khối →</Link>
          </Card>
        ))}
      </div>
      {filteredLevels.length === 0 && <Card><Empty description={keyword ? "Không tìm thấy cấp học phù hợp" : "Chưa có cấp học nào"} /></Card>}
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
