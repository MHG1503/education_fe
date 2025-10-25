import React, { useState } from "react";
import Button from "../../Button";
import apiService from "../../../services/api";

interface ImportQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
  subjectName: string;
}

const ImportQuestionsModal: React.FC<ImportQuestionsModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
  subjectName,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [action, setAction] = useState("CREATE");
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
    if (!subjectName) {
      alert("Không xác định được tên môn học. Vui lòng thử lại.");
      return;
    }

    setIsUploading(true);

    try {
      const responseMessage = await apiService.questions.importFromFile(
        selectedFile,
        subjectName,
        action
      );
      alert(responseMessage); // Show success message from backend
      onImportSuccess();
      onClose();
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi import file: ${err.message}`);
      }
    } finally {
      setIsUploading(false);
      // Reset state
      const fileInput = document.getElementById(
        "fileImport"
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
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
          <div className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <p className="font-semibold mb-3 text-slate-800">
              Hướng dẫn & Cấu trúc file Excel (.xlsx):
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>
                <strong className="text-slate-700">Lưu ý quan trọng:</strong>{" "}
                Tên các cột (hàng đầu tiên) phải <strong>chính xác</strong> như
                mô tả, bao gồm cả chữ hoa và khoảng trắng.
              </li>
              <li>
                Cột{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Question
                </code>
                : Nội dung câu hỏi.
              </li>
              <li>
                Cột{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Mark
                </code>
                : Điểm số cho câu hỏi (ví dụ: 1, 2.5).
              </li>
              <li>
                Cột{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Level
                </code>
                : Mức độ khó. Phải điền chính xác một trong các giá trị sau:{" "}
                <code className="font-mono bg-slate-200 px-1 py-0.5 rounded text-xs">
                  Dễ
                </code>
                ,{" "}
                <code className="font-mono bg-slate-200 px-1 py-0.5 rounded text-xs">
                  Trung bình
                </code>
                ,{" "}
                <code className="font-mono bg-slate-200 px-1 py-0.5 rounded text-xs">
                  Khó
                </code>
                .
              </li>
              <li>
                Cột{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Correct Answer
                </code>
                : <strong>Số thứ tự</strong> của đáp án đúng. Ví dụ: nếu{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Answer 3
                </code>{" "}
                là đáp án đúng, cột này điền số <strong>3</strong>.
              </li>
              <li>
                Các cột{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Answer 1
                </code>
                ,{" "}
                <code className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-sm">
                  Answer 2
                </code>
                , ...: Nội dung các đáp án tương ứng.
              </li>
            </ul>
            <div className="mt-4 text-xs text-slate-500 bg-white border border-slate-200 p-2 rounded-md">
              <p>
                <strong>Mẹo:</strong> Bạn có thể tạo file mẫu với các cột trên
                và thêm dữ liệu để đảm bảo định dạng chính xác trước khi import
                hàng loạt.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="importAction"
              className="block text-sm font-medium text-slate-700"
            >
              Hành động
            </label>
            <select
              id="importAction"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm rounded-md"
            >
              <option value="CREATE">Tạo mới câu hỏi</option>
              <option value="UPDATE" disabled>
                Cập nhật câu hỏi đã có (Chưa hỗ trợ)
              </option>
            </select>
          </div>

          <input
            type="file"
            id="fileImport"
            accept=".xlsx, .xls"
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
              {isUploading ? "Đang xử lý..." : "Import"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ImportQuestionsModal;
