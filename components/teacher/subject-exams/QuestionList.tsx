import React, { useState } from "react";
import {
  CheckCircleFilled,
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  FileExcelOutlined,
  PlusOutlined,
  SearchOutlined,
  PictureOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Input, Select, Skeleton, Tag, Tooltip } from "antd";
import Button from "../../Button";
import type { Question, QuestionType } from "../../../types";
import MathContent from "../../MathContent";
import QuestionImage from "../../QuestionImage";

interface QuestionListProps {
  questions: Question[];
  totalQuestions: number;
  startIndex?: number;
  searchKeyword: string;
  onSearchChange: (keyword: string) => void;
  typeFilter: QuestionType | "all";
  onTypeFilterChange: (value: QuestionType | "all") => void;
  levelFilter: string;
  onLevelFilterChange: (value: string) => void;
  loading?: boolean;
  onOpenImportModal: () => void;
  onOpenCreateModal: () => void;
  onEditQuestion: (questionId: number) => void;
  onDeleteQuestion: (questionId: number) => void;
}

const levelLabel = (level?: string) => {
  const normalized = level?.trim().toLocaleLowerCase("vi");
  if (["easy", "dễ", "de"].includes(normalized || "")) return { text: "Dễ", color: "green" };
  if (["hard", "khó", "kho"].includes(normalized || "")) return { text: "Khó", color: "red" };
  return { text: "Trung bình", color: "gold" };
};

const QuestionList: React.FC<QuestionListProps> = ({
  questions,
  totalQuestions,
  startIndex = 0,
  searchKeyword,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  levelFilter,
  onLevelFilterChange,
  loading = false,
  onOpenImportModal,
  onOpenCreateModal,
  onEditQuestion,
  onDeleteQuestion,
}) => {
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(null);

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 to-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-600">Nội dung môn học</p>
            <h3 className="mt-1 text-2xl font-black text-slate-900">Ngân hàng câu hỏi</h3>
            <p className="mt-1 text-sm text-slate-600">Có <strong>{totalQuestions}</strong> câu hỏi. Mở từng câu để xem đáp án và thông tin chi tiết.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="light" onClick={onOpenImportModal} className="w-full sm:w-auto"><FileExcelOutlined /> Nhập câu hỏi</Button>
            <Button variant="primary" onClick={onOpenCreateModal} className="w-full sm:w-auto"><PlusOutlined /> Thêm câu hỏi</Button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(260px,1fr)_210px_190px]">
          <Input allowClear size="large" prefix={<SearchOutlined className="text-slate-400!" />} placeholder="Tìm theo nội dung câu hỏi..." value={searchKeyword} onChange={(event) => onSearchChange(event.target.value)} />
          <Select size="large" aria-label="Lọc theo loại câu hỏi" value={typeFilter} onChange={onTypeFilterChange} options={[{ value: "all", label: "Tất cả loại câu hỏi" }, { value: "SINGLE_CHOICE", label: "Một đáp án" }, { value: "MULTIPLE_CHOICE", label: "Nhiều đáp án" }]} />
          <Select size="large" aria-label="Lọc theo độ khó" value={levelFilter} onChange={onLevelFilterChange} options={[{ value: "all", label: "Tất cả độ khó" }, { value: "easy", label: "Dễ" }, { value: "medium", label: "Trung bình" }, { value: "hard", label: "Khó" }]} />
        </div>
      </header>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><Skeleton active paragraph={{ rows: 5 }} /></div>
      ) : questions.length > 0 ? (
        <div className="space-y-3">
          {questions.map((question, index) => {
            const isExpanded = expandedQuestionId === question.id;
            const difficulty = levelLabel(question.level);
            const correctCount = question.options.filter((option) => option.isCorrect).length;
            const questionNumber = startIndex + index + 1;
            return (
              <article key={question.id} className={`overflow-hidden rounded-2xl border bg-white transition-all ${isExpanded ? "border-sky-300 shadow-md shadow-sky-100" : "border-slate-200 shadow-sm hover:border-sky-200 hover:shadow-md"}`}>
                <div className="flex flex-wrap items-start gap-3 p-4 sm:flex-nowrap sm:gap-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => setExpandedQuestionId(isExpanded ? null : question.id)}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-600 font-black text-white! shadow-sm"
                    aria-label={`${isExpanded ? "Thu gọn" : "Mở"} câu ${questionNumber}`}
                  >
                    {questionNumber}
                  </button>
                  <button type="button" className="min-w-0 flex-1 basis-3/5 text-left" onClick={() => setExpandedQuestionId(isExpanded ? null : question.id)}>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Câu {questionNumber}</span>
                      <Tag color={difficulty.color}>{difficulty.text}</Tag>
                      <Tag color="blue">{question.type === "MULTIPLE_CHOICE" ? "Nhiều đáp án" : "Một đáp án"}</Tag>
                      <Tag>{question.mark ?? 1} điểm</Tag>
                    </div>
                    <MathContent content={question.content} className="text-base font-semibold leading-7 text-slate-800" />
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>{question.options.length} phương án</span>
                      <span>{correctCount} đáp án đúng</span>
                      {(question.imageUrl || question.options.some((option) => option.imageUrl)) && <span className="inline-flex items-center gap-1"><PictureOutlined /> Có hình</span>}
                      {question.createdBy && <span className="inline-flex items-center gap-1"><UserOutlined /> {question.createdBy}</span>}
                    </div>
                  </button>
                  <div className="ml-auto flex shrink-0 items-center gap-1">
                    <Tooltip title="Sửa câu hỏi"><button type="button" onClick={() => onEditQuestion(question.id)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-sky-50 hover:text-sky-700" aria-label={`Sửa câu ${questionNumber}`}><EditOutlined /></button></Tooltip>
                    <Tooltip title="Xóa câu hỏi"><button type="button" onClick={() => onDeleteQuestion(question.id)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label={`Xóa câu ${questionNumber}`}><DeleteOutlined /></button></Tooltip>
                    <button type="button" onClick={() => setExpandedQuestionId(isExpanded ? null : question.id)} className="grid h-9 w-9 place-items-center rounded-lg bg-slate-50 text-slate-500" aria-label={`${isExpanded ? "Thu gọn" : "Mở"} chi tiết câu ${questionNumber}`}><DownOutlined className={`transition-transform ${isExpanded ? "rotate-180" : ""}`} /></button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5 sm:pl-20">
                    <QuestionImage src={question.imageUrl} alt={`Hình của câu ${questionNumber}`} className="mb-4 rounded-xl border border-slate-200 bg-white p-3" />
                    <div className="grid gap-2">
                      {question.options.map((option, optionIndex) => (
                        <div key={option.id ?? optionIndex} className={`flex items-start gap-3 rounded-xl border p-3 sm:p-4 ${option.isCorrect ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}>
                          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-black ${option.isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>{String.fromCharCode(65 + optionIndex)}</span>
                          <div className="min-w-0 flex-1 space-y-2 pt-1">
                            {option.content && <MathContent content={option.content} className="text-slate-700" />}
                            <QuestionImage src={option.imageUrl} alt={`Hình của phương án ${String.fromCharCode(65 + optionIndex)}`} size="option" />
                          </div>
                          {option.isCorrect && <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700"><CheckCircleFilled /> Đáp án đúng</span>}
                        </div>
                      ))}
                    </div>
                    {question.options.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-sm text-slate-500">Câu hỏi chưa có phương án trả lời.</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-14 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sky-100 text-2xl text-sky-700"><SearchOutlined /></div>
          <h3 className="mt-4 text-lg font-bold text-slate-800">Chưa tìm thấy câu hỏi</h3>
          <p className="mt-1 text-sm text-slate-500">Thử từ khóa khác hoặc thêm câu hỏi mới cho môn học này.</p>
          <Button variant="primary" onClick={onOpenCreateModal} className="mt-4"><PlusOutlined /> Thêm câu hỏi</Button>
        </div>
      )}
    </div>
  );
};

export default QuestionList;
