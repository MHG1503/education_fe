import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type {
  Subject,
  Exam,
  Question,
  SaveExamRequest,
  AssignQuestionsRequest,
  SaveQuestionRequest,
} from "../../types";

import ExamList from "../../components/teacher/subject-exams/ExamList";
import QuestionList from "../../components/teacher/subject-exams/QuestionList";
import ExamModal from "../../components/teacher/subject-exams/ExamModal";
import ExamDetailsModal from "../../components/teacher/subject-exams/ExamDetailsModal";
import QuestionModal from "../../components/teacher/subject-exams/QuestionModal";
import AssignQuestionModal from "../../components/teacher/subject-exams/AssignQuestionModal";
import ImportQuestionsModal from "../../components/teacher/subject-exams/ImportQuestionsModal";

const SubjectExamsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const subjectId = Number(id);

  const [subject, setSubject] = useState<Subject | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [viewingExamId, setViewingExamId] = useState<number | null>(null);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(
    null
  );
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<number>>(
    new Set()
  );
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
        apiService.exams.getList(1, 100), // Assuming exams are not subject-specific in list endpoint
        apiService.questions.getList({
          subjectId,
          pageSize: 500,
          keyword: searchKeyword,
        }),
      ]);
      setSubject(subjectData);
      setExams(
        (examsData?.content || []).filter((e) => e.subject?.id === subjectId)
      );
      setQuestions(questionsData?.content || []);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [subjectId, searchKeyword]);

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

  // Question handlers
  const handleSaveQuestion = () => {
    fetchData();
  };
  const handleDeleteQuestion = async (questionId: number) => {
    if (window.confirm("Bạn có chắc muốn xóa câu hỏi này?")) {
      await apiService.questions.delete(questionId);
      fetchData();
    }
  };
  const handleToggleQuestionSelection = (questionId: number) => {
    setSelectedQuestionIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) newSet.delete(questionId);
      else newSet.add(questionId);
      return newSet;
    });
  };
  const handleAssignSelected = async (examId: number) => {
    const data: AssignQuestionsRequest = {
      examId,
      questionIds: Array.from(selectedQuestionIds),
    };
    try {
      await apiService.exams.assignQuestions(data);
      alert(`Đã gán ${selectedQuestionIds.size} câu hỏi vào bài thi!`);
      setSelectedQuestionIds(new Set());
      setIsAssignModalOpen(false);
    } catch (err) {
      if (err instanceof Error) alert(`Lỗi: ${err.message}`);
    }
  };

  if (isLoading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p className="text-red-500">Lỗi: {error}</p>;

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
              onViewDetails={(exam) => {
                setViewingExamId(exam.id);
                setIsDetailsModalOpen(true);
              }}
              onDeleteExam={handleDeleteExam}
            />
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <QuestionList
              questions={questions}
              searchKeyword={searchKeyword}
              onSearchChange={setSearchKeyword}
              onOpenImportModal={() => setIsImportModalOpen(true)}
              onOpenCreateModal={() => {
                setEditingQuestionId(null);
                setIsQuestionModalOpen(true);
              }}
              selectedQuestionIds={selectedQuestionIds}
              onToggleQuestionSelection={handleToggleQuestionSelection}
              onEditQuestion={(id) => {
                setEditingQuestionId(id);
                setIsQuestionModalOpen(true);
              }}
              onDeleteQuestion={handleDeleteQuestion}
              onAssignSelected={() => setIsAssignModalOpen(true)}
            />
          </Card>
        </div>
      </div>

      {/* Modals */}
      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        onSave={handleSaveExam}
        editingExam={editingExam}
      />
      {viewingExamId && (
        <ExamDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          onUpdate={fetchData}
          examId={viewingExamId}
        />
      )}
      <QuestionModal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        onSave={handleSaveQuestion}
        editingQuestionId={editingQuestionId}
        subjectId={subjectId}
      />
      <AssignQuestionModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onAssign={handleAssignSelected}
        exams={exams}
        selectedQuestionCount={selectedQuestionIds.size}
      />
      <ImportQuestionsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportSuccess={fetchData}
        subjectId={subjectId}
      />
    </div>
  );
};

export default SubjectExamsPage;
