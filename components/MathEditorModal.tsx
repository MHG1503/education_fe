import React, { useState, useEffect, useRef } from "react";
import Button from "./Button";
import MathEditor, { type MathEditorRef } from "./MathEditor";
import { AppstoreOutlined, ExperimentOutlined, FunctionOutlined, SearchOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { Empty, Input, Segmented } from "antd";
import { FORMULA_TEMPLATES, type FormulaSubject } from "./formulaTemplates";

interface MathEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latex: string, displayMode: "inline" | "block") => void;
  insertLabel?: string;
  defaultTab?: FormulaSubject;
}

const MathEditorModal: React.FC<MathEditorModalProps> = ({
  isOpen,
  onClose,
  onInsert,
  insertLabel = "Chèn vào nội dung",
  defaultTab = "math",
}) => {
  const [latex, setLatex] = useState("");
  const [displayMode, setDisplayMode] = useState<"inline" | "block">("inline");
  const [activeTab, setActiveTab] = useState<FormulaSubject>(defaultTab);
  const [search, setSearch] = useState("");
  const mathEditorRef = useRef<MathEditorRef>(null);

  useEffect(() => {
    if (isOpen) {
      setLatex("");
      setDisplayMode("inline");
      setSearch("");
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  const handleInsertClick = () => {
    if (latex.trim()) {
      onInsert(latex, displayMode);
    }
    onClose();
  };

  const insertTemplate = (template: string) => {
    mathEditorRef.current?.insert(template);
  };

  if (!isOpen) return null;

  const query = search.trim().toLocaleLowerCase("vi");
  const visibleTemplates = FORMULA_TEMPLATES[activeTab].filter((template) =>
    `${template.category} ${template.label} ${template.hint ?? ""}`.toLocaleLowerCase("vi").includes(query),
  );
  const categories = [...new Set(visibleTemplates.map((template) => template.category))];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-2 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative my-2 flex max-h-[calc(100dvh-1rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-xl sm:my-4 sm:max-h-[calc(100dvh-2rem)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b pb-3 mb-4">
          <div><h3 className="text-xl font-bold text-slate-800">Tạo công thức</h3><p className="mt-1 text-sm text-slate-500">Chọn một mẫu bên dưới rồi điền số hoặc ký hiệu vào ô trống.</p></div>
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

        <div className="min-h-0 min-w-0 space-y-4 flex-1 overflow-y-auto overscroll-contain pr-1">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { id: "math", label: "Toán học", icon: <FunctionOutlined /> },
              { id: "phys", label: "Vật lý", icon: <ThunderboltOutlined /> },
              { id: "chem", label: "Hóa học", icon: <ExperimentOutlined /> },
              { id: "bio", label: "Sinh học", icon: <AppstoreOutlined /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                type="button"
                className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "border-sky-500 bg-sky-50 text-sky-700"
                    : "border-slate-200 text-slate-600 hover:border-sky-300 hover:text-sky-700"
                }`}
              >
                {tab.icon}{tab.label}
              </button>
            ))}
          </div>

          {/* Quick Insert Templates */}
          <div>
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-700">1. Chọn dạng công thức</p>
                <p className="text-xs text-slate-500">{FORMULA_TEMPLATES[activeTab].length} mẫu, được chia theo chủ đề</p>
              </div>
              <Input
                allowClear
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                prefix={<SearchOutlined className="text-slate-400!" />}
                placeholder="Tìm phân số, vận tốc, ion..."
                className="sm:max-w-xs"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => (
                <React.Fragment key={category}>
                  <div className="col-span-full mt-1 flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-700">{category}</span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                  {visibleTemplates.filter((template) => template.category === category).map((tmpl) => (
                    <button
                      key={`${tmpl.category}-${tmpl.label}`}
                      onClick={() => insertTemplate(tmpl.latex)}
                      type="button"
                      className="group min-h-24 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-sky-400 hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-100"
                    >
                      <span className="block font-semibold text-slate-800 group-hover:text-sky-700">{tmpl.label}</span>
                      <span className="mt-3 block text-center text-xl font-medium text-sky-700">{tmpl.visual}</span>
                      {tmpl.hint && <span className="mt-1 block text-xs text-slate-500">{tmpl.hint}</span>}
                    </button>
                  ))}
                </React.Fragment>
              ))}
            </div>
            {visibleTemplates.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không tìm thấy mẫu phù hợp" />}
          </div>

          {/* Math Editor */}
          <div>
            <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"><p className="font-semibold text-slate-700">2. Điền nội dung vào công thức</p><span className="text-xs text-slate-500">Bàn phím công thức sẽ tự hiện khi bạn chạm vào vùng nhập</span></div>
            <MathEditor ref={mathEditorRef} value={latex} onChange={setLatex} placeholder="Chạm vào đây để bắt đầu" />
          </div>

          {/* Preview */}
          {latex && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-sky-700">3. Xem trước kết quả</p>
                <span className="text-xs text-slate-500">Hiển thị giống khi vào câu hỏi</span>
              </div>
              <div className="flex min-h-16 items-center justify-center rounded-lg bg-white px-4 py-3 shadow-sm ring-1 ring-sky-100">
                <MathEditor value={latex} onChange={() => undefined} readOnly className="pointer-events-none min-h-0 border-0! bg-transparent! p-0! text-center shadow-none! ring-0!" />
              </div>
            </div>
          )}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="mb-2 text-sm font-semibold text-slate-700">4. Chọn cách đặt trong câu</p>
            <Segmented block value={displayMode} onChange={(value) => setDisplayMode(value as "inline" | "block")} options={[{ label: "Cùng dòng với chữ", value: "inline" }, { label: "Một dòng riêng", value: "block" }]} />
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 pt-4 mt-4 border-t sm:flex-row sm:justify-end">
          <Button type="button" variant="light" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" onClick={handleInsertClick} disabled={!latex.trim()}>
            {insertLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MathEditorModal;
