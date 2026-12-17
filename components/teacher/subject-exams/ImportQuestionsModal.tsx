import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, App, Button, Checkbox, Empty, Modal, Segmented, Spin, Tag, Upload } from "antd";
import { CheckCircleFilled, CloseCircleFilled, DownloadOutlined, FileExcelOutlined, FileWordOutlined, InboxOutlined, WarningFilled } from "@ant-design/icons";
import apiService from "../../../services/api";
import type { ImportQuestionRow } from "../../../types";
import MathContent from "../../MathContent";
import QuestionImage from "../../QuestionImage";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
  subjectName: string;
}

type Filter = "all" | "valid" | "invalid";

const MAX_BYTES = 10 * 1024 * 1024;
const PAGE = 30;
const LEVELS: Record<string, { text: string; color: string }> = {
  easy: { text: "Dễ", color: "green" },
  medium: { text: "Trung bình", color: "gold" },
  hard: { text: "Khó", color: "red" },
};

const TEMPLATES = [
  {
    format: "word" as const,
    icon: <FileWordOutlined className="self-start text-2xl text-sky-700!" />,
    name: "mẫu Word",
    note: "Hợp với Toán, Lý, Hóa, Văn. Soạn như đề thi: Câu 1, A, B, C, D. Giữ công thức Equation, hình dán trong bài và đoạn trích dùng chung.",
  },
  {
    format: "excel" as const,
    icon: <FileExcelOutlined className="self-start text-2xl text-emerald-700!" />,
    name: "mẫu Excel",
    note: "Hợp khi có nhiều câu ngắn. Mỗi dòng một câu, đặt ảnh lên ô Hình ảnh hoặc ô đáp án.",
  },
];

const isValid = (row: ImportQuestionRow) => row.errors.length === 0;

const PreviewRow: React.FC<{ row: ImportQuestionRow; isWord: boolean; checked: boolean; onToggle: () => void }> = ({ row, isWord, checked, onToggle }) => {
  const level = LEVELS[row.level] ?? LEVELS.medium;
  const name = `${isWord ? "Câu" : "Dòng"} ${row.row}`;
  return (
    <article className={`rounded-2xl border p-4 ${isValid(row) ? (checked ? "border-sky-300 bg-white" : "border-slate-200 bg-slate-50") : "border-red-200 bg-red-50/40"}`}>
      <div className="flex items-start gap-3">
        <Checkbox checked={checked} disabled={!isValid(row)} onChange={onToggle} aria-label={`Chọn ${name}`} className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-y-1">
            <span className="mr-3 text-sm font-bold text-slate-700">{name}</span>
            <Tag color={level.color}>{level.text}</Tag>
            <Tag>{row.mark} điểm</Tag>
            {row.options.filter((option) => option.isCorrect).length > 1 && <Tag color="blue">Nhiều đáp án</Tag>}
          </div>
          {row.errors.map((error) => <p key={error} className="mb-2 flex gap-2 text-sm font-medium text-red-700"><CloseCircleFilled className="mt-1" /> {error}</p>)}
          {row.warnings.map((warning) => <p key={warning} className="mb-2 flex gap-2 text-sm text-amber-800"><WarningFilled className="mt-1" /> {warning}</p>)}
          {row.content && <MathContent content={row.content} className="font-semibold leading-7 text-slate-800" />}
          <QuestionImage src={row.imageUrl} alt={`Hình của ${name}`} className="my-3 rounded-xl border border-slate-200 bg-white p-2" />
          {row.options.length > 0 && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {row.options.map((option, index) => (
                <div key={index} className={`flex min-w-0 items-start gap-2 rounded-xl border p-2.5 text-sm ${option.isCorrect ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md text-xs font-bold ${option.isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{String.fromCharCode(65 + index)}</span>
                  <span className="min-w-0 flex-1 space-y-2">
                    {option.content && <MathContent content={option.content} className="text-slate-700" />}
                    <QuestionImage src={option.imageUrl} alt={`Hình đáp án ${String.fromCharCode(65 + index)} của ${name}`} size="option" />
                  </span>
                  {option.isCorrect && <CheckCircleFilled className="mt-1 text-emerald-600!" aria-label="Đáp án đúng" />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

const ImportQuestionsModal: React.FC<Props> = ({ isOpen, onClose, onImportSuccess, subjectName }) => {
  const { message } = App.useApp();
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<ImportQuestionRow[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<Filter>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const readSequence = useRef(0);

  const reset = () => {
    readSequence.current++;
    setFile(null);
    setRows(null);
    setReading(false);
    setError(null);
  };
  useEffect(() => { if (isOpen) reset(); }, [isOpen]);

  const readFile = async (next: File) => {
    const sequence = ++readSequence.current;
    setError(null);
    if (!/\.(xlsx|xls|docx)$/i.test(next.name)) {
      setError(/\.doc$/i.test(next.name) ? "File .doc kiểu cũ chưa đọc được. Trong Word, chọn Save As và lưu thành .docx." : "Chỉ nhận file Word (.docx) hoặc Excel (.xlsx, .xls).");
      return;
    }
    if (next.size > MAX_BYTES) {
      setError("File vượt quá 10 MB. Hãy nén ảnh trong file (Word: Picture Format → Compress Pictures) hoặc tách thành nhiều file.");
      return;
    }
    setFile(next);
    setReading(true);
    try {
      const result = await apiService.questions.previewImport(next, subjectName);
      if (sequence !== readSequence.current) return;
      setRows(result);
      // Câu đã có trong ngân hàng không được chọn sẵn để tránh nhập trùng.
      setSelected(new Set(result.filter((row) => isValid(row) && !row.duplicate).map((row) => row.index)));
      setFilter("all");
      setVisibleCount(PAGE);
    } catch (err) {
      if (sequence === readSequence.current) setError(err instanceof Error ? err.message : "Không đọc được file.");
    } finally {
      if (sequence === readSequence.current) setReading(false);
    }
  };

  const downloadTemplate = async (format: "word" | "excel") => {
    setDownloading(format);
    setError(null);
    try {
      await apiService.questions.downloadTemplate(format);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không tải được file mẫu.");
    } finally {
      setDownloading(null);
    }
  };

  const submit = async () => {
    if (!file || !selected.size) return;
    setSaving(true);
    setError(null);
    try {
      const { saved, total } = await apiService.questions.importFromFile(file, subjectName, "CREATE", [...selected]);
      if (saved === 0) {
        setError("Chưa lưu được câu hỏi nào. Vui lòng thử lại.");
        return;
      }
      if (saved === total) message.success(`Đã nhập ${saved} câu hỏi.`);
      else message.warning(`Đã nhập ${saved}/${total} câu hỏi, số còn lại chưa lưu được.`, 6);
      onImportSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không nhập được file.");
    } finally {
      setSaving(false);
    }
  };

  const validRows = useMemo(() => rows?.filter(isValid) ?? [], [rows]);
  const invalidCount = (rows?.length ?? 0) - validRows.length;
  const shownRows = useMemo(() => rows?.filter((row) => filter === "all" || isValid(row) === (filter === "valid")) ?? [], [rows, filter]);
  const allSelected = validRows.length > 0 && selected.size === validRows.length;
  const isWord = /\.docx$/i.test(file?.name ?? "");

  const toggle = (index: number) => setSelected((current) => {
    const next = new Set(current);
    if (!next.delete(index)) next.add(index);
    return next;
  });

  return (
    <Modal
      open={isOpen}
      onCancel={saving ? undefined : onClose}
      maskClosable={!rows}
      title={rows ? "Kiểm tra trước khi nhập" : `Nhập câu hỏi từ file mẫu · ${subjectName}`}
      width={900}
      style={{ top: 24 }}
      styles={{ body: { maxHeight: "calc(100dvh - 11.5rem)", overflowY: "auto" } }}
      footer={rows ? [
        <Button key="back" disabled={saving} onClick={reset}>Chọn file khác</Button>,
        <Button key="submit" type="primary" loading={saving} disabled={!selected.size} onClick={() => void submit()}>Nhập {selected.size} câu</Button>,
      ] : [<Button key="cancel" onClick={onClose}>Hủy</Button>]}
    >
      {error && <Alert showIcon type="error" message={error} className="mb-4" />}

      {!rows ? (
        <div className="grid grid-cols-1 gap-4 pt-2">
          <div className="import-wizard__intro"><span className="eyebrow">3 bước đơn giản</span><h3>Tải mẫu → điền câu hỏi → tải lên</h3><p>Hệ thống đọc cả công thức và hình trong file, rồi cho bạn xem lại từng câu trước khi lưu.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {TEMPLATES.map(({ format, icon, name, note }) => (
              <div key={format} className="import-wizard__download flex-col items-stretch!">
                <div><b className="flex items-center gap-2">{icon}Bước 1. Tải {name}</b><p className="mt-2! text-sm leading-6">{note}</p></div>
                <Button className="mt-auto" icon={<DownloadOutlined />} loading={downloading === format} onClick={() => void downloadTemplate(format)}>Tải {name}</Button>
              </div>
            ))}
          </div>
          <Alert showIcon type="info" message="Quy ước nhanh" description="Mức độ: Dễ / Trung bình / Khó. Đáp án đúng: 1 hoặc 1,3. Công thức viết giữa hai dấu $ hoặc bằng Equation của Word." />
          <Spin spinning={reading} tip="Đang đọc câu hỏi, công thức và hình...">
            <Upload.Dragger
              showUploadList={false}
              accept=".docx,.xlsx,.xls,.doc"
              disabled={reading}
              beforeUpload={(next) => {
                void readFile(next);
                return false;
              }}
            >
              <p className="ant-upload-drag-icon"><InboxOutlined /></p>
              <p className="ant-upload-text">Bước 2. Kéo file vào đây hoặc bấm để chọn</p>
              <p className="ant-upload-hint">Định dạng hỗ trợ: .docx, .xlsx, .xls. Tối đa 10 MB.</p>
            </Upload.Dragger>
          </Spin>
        </div>
      ) : (
        <div>
          <div className="sticky top-0 z-10 -mx-1 mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-1 py-3">
            <Checkbox
              checked={allSelected}
              indeterminate={selected.size > 0 && !allSelected}
              disabled={!validRows.length}
              onChange={() => setSelected(allSelected ? new Set() : new Set(validRows.map((row) => row.index)))}
            >
              Chọn tất cả câu nhập được
            </Checkbox>
            <Segmented
              value={filter}
              onChange={(value) => {
                setFilter(value as Filter);
                setVisibleCount(PAGE);
              }}
              options={[
                { value: "all", label: `Tất cả ${rows.length}` },
                { value: "valid", label: `Nhập được ${validRows.length}` },
                { value: "invalid", label: `Cần sửa ${invalidCount}` },
              ]}
            />
          </div>
          {invalidCount > 0 && <Alert showIcon type="warning" className="mb-3" message={`${invalidCount} câu chưa nhập được. Sửa các câu đó trong file rồi tải lại, hoặc nhập trước ${validRows.length} câu còn lại.`} />}
          <div className="grid grid-cols-1 gap-3">
            {shownRows.slice(0, visibleCount).map((row) => (
              <PreviewRow key={row.index} row={row} isWord={isWord} checked={selected.has(row.index)} onToggle={() => toggle(row.index)} />
            ))}
            {!shownRows.length && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có câu nào ở mục này" />}
            {shownRows.length > visibleCount && <Button onClick={() => setVisibleCount(visibleCount + PAGE)}>Xem thêm {Math.min(PAGE, shownRows.length - visibleCount)} câu</Button>}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ImportQuestionsModal;
