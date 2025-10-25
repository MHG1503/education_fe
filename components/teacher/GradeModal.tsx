import React, { useState, useEffect } from "react";
import Button from "../Button";
import Input from "../Input";
import type { Grade, SaveGradeRequest } from "../../types";

interface GradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveGradeRequest) => Promise<void>;
  editingGrade: Grade | null;
}

const GradeModal: React.FC<GradeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingGrade,
}) => {
  const [formData, setFormData] = useState({ name: "", imageUrl: "" });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editingGrade) {
      // Backend DTO uses 'subjectName' for grade name
      setFormData({
        name: editingGrade.subjectName,
        imageUrl: editingGrade.imageUrl || "",
      });
    } else {
      setFormData({ name: "", imageUrl: "" });
    }
  }, [editingGrade, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();

    if (!trimmedName) {
      alert("Vui lòng điền tên khối lớp.");
      return;
    }
    setIsSaving(true);

    const dataToSave: SaveGradeRequest = {
      id: editingGrade?.id || null,
      // Map UI 'name' to backend 'subjectName'
      subjectName: trimmedName,
      imageUrl: formData.imageUrl.trim() || undefined,
    };

    try {
      await onSave(dataToSave);
    } catch (error) {
      // Error is handled by parent, this just stops the loading state
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            {editingGrade ? "Cập nhật khối lớp" : "Tạo khối lớp mới"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800"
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
            id="gradeName"
            label="Tên khối lớp"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Ví dụ: Khối 6"
          />
          <Input
            id="gradeImageUrl"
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
              {isSaving ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GradeModal;
