import React, { useState, useEffect, useCallback, useMemo } from "react";
import Card from "../../components/Card";
import apiService from "../../services/api";
import type { Subject, Exam, SaveExamRequest } from "../../types";
import ExamModal from "../../components/teacher/subject-exams/ExamModal";
import ExamList from "../../components/teacher/subject-exams/ExamList";
import Button from "../../components/Button";
import StatCard from "../../components/StatCard";
import { Input, Pagination, Select } from "antd";
import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined, FileAddOutlined, SearchOutlined } from "@ant-design/icons";
import { exportExamPdf, exportExamWord, getExamStatus } from "../../services/examExport";

const PAGE_SIZE = 8;

const CreateExamPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    null
  );
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [examKeyword, setExamKeyword] = useState("");
  const [filterSubjectId, setFilterSubjectId] = useState<number | "all">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "DRAFT" | "SCHEDULED" | "OPEN" | "CLOSED">("all");
  const [page, setPage] = useState(1);
  const selectedSubject = subjects.find((subject) => subject.id === selectedSubjectId) ?? null;

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [subjectsResponse, examsResponse] = await Promise.all([
        apiService.subjects.getList(0, 100),
        apiService.exams.getList(1, 100),
      ]);

      setSubjects(subjectsResponse.content);
      setExams(examsResponse.content);
      setError(null);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Đã xảy ra lỗi không mong muốn.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenCreateModal = (subjectId: number) => {
    setSelectedSubjectId(subjectId);
    setEditingExam(null);
    setIsExamModalOpen(true);
  };

  const handleEditExam = async (exam: Exam) => {
    try {
      const detailedExam = await apiService.exams.getDetail(exam.id);
      setSelectedSubjectId(detailedExam.subject.id);
      setEditingExam(detailedExam);
      setIsExamModalOpen(true);
    } catch (err) {
      if (err instanceof Error)
        alert(`Lỗi khi tải chi tiết bài thi: ${err.message}`);
    }
  };

  const handleDeleteExam = async (examId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa bài thi này?")) {
      try {
        await apiService.exams.delete(examId);
        fetchData(); // Refresh exam list
      } catch (err) {
        if (err instanceof Error) alert(`Lỗi khi xóa: ${err.message}`);
      }
    }
  };

  const handleSaveExam = async (data: SaveExamRequest) => {
    try {
      await apiService.exams.save(data);
      alert(
        editingExam ? "Cập nhật bài thi thành công!" : "Tạo bài thi thành công!"
      );
      setIsExamModalOpen(false);
      fetchData(); // Refresh exam list
    } catch (err) {
      if (err instanceof Error) {
        alert(`Lỗi khi lưu bài thi: ${err.message}`);
      }
      throw err;
    }
  };

  const handleCreateSelectedSubject = () => {
    if (selectedSubjectId === null) return;
    handleOpenCreateModal(selectedSubjectId);
  };

  const loadDetailedExam = (exam: Exam) => apiService.exams.getDetail(exam.id);

  const handleExportExam = async (exam: Exam, format: "pdf" | "word") => {
    try {
      const detailed = await loadDetailedExam(exam);
      if (format === "pdf") exportExamPdf(detailed);
      else exportExamWord(detailed);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Không thể xuất đề thi.");
    }
  };

  const handleTogglePublished = async (exam: Exam) => {
    try {
      const detailed = await loadDetailedExam(exam);
      await apiService.exams.save({
        id: detailed.id, title: detailed.title, description: detailed.description,
        durationMinutes: detailed.durationMinutes, subjectId: detailed.subject.id,
        questionIds: detailed.questions.map((question) => question.id), time: detailed.time,
        totalMarks: detailed.totalMarks, isPublished: !detailed.isPublished, gradeId: detailed.grade?.id,
        classId: detailed.classId ?? undefined,
      });
      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Không thể cập nhật trạng thái đề.");
    }
  };

  const examCounts = exams.reduce((counts, exam) => {
    const status = getExamStatus(exam);
    counts[status] += 1;
    return counts;
  }, { DRAFT: 0, SCHEDULED: 0, OPEN: 0, CLOSED: 0 });
  const filteredExams = useMemo(() => {
    const keyword = examKeyword.trim().toLocaleLowerCase("vi");
    return exams.filter((exam) => {
      const matchesKeyword = !keyword || `${exam.title} ${exam.description ?? ""} ${exam.subject?.subjectName ?? ""}`.toLocaleLowerCase("vi").includes(keyword);
      const matchesSubject = filterSubjectId === "all" || exam.subject?.id === filterSubjectId;
      const matchesStatus = filterStatus === "all" || getExamStatus(exam) === filterStatus;
      return matchesKeyword && matchesSubject && matchesStatus;
    });
  }, [examKeyword, exams, filterStatus, filterSubjectId]);
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredExams.length / PAGE_SIZE)));
  const visibleExams = filteredExams.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <>
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-600 p-5 text-white shadow-lg sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-100">Vận hành kỳ thi</p>
              <h2 className="mt-2 text-3xl font-black">Kỳ thi & lịch thi</h2>
              <p className="mt-2 text-blue-100">Tạo đề từ kho câu hỏi, đặt lịch, công bố và theo dõi trạng thái tại một nơi.</p>
            </div>
            <div className="w-full rounded-2xl bg-white/10 p-4 backdrop-blur lg:max-w-md">
              <label className="mb-2 block text-sm font-bold">Tạo kỳ thi mới cho môn</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select
                  size="large"
                  value={selectedSubjectId}
                  onChange={(subjectId) => setSelectedSubjectId(subjectId)}
                  listHeight={240}
                  placeholder={isLoading ? "Đang tải môn học..." : "Chọn môn học"}
                  disabled={isLoading || subjects.length === 0}
                  className="exam-subject-select min-w-0 flex-1"
                  options={subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))}
                />
                <Button type="button" variant="light" onClick={handleCreateSelectedSubject} disabled={selectedSubjectId === null}>
                  <FileAddOutlined /> Tạo đề
                </Button>
              </div>
              <div aria-live="polite" className="mt-2 min-h-5 text-sm">
                {selectedSubject ? (
                  <span className="inline-flex items-center gap-2 font-semibold text-white"><CheckCircleOutlined className="text-emerald-300" />Đã chọn: {selectedSubject.subjectName}</span>
                ) : (
                  <span className="text-blue-100">Chọn môn trước, sau đó nhấn “Tạo đề”.</span>
                )}
              </div>
              {!isLoading && subjects.length === 0 && <p className="mt-2 text-sm text-amber-100">Hãy tạo môn và câu hỏi trong Kho câu hỏi trước.</p>}
            </div>
          </div>
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">Không thể tải dữ liệu: {error}</div>}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Bản nháp", value: examCounts.DRAFT, hint: "đề chưa công bố", icon: <FileAddOutlined />, accent: "from-slate-500 to-slate-300", tone: "bg-slate-100 text-slate-600" },
            { label: "Đã lên lịch", value: examCounts.SCHEDULED, hint: "đề đang chờ mở", icon: <CalendarOutlined />, accent: "from-amber-500 to-yellow-300", tone: "bg-amber-50 text-amber-600" },
            { label: "Đang mở", value: examCounts.OPEN, hint: "học sinh có thể làm", icon: <ClockCircleOutlined />, accent: "from-emerald-500 to-teal-300", tone: "bg-emerald-50 text-emerald-600" },
            { label: "Đã kết thúc", value: examCounts.CLOSED, hint: "đề đã đóng", icon: <CheckCircleOutlined />, accent: "from-indigo-500 to-violet-400", tone: "bg-indigo-50 text-indigo-600" },
          ].map((item) => <StatCard key={item.label} {...item} loading={isLoading} />)}
        </div>

        <div className="grid gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm md:grid-cols-3">
          <div><strong className="text-blue-900">1. Chuẩn bị nội dung</strong><p className="mt-1 text-slate-600">Tạo câu hỏi trong Kho câu hỏi theo từng môn.</p></div>
          <div><strong className="text-blue-900">2. Tạo và đặt lịch</strong><p className="mt-1 text-slate-600">Chọn câu hỏi, thời lượng, khối lớp và giờ bắt đầu.</p></div>
          <div><strong className="text-blue-900">3. Công bố</strong><p className="mt-1 text-slate-600">Kiểm tra đề rồi công bố cho học sinh.</p></div>
        </div>

        <Card>
          <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
            <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_220px_190px]">
              <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm tên đề hoặc môn học..." value={examKeyword} onChange={(event) => { setExamKeyword(event.target.value); setPage(1); }} />
              <Select size="large" value={filterSubjectId} onChange={(value) => { setFilterSubjectId(value); setPage(1); }} options={[{ value: "all", label: "Tất cả môn học" }, ...subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))]} />
              <Select size="large" value={filterStatus} onChange={(value) => { setFilterStatus(value); setPage(1); }} options={[{ value: "all", label: "Tất cả trạng thái" }, { value: "DRAFT", label: "Bản nháp" }, { value: "SCHEDULED", label: "Đã lên lịch" }, { value: "OPEN", label: "Đang mở" }, { value: "CLOSED", label: "Đã kết thúc" }]} />
            </div>
            <p className="mt-2 text-xs text-slate-500">Hiển thị {filteredExams.length}/{exams.length} kỳ thi</p>
          </div>
          <ExamList
            exams={visibleExams}
            onEditExam={handleEditExam}
            onDeleteExam={handleDeleteExam}
            onExportExam={handleExportExam}
            onTogglePublished={handleTogglePublished}
          />
          {filteredExams.length > PAGE_SIZE && <div className="mt-5 flex justify-center border-t border-slate-100 pt-5"><Pagination current={safePage} pageSize={PAGE_SIZE} total={filteredExams.length} showSizeChanger={false} onChange={setPage} /></div>}
        </Card>
      </div>

      {isExamModalOpen && selectedSubjectId !== null && (
        <ExamModal
          isOpen={isExamModalOpen}
          onClose={() => setIsExamModalOpen(false)}
          onSave={handleSaveExam}
          editingExam={editingExam}
          subjectId={selectedSubjectId}
        />
      )}
    </>
  );
};

export default CreateExamPage;
