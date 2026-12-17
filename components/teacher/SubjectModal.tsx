import React, { useState, useEffect } from "react";
import { App } from "antd";
import Button from "../Button";
import Input from "../Input";
import type { Subject, SaveSubjectRequest } from "../../types";

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveSubjectRequest) => Promise<void>;
  editingSubject: Subject | null;
}

const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSubject,
}) => {
  // Internal state uses simple names for easier form handling
  const [formData, setFormData] = useState({ name: "", imageUrl: "" });
  const [isSaving, setIsSaving] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (editingSubject) {
      setFormData({
        name: editingSubject.subjectName,
        imageUrl: editingSubject.imageUrl || "",
      });
    } else {
      setFormData({ name: "", imageUrl: "" });
    }
  }, [editingSubject, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();

    if (!trimmedName) {
      message.warning("Vui lòng điền đầy đủ tên môn học.");
      return;
    }
    setIsSaving(true);

    // Map frontend state to the backend's expected structure
    const dataToSave: SaveSubjectRequest = {
      id: editingSubject?.id || null,
      subjectName: trimmedName,
      imageUrl: formData.imageUrl.trim() || undefined, // Send undefined if empty so it doesn't get saved as an empty string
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
            {editingSubject ? "Cập nhật môn học" : "Tạo môn học mới"}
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
            id="subjectName"
            label="Tên môn học"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Ví dụ: Toán học"
          />
          <Input
            id="subjectImageUrl"
            label="URL Hình ảnh (tùy chọn)"
            value={formData.imageUrl}
            onChange={(e) =>
              setFormData({ ...formData, imageUrl: e.target.value })
            }
            placeholder="https://example.com/image.png"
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
              {isSaving
                ? "Đang lưu..."
                : editingSubject
                ? "Lưu thay đổi"
                : "Tạo môn học"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubjectModal;
