import React, { useState, useEffect } from "react";
import Button from "./Button";
import MathEditor from "./MathEditor";

interface MathEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latex: string) => void;
}

const MathEditorModal: React.FC<MathEditorModalProps> = ({
  isOpen,
  onClose,
  onInsert,
}) => {
  const [latex, setLatex] = useState("");

  useEffect(() => {
    // Reset latex when modal opens
    if (isOpen) {
      setLatex("");
    }
  }, [isOpen]);

  const handleInsertClick = () => {
    if (latex.trim()) {
      onInsert(latex);
    }
    onClose(); // Always close after attempting insert
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-slate-800">
            Soạn thảo công thức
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
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {/* FIX: Wrapped string in {'...'} and escaped backslash to prevent potential parsing errors with `{...}` in JSX. */}
            Sử dụng cú pháp LaTeX để nhập công thức. Hỗ trợ Toán, Lý và Hóa
            (dùng lệnh <code>{"\\ce{...}"}</code>).
          </p>
          <MathEditor value={latex} onChange={setLatex} />
        </div>
        <div className="flex justify-end gap-2 pt-4 mt-4 border-t">
          <Button type="button" variant="light" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" onClick={handleInsertClick}>
            Chèn công thức
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MathEditorModal;
