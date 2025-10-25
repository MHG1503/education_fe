import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type {
  Subject,
  Exam,
  Question,
  SaveExamRequest,
  PagedResponse,
} from "../../types";

import ExamList from "../../components/teacher/subject-exams/ExamList";
import QuestionList from "../../components/teacher/subject-exams/QuestionList";
import ExamModal from "../../components/teacher/subject-exams/ExamModal";
import QuestionModal from "../../components/teacher/subject-exams/QuestionModal";
import ImportQuestionsModal from "../../components/teacher/subject-exams/ImportQuestionsModal";
import Button from "../../components/Button";

const SubjectExamsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const subjectId = Number(id);

  const [subject, setSubject] = useState<Subject | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [questionsPage, setQuestionsPage] =
    useState<PagedResponse<Question> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal states
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(
    null
  );
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [searchKeyword, setSearchKeyword] = useState("");

  const fetchData = useCallback(async () => {
    if (isNaN(subjectId)) {
      setError("ID môn học không hợp lệ.");
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const [subjectData, examsData, questionsData] = await Promise.all([
        apiService.subjects.getDetail(subjectId),
        apiService.exams.getListBySubject(subjectId, 1, 100),
        apiService.questions.getList({
          subjectId,
          pageNum: currentPage - 1,
          pageSize: 10,
          keyword: searchKeyword,
        }),
      ]);
      setSubject(subjectData);
      setExams(examsData?.content || []);
      setQuestionsPage(questionsData);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [subjectId, searchKeyword, currentPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Exam handlers
  const handleSaveExam = async (data: SaveExamRequest) => {
    try {
      await apiService.exams.save(data);
      alert("Lưu bài thi thành công!");
      setIsExamModalOpen(false);
      fetchData();
    } catch (err) {
      if (err instanceof Error) alert(`Lỗi: ${err.message}`);
      throw err;
    }
  };
  const handleDeleteExam = async (examId: number) => {
    if (window.confirm("Bạn có chắc muốn xóa bài thi này?")) {
      await apiService.exams.delete(examId);
      fetchData();
    }
  };

  const handleEditExam = async (exam: Exam) => {
    try {
      // Fetch full details to ensure we have the latest question list
      const detailedExam = await apiService.exams.getDetail(exam.id);
      setEditingExam(detailedExam);
      setIsExamModalOpen(true);
    } catch (err) {
      if (err instanceof Error)
        alert(`Lỗi khi tải chi tiết bài thi: ${err.message}`);
    }
  };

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
      <div className="mt-4 flex justify-between items-center">
        <Button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          variant="light"
          size="sm"
        >
          Trang trước
        </Button>
        <span className="text-sm text-slate-600">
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

  if (isLoading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p className="text-red-500">Lỗi: {error}</p>;

  const questions = questionsPage?.content || [];

  return (
    <div className="space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/teacher/exams" className="hover:underline">
          Ngân hàng đề
        </Link>{" "}
        &gt; <span>{subject?.subjectName}</span>
      </nav>
      <h2 className="text-3xl font-bold text-slate-800">
        Quản lý môn: {subject?.subjectName}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <ExamList
              exams={exams}
              onCreateExam={() => {
                setEditingExam(null);
                setIsExamModalOpen(true);
              }}
              onEditExam={handleEditExam}
              onDeleteExam={handleDeleteExam}
            />
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <QuestionList
              questions={questions}
              totalQuestions={questionsPage?.totalElements || 0}
              searchKeyword={searchKeyword}
              onSearchChange={setSearchKeyword}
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
      </div>

      {/* Modals */}
      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        onSave={handleSaveExam}
        editingExam={editingExam}
        subjectId={subjectId}
        availableQuestions={questions}
      />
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
