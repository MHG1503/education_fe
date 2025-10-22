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
  const [importFile, setImportFile] = useState<File | null>(null);

  const handleImportFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) {
      alert("Vui lòng chọn một file để import.");
      return;
    }
    const formData = new FormData();
    formData.append("file", importFile);
    formData.append("subjectId", String(subjectId));
    try {
      await apiService.questions.importFile(formData);
      alert("Import câu hỏi thành công!");
      setImportFile(null);
      onImportSuccess();
    } catch (err) {
      if (err instanceof Error) alert(`Lỗi: ${err.message}`);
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
        <form onSubmit={handleImportFile} className="space-y-4">
          <div>
            <label
              htmlFor="file-upload"
              className="block text-sm font-medium text-slate-700"
            >
              Chọn file
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-slate-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-slate-600">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-white rounded-md font-medium text-sky-600 hover:text-sky-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-sky-500"
                  >
                    <span>Tải file lên</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      onChange={(e) =>
                        setImportFile(e.target.files?.[0] || null)
                      }
                    />
                  </label>
                  <p className="pl-1">hoặc kéo và thả</p>
                </div>
                <p className="text-xs text-slate-500">
                  {importFile ? importFile.name : "DOCX, XLSX, ..."}
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="light" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit">Import</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ImportQuestionsModal;
