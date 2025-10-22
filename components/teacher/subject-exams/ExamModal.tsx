import React, { useState, useEffect } from "react";
import Button from "../../Button";
import Input from "../../Input";
import type { Exam, SaveExamRequest } from "../../../types";

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: SaveExamRequest) => Promise<void>;
  editingExam: Exam | null;
}

const ExamModal: React.FC<ExamModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingExam,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editingExam) {
      setTitle(editingExam.title);
      setDescription(editingExam.description);
      setDuration(editingExam.duration);
    } else {
      setTitle("");
      setDescription("");
      setDuration(45); // Default duration
    }
  }, [editingExam, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || duration <= 0) {
      alert("Vui lòng nhập đầy đủ thông tin (Tiêu đề, Thời gian > 0).");
      return;
    }
    setIsSaving(true);
    const dataToSave: SaveExamRequest = {
      id: editingExam?.id || null,
      title: title.trim(),
      description: description.trim(),
      duration: duration,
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
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            {editingExam ? "Cập nhật bài thi" : "Tạo bài thi mới"}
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
            id="examTitle"
            label="Tiêu đề bài thi"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Ví dụ: Đề thi giữa kỳ I"
          />
          <Input
            id="examDescription"
            label="Mô tả (tùy chọn)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn về bài thi"
          />
          <Input
            id="examDuration"
            label="Thời gian làm bài (phút)"
            type="number"
            value={String(duration)}
            onChange={(e) => setDuration(Number(e.target.value))}
            required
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

export default ExamModal;
