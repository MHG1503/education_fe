import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type { Subject, Question, PagedResponse, QuestionType } from "../../types";

import QuestionList from "../../components/teacher/subject-exams/QuestionList";
import QuestionModal from "../../components/teacher/subject-exams/QuestionModal";
import ImportQuestionsModal from "../../components/teacher/subject-exams/ImportQuestionsModal";
import Button from "../../components/Button";

const SubjectExamsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const subjectId = Number(id);

  const [subject, setSubject] = useState<Subject | null>(null);
  const [questionsPage, setQuestionsPage] =
    useState<PagedResponse<Question> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal states
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(
    null
  );
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState<QuestionType | "all">("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const requestSequence = useRef(0);

  const fetchData = useCallback(async () => {
    if (isNaN(subjectId)) {
      setError("ID môn học không hợp lệ.");
      setIsLoading(false);
      return;
    }
    const requestId = ++requestSequence.current;
    try {
      setIsLoading(true);
      const [subjectData, questionsData] = await Promise.all([
        apiService.subjects.getDetail(subjectId),
        apiService.questions.getList({
          subjectId,
          pageNum: currentPage - 1,
          pageSize: 10,
          keyword: debouncedKeyword,
          type: typeFilter === "all" ? undefined : typeFilter,
          level: levelFilter === "all" ? undefined : levelFilter,
        }),
      ]);
      if (requestId === requestSequence.current) {
        setSubject(subjectData);
        setQuestionsPage(questionsData);
        setError(null);
      }
    } catch (err) {
      if (requestId === requestSequence.current && err instanceof Error) setError(err.message);
    } finally {
      if (requestId === requestSequence.current) setIsLoading(false);
    }
  }, [subjectId, debouncedKeyword, currentPage, typeFilter, levelFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedKeyword(searchKeyword.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [searchKeyword]);
  useEffect(() => { setCurrentPage(1); }, [levelFilter, debouncedKeyword, typeFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Question handlers
  const handleSaveQuestion = () => {
    setSearchKeyword(""); // Clear search to ensure new question is visible
    fetchData();
  };
  const handleDeleteQuestion = async (questionId: number) => {
    if (window.confirm("Bạn có chắc muốn xóa câu hỏi này?")) {
      await apiService.questions.delete(questionId);
      fetchData();
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (questionsPage?.totalPages ?? 1)) {
      setCurrentPage(newPage);
    }
  };

  const renderPagination = () => {
    if (!questionsPage || questionsPage.totalPages <= 1) return null;

    return (
      <div className="mt-4 grid grid-cols-2 items-center gap-3 sm:grid-cols-3">
        <Button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          variant="light"
          size="sm"
        >
          Trang trước
        </Button>
        <span className="col-span-2 row-start-1 text-center text-sm text-slate-600 sm:col-span-1 sm:col-start-2">
          Trang {currentPage} / {questionsPage.totalPages}
        </span>
        <Button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === questionsPage.totalPages}
          variant="light"
          size="sm"
        >
          Trang sau
        </Button>
      </div>
    );
  };

  if (isLoading && !questionsPage) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p className="text-red-500">Lỗi: {error}</p>;

  const questions = questionsPage?.content || [];

  return (
    <div className="space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/teacher/exams" className="hover:underline">
          Kho câu hỏi
        </Link>{" "}
        &gt; <span>{subject?.subjectName}</span>
      </nav>
      <h2 className="text-3xl font-bold text-slate-800">
        Kho câu hỏi môn {subject?.subjectName}
      </h2>

      <div>
        <Card>
          <QuestionList
            questions={questions}
            totalQuestions={questionsPage?.totalElements || 0}
            startIndex={(currentPage - 1) * 10}
            searchKeyword={searchKeyword}
            onSearchChange={setSearchKeyword}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            levelFilter={levelFilter}
            onLevelFilterChange={setLevelFilter}
            loading={isLoading}
            onOpenImportModal={() => setIsImportModalOpen(true)}
            onOpenCreateModal={() => {
              setEditingQuestionId(null);
              setIsQuestionModalOpen(true);
            }}
            onEditQuestion={(id) => {
              setEditingQuestionId(id);
              setIsQuestionModalOpen(true);
            }}
            onDeleteQuestion={handleDeleteQuestion}
          />
          {renderPagination()}
        </Card>
      </div>

      {/* Modals */}
      <QuestionModal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        onSave={handleSaveQuestion}
        editingQuestionId={editingQuestionId}
        subjectId={subjectId}
      />
      <ImportQuestionsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={fetchData}
        subjectName={subject?.subjectName || ""}
      />
    </div>
  );
};

export default SubjectExamsPage;
