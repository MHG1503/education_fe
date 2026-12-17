import React, { useState, useEffect } from "react";
import { App } from "antd";
import Button from "../Button";
import Input from "../Input";
import type { Grade, SaveGradeRequest, EducationLevel } from "../../types";

interface GradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveGradeRequest) => Promise<void>;
  editingGrade: Grade | null;
  educationLevels: EducationLevel[];
  defaultLevelId?: number;
}

const GradeModal: React.FC<GradeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingGrade,
  educationLevels,
  defaultLevelId,
}) => {
  const [formData, setFormData] = useState({ gradeName: "", imageUrl: "" });
  const [educationLevelId, setEducationLevelId] = useState<number | "">("");
  const [isSaving, setIsSaving] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (isOpen) {
      if (editingGrade) {
        setFormData({
          gradeName: editingGrade.gradeName || "",
          imageUrl: editingGrade.imageUrl || "",
        });
        const level = educationLevels.find(
          (l) => l.name === editingGrade.educationLevelName
        );
        setEducationLevelId(level ? level.id : "");
      } else {
        setFormData({ gradeName: "", imageUrl: "" });
        setEducationLevelId(defaultLevelId ?? "");
      }
    }
  }, [defaultLevelId, editingGrade, isOpen, educationLevels]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.gradeName.trim();

    if (!trimmedName) {
      message.warning("Vui lòng điền tên khối lớp.");
      return;
    }
    if (!educationLevelId) {
      message.warning("Vui lòng chọn cấp học.");
      return;
    }

    setIsSaving(true);

    const dataToSave: SaveGradeRequest = {
      id: editingGrade?.id || null,
      gradeName: trimmedName,
      educationLevelId: Number(educationLevelId),
      imageUrl: formData.imageUrl.trim() || undefined,
    };

    try {
      await onSave(dataToSave);
    } catch {
      // Error is handled by parent, this just stops the loading state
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
            {editingGrade ? "Cập nhật khối lớp" : "Tạo khối lớp mới"}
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
          <div>
            <label
              htmlFor="educationLevel"
              className="block text-sm font-semibold text-slate-700"
            >
              Cấp học
            </label>
            <select
              id="educationLevel"
              value={educationLevelId}
              onChange={(e) => setEducationLevelId(Number(e.target.value))}
              required
              className="mt-2 block h-11 w-full px-3 text-base sm:text-sm"
            >
              <option value="" disabled>
                -- Chọn cấp học --
              </option>
              {educationLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            id="gradeName"
            label="Tên khối lớp"
            value={formData.gradeName}
            onChange={(e) =>
              setFormData({ ...formData, gradeName: e.target.value })
            }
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
