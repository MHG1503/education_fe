import React, { useState, useEffect } from "react";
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
      alert("Vui lòng điền đầy đủ Tên và Mã cấp học.");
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
            {editingLevel ? "Cập nhật cấp học" : "Tạo cấp học mới"}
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
