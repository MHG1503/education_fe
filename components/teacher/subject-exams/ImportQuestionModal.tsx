import React, { useState } from "react";
import Button from "../../Button";
import apiService from "../../../services/api";

interface ImportQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
  subjectId: number;
}

const ImportQuestionsModal: React.FC<ImportQuestionsModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
  subjectId,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert("Vui lòng chọn một file để import.");
      return;
    }
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("subject", String(subjectId)); // API expects 'subject' not 'subjectId'

    try {
      await apiService.questions.importFile(formData);
      alert("Import câu hỏi thành công!");
      onImportSuccess();
      onClose();
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi import: ${err.message}`);
      }
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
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
            Import câu hỏi từ file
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
          <p className="text-sm text-slate-600">
            Chọn file Excel (.xlsx) chứa câu hỏi để tải lên. File cần tuân thủ
            đúng định dạng mẫu.
          </p>
          <input
            type="file"
            id="fileImport"
            accept=".xlsx"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
          />
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="light"
              onClick={onClose}
              disabled={isUploading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isUploading || !selectedFile}>
              {isUploading ? "Đang tải lên..." : "Import"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ImportQuestionsModal;
