import React, { useState, useEffect, useRef } from "react";
import Button from "./Button";
import MathEditor, { type MathEditorRef } from "./MathEditor";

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
  const [activeTab, setActiveTab] = useState<"math" | "chem" | "phys" | "bio">(
    "math"
  );
  const mathEditorRef = useRef<MathEditorRef>(null);

  useEffect(() => {
    if (isOpen) {
      setLatex("");
    }
  }, [isOpen]);

  const handleInsertClick = () => {
    if (latex.trim()) {
      onInsert(latex);
    }
    onClose();
  };

  // Quick insert templates
  const templates = {
    math: [
      { label: "Phân số", latex: "\\frac{a}{b}" },
      { label: "Căn bậc 2", latex: "\\sqrt{x}" },
      { label: "Căn bậc n", latex: "\\sqrt[n]{x}" },
      { label: "Tích phân", latex: "\\int_{a}^{b} f(x)dx" },
      { label: "Tổng", latex: "\\sum_{i=1}^{n} x_i" },
      { label: "Lũy thừa", latex: "x^{n}" },
      { label: "Chỉ số dưới", latex: "x_{i}" },
      {
        label: "Ma trận 2x2",
        latex: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}",
      },
    ],
    chem: [
      { label: "Mũi tên →", latex: "\\ce{->}" },
      { label: "Cân bằng ⇌", latex: "\\ce{<=>}" },
      { label: "Hai chiều ↔", latex: "\\ce{<->}" },
      { label: "H₂O", latex: "\\ce{H2O}" },
      { label: "H₂SO₄", latex: "\\ce{H2SO4}" },
      { label: "NaCl", latex: "\\ce{NaCl}" },
      { label: "CO₂", latex: "\\ce{CO2}" },
      { label: "Fe²⁺", latex: "\\ce{Fe^{2+}}" },
      { label: "SO₄²⁻", latex: "\\ce{SO4^{2-}}" },
      { label: "OH⁻", latex: "\\ce{OH^{-}}" },
      { label: "Nhiệt độ", latex: "\\ce{->[\\Delta]}" },
      { label: "Xúc tác", latex: "\\ce{->[H2SO4]}" },
    ],
    phys: [
      { label: "Vector v⃗", latex: "\\vec{v}" },
      { label: "Vector F⃗", latex: "\\vec{F}" },
      { label: "m/s", latex: "\\,\\mathrm{m/s}" },
      { label: "m/s²", latex: "\\,\\mathrm{m/s^2}" },
      { label: "Newton (N)", latex: "\\,\\mathrm{N}" },
      { label: "Joule (J)", latex: "\\,\\mathrm{J}" },
      { label: "Độ (°)", latex: "^\\circ" },
      { label: "Sin θ", latex: "\\sin\\theta" },
      { label: "Cos θ", latex: "\\cos\\theta" },
      { label: "Omega (ω)", latex: "\\omega" },
      { label: "Alpha (α)", latex: "\\alpha" },
      { label: "Pi (π)", latex: "\\pi" },
    ],
    bio: [
      { label: "ATP", latex: "\\ce{ATP}" },
      { label: "ADP", latex: "\\ce{ADP}" },
      { label: "DNA", latex: "\\ce{DNA}" },
      { label: "RNA", latex: "\\ce{RNA}" },
      { label: "NAD⁺", latex: "\\ce{NAD^{+}}" },
      { label: "NADH", latex: "\\ce{NADH}" },
      { label: "C₆H₁₂O₆", latex: "\\ce{C6H12O6}" },
      { label: "6CO₂", latex: "\\ce{6CO2}" },
      { label: "6H₂O", latex: "\\ce{6H2O}" },
      { label: "O₂", latex: "\\ce{O2}" },
    ],
  };

  const insertTemplate = (template: string) => {
    setLatex((prev) => prev + template);
    // Focus back to editor
    setTimeout(() => mathEditorRef.current?.toggleKeyboard(), 50);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative"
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

        <div className="space-y-4 flex-1 overflow-y-auto">
          {/* Tabs */}
          <div className="flex gap-2 border-b">
            {[
              { id: "math", label: "Toán" },
              { id: "chem", label: "Hóa" },
              { id: "phys", label: "Lý" },
              { id: "bio", label: "Sinh" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === tab.id
                    ? "text-sky-600 border-b-2 border-sky-600"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Insert Templates */}
          <div>
            <p className="text-sm text-slate-600 mb-2">Chèn nhanh:</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {templates[activeTab].map((tmpl, idx) => (
                <button
                  key={idx}
                  onClick={() => insertTemplate(tmpl.latex)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded hover:bg-sky-50 hover:border-sky-500 transition-colors text-left"
                  title={tmpl.latex}
                >
                  {tmpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Math Editor */}
          <div>
            <p className="text-sm text-slate-600 mb-2">
              Hoặc nhập trực tiếp LaTeX:
            </p>
            <MathEditor ref={mathEditorRef} value={latex} onChange={setLatex} />
          </div>

          {/* Preview */}
          {latex && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-md">
              <p className="text-xs text-slate-500 mb-2">Preview:</p>
              <div
                className="text-center text-lg"
                dangerouslySetInnerHTML={{
                  __html: `\\[${latex}\\]`,
                }}
              />
            </div>
          )}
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
