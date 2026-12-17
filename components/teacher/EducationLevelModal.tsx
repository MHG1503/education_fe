import React, { useState, useEffect } from "react";
import { App } from "antd";
import Button from "../Button";
import Input from "../Input";
import type { EducationLevel, SaveEducationLevelRequest } from "../../types";

interface EducationLevelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveEducationLevelRequest) => Promise<void>;
  editingLevel: EducationLevel | null;
}

const EducationLevelModal: React.FC<EducationLevelModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingLevel,
}) => {
  const [formData, setFormData] = useState({ name: "", code: "" });
  const [isSaving, setIsSaving] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (editingLevel) {
      setFormData({ name: editingLevel.name, code: editingLevel.code });
    } else {
      setFormData({ name: "", code: "" });
    }
  }, [editingLevel, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedCode = formData.code.trim();

    if (!trimmedName || !trimmedCode) {
      message.warning("Vui lòng điền đầy đủ Tên và Mã cấp học.");
      return;
    }
    setIsSaving(true);

    const dataToSave: SaveEducationLevelRequest = {
      id: editingLevel?.id || null,
      name: trimmedName,
      code: trimmedCode,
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-2 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative my-2 max-h-[calc(100dvh-1rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-slate-200 sm:my-4 sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            {editingLevel ? "Cập nhật cấp học" : "Tạo cấp học mới"}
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="levelName"
            label="Tên cấp học"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Ví dụ: Trung học cơ sở"
          />
          <Input
            id="levelCode"
            label="Mã cấp học"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            required
            placeholder="Ví dụ: THCS"
          />
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="light"
              onClick={onClose}
              disabled={isSaving}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EducationLevelModal;
