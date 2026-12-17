import React, { useState, useEffect, useCallback, useRef } from "react";
import { App, Dropdown, Skeleton, Spin, Tooltip } from "antd";
import { CloseOutlined, DeleteOutlined, FunctionOutlined, HighlightOutlined, PictureOutlined, PlusOutlined, UploadOutlined } from "@ant-design/icons";
import Button from "../../Button";
import apiService from "../../../services/api";
import { IMAGE_ACCEPT, imageFromClipboard } from "../../../services/questionImage";
import type { Option, Question, SaveQuestionRequest, QuestionType } from "../../../types";
import Input from "../../Input";
import MathEditorModal from "../../MathEditorModal";
import QuestionImage from "../../QuestionImage";
import QuestionDisplay from "../../student/quiz/QuestionDisplay";
import { profileForSubject, type QuickSymbol } from "../../subjectProfiles";
import FigureBuilderModal from "./FigureBuilderModal";
import { useImageUpload } from "./useImageUpload";

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingQuestionId: number | null;
  subjectId: number;
  subjectName: string;
}

interface Draft {
  content: string;
  imageUrl: string | null;
  type: QuestionType;
  level: string;
  mark: number;
  options: Option[];
}

/** Ô đang soạn: nội dung câu hỏi hoặc phương án thứ n. */
type Target = "content" | number;

// Giới hạn cột question.content và options.content trong database.
const MAX_CONTENT = 2000;
const MAX_OPTION = 255;
const MAX_OPTIONS = 8;

const emptyDraft = (): Draft => ({
  content: "",
  imageUrl: null,
  type: "SINGLE_CHOICE",
  level: "easy",
  mark: 1,
  options: [true, false, false, false].map((isCorrect) => ({ content: "", isCorrect, imageUrl: null })),
});

// API có thể trả nhãn tiếng Việt từ dữ liệu cũ.
const levelApiToState = (apiLevel?: string): string => {
  const mapping: Record<string, string> = { Dễ: "easy", "Trung bình": "medium", Khó: "hard" };
  return apiLevel ? mapping[apiLevel] || apiLevel : "easy";
};

const validate = (draft: Draft): string | null => {
  if (!draft.content.trim()) return "Vui lòng nhập nội dung câu hỏi.";
  if (draft.content.length > MAX_CONTENT) return `Nội dung câu hỏi tối đa ${MAX_CONTENT} ký tự.`;
  const blank = draft.options.findIndex((option) => !option.content.trim() && !option.imageUrl);
  if (blank >= 0) return `Đáp án ${String.fromCharCode(65 + blank)} cần có chữ hoặc hình.`;
  const long = draft.options.findIndex((option) => option.content.length > MAX_OPTION);
  if (long >= 0) return `Đáp án ${String.fromCharCode(65 + long)} tối đa ${MAX_OPTION} ký tự.`;
  if (!draft.options.some((option) => option.isCorrect)) return "Vui lòng chọn ít nhất một đáp án đúng.";
  if (!Number.isInteger(draft.mark) || draft.mark < 1) return "Điểm số phải là số nguyên từ 1 trở lên.";
  return null;
};

const Counter: React.FC<{ length: number; max: number }> = ({ length, max }) =>
  length < max * 0.7 ? null : (
    <span className={`text-xs font-semibold ${length > max ? "text-red-600" : "text-slate-500"}`}>{length}/{max} ký tự</span>
  );

const QuestionModal: React.FC<QuestionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingQuestionId,
  subjectId,
  subjectName,
}) => {
  const { message, modal } = App.useApp();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [savedDraft, setSavedDraft] = useState<Draft>(draft);
  const [previous, setPrevious] = useState<Pick<Draft, "content" | "imageUrl"> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [mathTarget, setMathTarget] = useState<Target | null>(null);
  const [figureTarget, setFigureTarget] = useState<Target | null>(null);
  const [uploadTarget, setUploadTarget] = useState<Target | null>(null);

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const optionRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileTarget = useRef<Target>("content");
  const lastTarget = useRef<Target>("content");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { uploading, upload } = useImageUpload(setFormError);
  const profile = profileForSubject(subjectName);

  const startWith = useCallback((next: Draft) => {
    setDraft(next);
    setSavedDraft(next);
    lastTarget.current = "content";
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setPrevious(null);
    if (!editingQuestionId) {
      startWith(emptyDraft());
      return;
    }
    let active = true;
    setIsLoading(true);
    apiService.questions
      .getDetail(editingQuestionId)
      .then((data) => {
        if (!active) return;
        startWith({
          content: data.content,
          imageUrl: data.imageUrl ?? null,
          type: data.type,
          level: levelApiToState(data.level),
          mark: data.mark || 1,
          options: data.options.map((option) => ({ ...option, content: option.content ?? "" })),
        });
      })
      .catch((err) => active && setFormError(`Không tải được câu hỏi: ${err.message}`))
      .finally(() => active && setIsLoading(false));
    return () => { active = false; };
  }, [isOpen, editingQuestionId, startWith]);

  useEffect(() => {
    if (formError) scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [formError]);

  const patch = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }));
  const patchTarget = (target: Target, changes: { content?: string; imageUrl?: string | null }) =>
    setDraft((current) => target === "content"
      ? { ...current, ...changes }
      : { ...current, options: current.options.map((option, i) => (i === target ? { ...option, ...changes } : option)) });

  const changeType = (type: QuestionType) => {
    // Câu một đáp án chỉ giữ lại đáp án đúng đầu tiên.
    const firstCorrect = draft.options.findIndex((option) => option.isCorrect);
    patch({ type, options: type === "SINGLE_CHOICE" ? draft.options.map((option, i) => ({ ...option, isCorrect: i === firstCorrect })) : draft.options });
  };

  const toggleCorrect = (index: number) =>
    patch({ options: draft.options.map((option, i) => ({ ...option, isCorrect: draft.type === "SINGLE_CHOICE" ? i === index : i === index ? !option.isCorrect : option.isCorrect })) });

  const removeOption = (index: number) => {
    if (draft.options.length <= 2) return;
    lastTarget.current = "content";
    patch({ options: draft.options.filter((_, i) => i !== index) });
  };

  /** Chèn vào vị trí con trỏ; textarea vẫn nhớ vùng chọn sau khi mất focus. */
  const insertText = (target: Target, open: string, close = "") => {
    const element = target === "content" ? contentRef.current : optionRefs.current[target];
    if (!element) return;
    const { selectionStart: start, selectionEnd: end, value } = element;
    const inserted = open + (close ? value.slice(start, end) + close : "");
    patchTarget(target, { content: value.slice(0, start) + inserted + value.slice(end) });
    const caret = close ? start + open.length + (end - start) : start + inserted.length;
    setTimeout(() => {
      element.focus();
      element.setSelectionRange(caret, caret);
    }, 0);
  };

  const insertSymbol = (symbol: QuickSymbol) => insertText(lastTarget.current, symbol.open, symbol.close);

  const insertFormula = (latex: string, displayMode: "inline" | "block") => {
    if (mathTarget === null) return;
    insertText(mathTarget, displayMode === "block" ? `\n$$${latex.trim()}$$\n` : ` $${latex.trim()}$ `);
    setMathTarget(null);
  };

  const uploadTo = async (target: Target, file: File) => {
    setFormError(null);
    setUploadTarget(target);
    const url = await upload(file);
    setUploadTarget(null);
    if (url) patchTarget(target, { imageUrl: url });
    return url !== null;
  };

  const pickFile = (target: Target) => {
    fileTarget.current = target;
    fileInputRef.current?.click();
  };

  // Dán hoặc kéo ảnh vào ô nào thì ảnh thuộc ô đó.
  const imageDropHandlers = (target: Target) => ({
    onPaste: (event: React.ClipboardEvent) => {
      const file = imageFromClipboard(event);
      if (!file || uploading) return;
      event.preventDefault();
      void uploadTo(target, file);
    },
    onDragOver: (event: React.DragEvent) => event.preventDefault(),
    onDrop: (event: React.DragEvent) => {
      const file = event.dataTransfer.files[0];
      if (!file) return;
      event.preventDefault();
      if (!uploading) void uploadTo(target, file);
    },
  });

  const save = async (continueAfter: boolean) => {
    const error = validate(draft);
    setFormError(error);
    if (error) return;

    setIsSaving(true);
    const dataToSave: SaveQuestionRequest = {
      id: editingQuestionId,
      content: draft.content,
      imageUrl: draft.imageUrl,
      subjectId,
      level: draft.level,
      mark: draft.mark,
      options: draft.options.map(({ id, ...rest }) => ({ ...rest, id: id || null })),
    };

    try {
      await apiService.questions.save(dataToSave);
      message.success("Đã lưu câu hỏi.");
      onSave();
      if (!continueAfter) {
        onClose();
        return;
      }
      setPrevious({ content: draft.content, imageUrl: draft.imageUrl });
      startWith({ ...emptyDraft(), type: draft.type, level: draft.level, mark: draft.mark });
      scrollRef.current?.scrollTo({ top: 0 });
      setTimeout(() => contentRef.current?.focus(), 0);
    } catch (err) {
      if (err instanceof Error) setFormError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const requestClose = () => {
    if (JSON.stringify(draft) === JSON.stringify(savedDraft)) {
      onClose();
      return;
    }
    modal.confirm({
      title: "Đóng mà không lưu?",
      content: "Nội dung vừa soạn sẽ bị mất.",
      okText: "Đóng, không lưu",
      cancelText: "Soạn tiếp",
      okButtonProps: { danger: true },
      onOk: onClose,
    });
  };

  if (!isOpen) return null;

  const textAreaClasses =
    "embedded-textarea block w-full resize-y border-0 bg-transparent px-0 py-2 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0 sm:text-sm";
  const boxClasses =
    "rounded-xl border border-slate-300 bg-white px-3 focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-100";
  const iconButton =
    "grid h-9 w-9 place-items-center rounded-lg text-base text-slate-500 transition hover:bg-sky-50 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-30";

  const previewQuestion: Question = {
    id: 0,
    subjectId,
    subjectName,
    type: draft.type,
    content: draft.content.trim() || "Nội dung câu hỏi sẽ hiện ở đây.",
    imageUrl: draft.imageUrl,
    options: draft.options.map((option, index) => ({ ...option, id: index + 1, content: option.content || (option.imageUrl ? "" : `Đáp án ${String.fromCharCode(65 + index)}`) })),
  };

  const renderImage = (target: Target, imageUrl: string | null | undefined, alt: string) => {
    if (uploadTarget === target) {
      return <div className="flex items-center gap-3 rounded-xl border border-sky-100 bg-sky-50/60 p-4 text-sm text-sky-800"><Spin size="small" /> Đang tải ảnh lên...</div>;
    }
    if (!imageUrl) return null;
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <QuestionImage src={imageUrl} alt={alt} size="option" />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="light" size="sm" onClick={() => pickFile(target)}>Đổi ảnh</Button>
          <Button type="button" variant="light" size="sm" onClick={() => patchTarget(target, { imageUrl: null })}>Gỡ hình</Button>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden bg-slate-100">
        <div className="relative flex h-dvh w-full max-w-7xl flex-col overflow-hidden bg-white shadow-2xl xl:my-4 xl:h-[calc(100dvh-2rem)] xl:rounded-3xl xl:ring-1 xl:ring-slate-200">
          <div className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-4 sm:px-6">
            <h3 className="text-xl font-bold text-slate-800">
              {editingQuestionId ? "Cập nhật câu hỏi" : "Tạo câu hỏi mới"}
              <span className="ml-2 text-sm font-semibold text-slate-500">{subjectName}</span>
            </h3>
            <button onClick={requestClose} className="-m-2 rounded-lg p-2 text-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800" type="button" aria-label="Đóng">
              <CloseOutlined />
            </button>
          </div>

          {isLoading ? (
            <div className="p-6 text-center text-slate-600">
              <Skeleton active paragraph={{ rows: 8 }} />
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void save(false);
              }}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={IMAGE_ACCEPT}
                className="hidden"
                aria-label="Chọn ảnh cho câu hỏi"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void uploadTo(fileTarget.current, file);
                }}
              />
              <div ref={scrollRef} className="min-h-0 w-full flex-1 overflow-y-auto px-4 pb-5 sm:px-6">
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
                  <div className="min-w-0 space-y-6">
                    <div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 sm:p-5">
                      <p className="font-bold text-sky-950">Soạn câu hỏi theo cách thông thường</p>
                      <p className="mt-1 text-sm leading-6 text-sky-800">Bạn chỉ cần gõ nội dung bằng tiếng Việt. Khi cần phân số, căn, phương trình hóa học hoặc ký hiệu vật lý, chọn <strong>Thêm công thức</strong> và chọn mẫu trực quan.</p>
                      <ol className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                        {["Gõ phần chữ", "Đặt con trỏ vào chỗ cần chèn", "Chọn mẫu và điền số"].map((step, index) => <li key={step} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-sky-100"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">{index + 1}</span>{step}</li>)}
                      </ol>
                    </div>
                    <div className="sticky top-0 z-10 -mx-4 border-b border-slate-200 bg-white px-4 py-3 sm:mx-0 sm:px-0">
                      <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="toolbar" aria-label="Chèn ký hiệu vào ô đang soạn">
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => setMathTarget(lastTarget.current)}
                          className="mr-1 inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-sky-600 px-3 text-sm font-bold text-white! hover:bg-sky-700"
                        >
                          <FunctionOutlined /> Thêm công thức
                        </button>
                        {profile.symbols.map((symbol) => (
                          <button
                            key={symbol.label}
                            type="button"
                            // Giữ con trỏ trong ô đang soạn khi bấm ký hiệu.
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => insertSymbol(symbol)}
                            aria-label={`Chèn ${symbol.label}`}
                            className="h-9 min-w-9 shrink-0 rounded-lg border border-slate-200 px-2 text-sm font-semibold text-slate-700 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-700"
                          >
                            {symbol.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{formError}</p>}

                    {previous && !draft.content && !draft.imageUrl && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-sm text-sky-900">
                        <span>Câu tiếp theo dùng chung đoạn trích hoặc hình với câu vừa lưu?</span>
                        <Button type="button" variant="light" size="sm" onClick={() => patch(previous)}>Chép từ câu trước</Button>
                      </div>
                    )}

                    <div {...imageDropHandlers("content")}>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <label htmlFor="questionContent" className="block text-sm font-semibold text-slate-700">Nội dung câu hỏi</label>
                        <Counter length={draft.content.length} max={MAX_CONTENT} />
                      </div>
                      <div className={boxClasses}>
                        <textarea
                          id="questionContent"
                          ref={contentRef}
                          value={draft.content}
                          onChange={(e) => patch({ content: e.target.value })}
                          onFocus={() => { lastTarget.current = "content"; }}
                          placeholder={profile.contentPlaceholder}
                          className={`${textAreaClasses} min-h-28`}
                          rows={5}
                        />
                      </div>
                      <div className="mt-3">
                        {renderImage("content", draft.imageUrl, "Hình của câu hỏi") ?? (
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                            <div className="flex flex-wrap gap-2">
                              <Button type="button" variant="light" size="sm" disabled={uploading} onClick={() => pickFile("content")}><UploadOutlined /> Tải ảnh lên</Button>
                              <Button type="button" variant="light" size="sm" disabled={uploading} onClick={() => setFigureTarget("content")}><HighlightOutlined /> Vẽ hình</Button>
                            </div>
                            <p className="min-w-0 flex-1 basis-52 text-xs leading-5 text-slate-500">{profile.imageHint}. Có thể dán ảnh bằng Ctrl + V hoặc kéo ảnh thả vào đây.</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <div className="col-span-2 sm:col-span-1">
                        <label htmlFor="questionType" className="mb-2 block text-sm font-semibold text-slate-700">Loại câu hỏi</label>
                        <select id="questionType" value={draft.type} onChange={(e) => changeType(e.target.value as QuestionType)} className="block h-11 w-full px-3 text-sm">
                          <option value="SINGLE_CHOICE">Một đáp án</option>
                          <option value="MULTIPLE_CHOICE">Nhiều đáp án</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="questionLevel" className="mb-2 block text-sm font-semibold text-slate-700">Độ khó</label>
                        <select id="questionLevel" value={draft.level} onChange={(e) => patch({ level: e.target.value })} className="block h-11 w-full px-3 text-sm">
                          <option value="easy">Dễ</option>
                          <option value="medium">Trung bình</option>
                          <option value="hard">Khó</option>
                        </select>
                      </div>
                      <Input id="questionMark" label="Điểm số" type="number" value={draft.mark} onChange={(e) => patch({ mark: Number(e.target.value) })} min={1} step={1} />
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Các đáp án</p>
                          <p className="text-xs text-slate-500">
                            {draft.type === "SINGLE_CHOICE" ? "Chọn một đáp án đúng bằng nút tròn." : "Có thể đánh dấu nhiều đáp án đúng."} Mỗi đáp án có thể là chữ, công thức hoặc hình.
                          </p>
                        </div>
                      </div>
                      {draft.options.map((opt, index) => {
                        const letter = String.fromCharCode(65 + index);
                        return (
                          <div
                            key={index}
                            {...imageDropHandlers(index)}
                            className={`rounded-2xl border p-3 transition ${opt.isCorrect ? "border-emerald-400 bg-emerald-50/50 ring-1 ring-emerald-100" : "border-slate-200 bg-white hover:border-slate-300"}`}
                          >
                            <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
                              <label className="flex min-w-0 cursor-pointer items-center gap-3">
                                <input
                                  type={draft.type === "SINGLE_CHOICE" ? "radio" : "checkbox"}
                                  name="correctOption"
                                  checked={opt.isCorrect}
                                  onChange={() => toggleCorrect(index)}
                                  className="h-5 w-5 shrink-0 cursor-pointer border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${opt.isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{letter}</span>
                                <span className={`truncate text-sm font-semibold ${opt.isCorrect ? "text-emerald-800" : "text-slate-700"}`}>
                                  {opt.isCorrect ? "Đáp án đúng" : `Đáp án ${letter}`}
                                </span>
                              </label>
                              <div className="flex shrink-0 items-center">
                                <Counter length={opt.content.length} max={MAX_OPTION} />
                                <Tooltip title="Thêm công thức">
                                  <button type="button" className={iconButton} onClick={() => setMathTarget(index)} aria-label={`Thêm công thức vào đáp án ${letter}`}><FunctionOutlined /></button>
                                </Tooltip>
                                <Dropdown
                                  trigger={["click"]}
                                  disabled={uploading}
                                  menu={{ items: [
                                    { key: "upload", icon: <UploadOutlined />, label: "Tải ảnh lên", onClick: () => pickFile(index) },
                                    { key: "draw", icon: <HighlightOutlined />, label: "Vẽ hình", onClick: () => setFigureTarget(index) },
                                  ] }}
                                >
                                  <button type="button" className={iconButton} aria-label={`Thêm hình vào đáp án ${letter}`}><PictureOutlined /></button>
                                </Dropdown>
                                <button
                                  type="button"
                                  onClick={() => removeOption(index)}
                                  disabled={draft.options.length <= 2}
                                  className={`${iconButton} hover:bg-red-50! hover:text-red-600!`}
                                  title={draft.options.length <= 2 ? "Cần ít nhất 2 đáp án" : "Xóa đáp án"}
                                  aria-label={`Xóa đáp án ${index + 1}`}
                                >
                                  <DeleteOutlined />
                                </button>
                              </div>
                            </div>
                            <div className={boxClasses}>
                              <textarea
                                ref={(el) => { optionRefs.current[index] = el; }}
                                value={opt.content}
                                onChange={(e) => patchTarget(index, { content: e.target.value })}
                                onFocus={() => { lastTarget.current = index; }}
                                aria-label={`Nội dung đáp án ${index + 1}`}
                                placeholder={opt.imageUrl ? "Chú thích cho hình (có thể để trống)" : `Nội dung đáp án ${letter}...`}
                                className={`${textAreaClasses} min-h-11`}
                                rows={1}
                              />
                            </div>
                            {(opt.imageUrl || uploadTarget === index) && <div className="mt-2">{renderImage(index, opt.imageUrl, `Hình của đáp án ${letter}`)}</div>}
                          </div>
                        );
                      })}
                      <Button
                        type="button"
                        variant="light"
                        size="sm"
                        disabled={draft.options.length >= MAX_OPTIONS}
                        onClick={() => patch({ options: [...draft.options, { content: "", isCorrect: false, imageUrl: null }] })}
                      >
                        <PlusOutlined /> Thêm đáp án
                      </Button>
                    </div>
                  </div>

                  <aside className="min-w-0 pt-4 lg:sticky lg:top-0 lg:self-start" aria-label="Xem trước">
                    <p className="mb-2 text-sm font-semibold text-slate-700">Học sinh sẽ thấy</p>
                    <div className="lg:max-h-[calc(100dvh-15rem)] lg:overflow-y-auto">
                      <QuestionDisplay question={previewQuestion} userAnswers={{}} onAnswerSelect={() => undefined} />
                    </div>
                  </aside>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t bg-slate-50 px-4 py-3 sm:px-6">
                <Button type="button" variant="light" onClick={requestClose} disabled={isSaving}>Hủy</Button>
                {!editingQuestionId && (
                  <Button type="button" variant="light" onClick={() => void save(true)} disabled={isSaving || uploading}>Lưu và soạn tiếp</Button>
                )}
                <Button type="submit" variant="primary" disabled={isSaving || uploading}>
                  {isSaving ? "Đang lưu..." : "Lưu câu hỏi"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      <MathEditorModal
        isOpen={mathTarget !== null}
        onClose={() => setMathTarget(null)}
        onInsert={insertFormula}
        insertLabel={typeof mathTarget === "number" ? `Chèn vào đáp án ${String.fromCharCode(65 + mathTarget)}` : "Chèn vào câu hỏi"}
        defaultTab={profile.formula}
      />
      <FigureBuilderModal
        isOpen={figureTarget !== null}
        onClose={() => setFigureTarget(null)}
        onInsert={(file) => (figureTarget === null ? Promise.resolve(false) : uploadTo(figureTarget, file))}
      />
    </>
  );
};

export default QuestionModal;
