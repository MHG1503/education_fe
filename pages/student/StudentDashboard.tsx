import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightOutlined,
  BookOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  CopyOutlined,
  FireFilled,
  ReadOutlined,
  RocketOutlined,
  SearchOutlined,
  TeamOutlined,
  TrophyFilled,
} from "@ant-design/icons";
import { App, Empty, Input, Pagination, Progress, Select, Skeleton } from "antd";
import Button from "../../components/Button";
import apiService from "../../services/api";
import { loadStudentExams } from "../../services/studentExams";
import { getExamStatus } from "../../services/examExport";
import { formatScore, isGraded } from "../../services/examResult";
import type { Exam, ExamResult, Student, Subject } from "../../types";

const PAGE_SIZE = 6;

interface DisplayExam extends Exam {
  status: "completed" | "available" | "upcoming" | "closed";
  score?: number | null;
}

const subjectStyles = [
  "from-blue-500 to-cyan-400",
  "from-violet-500 to-fuchsia-400",
  "from-emerald-500 to-teal-400",
  "from-amber-500 to-orange-400",
  "from-rose-500 to-pink-400",
  "from-indigo-500 to-blue-500",
];

const StudentDashboard: React.FC = () => {
  const [student, setStudent] = useState<Student | null>(null);
  const [exams, setExams] = useState<DisplayExam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | undefined>();
  const [keyword, setKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { message } = App.useApp();

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [data, studentProfile] = await Promise.all([loadStudentExams(), apiService.students.getMe()]);
      setResults(data.results);
      setSubjects(data.subjects);
      setStudent(studentProfile);
      const order = { available: 0, upcoming: 1, completed: 2, closed: 3 };
      setExams(data.exams.map((exam): DisplayExam => {
        const result = data.resultByExam.get(exam.id);
        const examStatus = getExamStatus(exam);
        return result
          ? { ...exam, status: "completed", score: result.score }
          : { ...exam, status: examStatus === "SCHEDULED" ? "upcoming" : examStatus === "CLOSED" ? "closed" : "available" };
      }).sort((a, b) => order[a.status] - order[b.status]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải không gian học tập.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadDashboard(); }, [loadDashboard]);
  useEffect(() => { setPage(1); }, [keyword, selectedSubjectId]);

  const filteredExams = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return exams.filter((exam) => {
      const matchesSubject = !selectedSubjectId || exam.subject?.id === selectedSubjectId;
      const haystack = `${exam.title} ${exam.description || ""} ${exam.subject?.subjectName || ""}`.toLocaleLowerCase("vi");
      return matchesSubject && (!normalized || haystack.includes(normalized));
    });
  }, [exams, keyword, selectedSubjectId]);

  const metrics = useMemo(() => {
    const scores = results.filter(isGraded).map((result) => result.score);
    const completed = results.length;
    const average = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
    const passed = scores.filter((score) => score >= 5).length;
    return {
      average,
      completed,
      passedPercent: scores.length ? Math.round((passed * 100) / scores.length) : 0,
      available: exams.filter((exam) => exam.status === "available").length,
      upcoming: exams.filter((exam) => exam.status === "upcoming").length,
    };
  }, [exams, results]);

  const recentResults = useMemo(() => [...results].sort((a, b) => (b.finishedAt || "").localeCompare(a.finishedAt || "")).slice(0, 3), [results]);
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredExams.length / PAGE_SIZE)));
  const visibleExams = filteredExams.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const session = JSON.parse(localStorage.getItem("user") || "{}") as { username?: string };
  const displayName = student?.fullName || session.username || "bạn";

  if (isLoading) return <div className="space-y-5"><Skeleton active paragraph={{ rows: 5 }} /><Skeleton active paragraph={{ rows: 9 }} /></div>;
  if (error) return <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center"><p className="font-bold text-red-700">Không thể tải trang chủ</p><p className="mt-1 text-sm text-red-600">{error}</p><Button className="mt-5" variant="danger" onClick={() => void loadDashboard()}>Thử lại</Button></div>;

  return (
    <div className="student-home mx-auto max-w-[1500px] space-y-6">
      <section className="student-hero relative overflow-hidden rounded-[2rem] p-6 text-white shadow-[0_26px_70px_rgb(37_99_235/.24)] sm:p-8 lg:p-10">
        <div className="student-hero__orb student-hero__orb--one" />
        <div className="student-hero__orb student-hero__orb--two" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-blue-50"><FireFilled className="text-amber-300!" /> Không gian học tập của bạn</span>
            <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">Chào {displayName},<br /><span className="text-cyan-200">hôm nay mình học gì?</span></h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">Đề mới, kết quả gần đây và tiến độ học tập được gom lại để bạn luôn biết bước tiếp theo.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button as={Link} to="/student/practice" variant="light" size="lg">Khám phá đề <ArrowRightOutlined /></Button>
              <Button as={Link} to="/student/history" variant="ghost" size="lg" className="border border-white/30! text-white! hover:bg-white/10! hover:text-white!">Xem kết quả</Button>
            </div>
          </div>
          <div className="rounded-3xl border border-white/20 bg-white/12 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between"><span className="text-sm font-bold text-blue-100">Nhịp học của bạn</span><RocketOutlined className="text-2xl text-cyan-200!" /></div>
            <div className="mt-5 flex items-center gap-5"><Progress type="circle" percent={metrics.passedPercent} size={106} strokeColor={{ "0%": "#67e8f9", "100%": "#fbbf24" }} trailColor="rgba(255,255,255,.16)" format={(value) => <span className="font-black text-white">{value}%</span>} /><div><p className="text-3xl font-black">{metrics.average.toFixed(1)}</p><p className="text-sm text-blue-100">điểm trung bình</p><p className="mt-2 text-xs text-blue-200">{metrics.completed} bài đã hoàn thành</p></div></div>
          </div>
        </div>
      </section>

      <section className={`student-class-card grid gap-5 rounded-3xl border p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center ${student?.className ? "border-emerald-200 bg-emerald-50/80" : "border-amber-200 bg-amber-50/90"}`}>
        <div className="flex min-w-0 items-start gap-4">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${student?.className ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}`}><TeamOutlined /></span>
          <div className="min-w-0">
            <p className={`text-xs font-extrabold uppercase tracking-[.16em] ${student?.className ? "text-emerald-700" : "text-amber-700"}`}>{student?.className ? "Lớp học hiện tại" : "Học tự do"}</p>
            <h3 className="mt-1 text-xl font-black text-slate-900">{student?.className ? `${student.classCode || ""} · ${student.className}` : "Luyện tập với đề công khai"}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">{student?.className ? "Bạn có thể làm đề công khai và đề được giao cho lớp." : "Gửi mã học sinh cho giáo viên nếu bạn muốn nhận thêm đề riêng của lớp."}</p>
          </div>
        </div>
        {student && <button type="button" onClick={() => void navigator.clipboard.writeText(student.code).then(() => message.success("Đã sao chép mã học sinh."))} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-sm font-black text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700"><span>{student.code}</span><CopyOutlined /></button>}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Đề đang mở", value: metrics.available, hint: "sẵn sàng làm ngay", icon: <ReadOutlined />, tone: "student-stat--blue" },
          { label: "Sắp diễn ra", value: metrics.upcoming, hint: "đề đã lên lịch", icon: <ClockCircleOutlined />, tone: "student-stat--amber" },
          { label: "Đã hoàn thành", value: metrics.completed, hint: "kết quả đã lưu", icon: <CheckCircleFilled />, tone: "student-stat--emerald" },
          { label: "Điểm trung bình", value: metrics.average.toFixed(1), hint: "trên thang điểm 10", icon: <TrophyFilled />, tone: "student-stat--violet" },
        ].map((item) => <article key={item.label} className={`student-stat ${item.tone}`}><span>{item.icon}</span><div><p>{item.label}</p><strong>{item.value}</strong><small>{item.hint}</small></div></article>)}
      </section>

      {subjects.length > 0 && <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_12px_40px_rgb(15_23_42/.05)] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="student-eyebrow">Học theo môn</p><h3 className="mt-1 text-2xl font-black text-slate-900">Chọn một môn để bắt đầu</h3></div><Link to="/student/practice" className="font-bold text-blue-600! hover:text-blue-800!">Xem tất cả <ArrowRightOutlined /></Link></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">{subjects.slice(0, 6).map((subject, index) => {
          const count = exams.filter((exam) => exam.subject?.id === subject.id && exam.status !== "closed").length;
          return <button type="button" key={subject.id} onClick={() => { setSelectedSubjectId(subject.id); document.getElementById("student-exam-list")?.scrollIntoView({ behavior: "smooth" }); }} className="group rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-lg"><span className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-lg text-white shadow-md ${subjectStyles[index % subjectStyles.length]}`}><BookOutlined /></span><strong className="mt-3 block truncate text-slate-900">{subject.subjectName}</strong><small className="text-slate-500">{count} đề có thể xem</small></button>;
        })}</div>
      </section>}

      <section id="student-exam-list" className="scroll-mt-28 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_12px_40px_rgb(15_23_42/.05)] sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><p className="student-eyebrow">{student?.className ? "Đề dành cho lớp của bạn" : "Đề dành cho bạn"}</p><h3 className="mt-1 text-2xl font-black text-slate-900">Tiếp tục hành trình học tập</h3></div><div className="grid gap-3 sm:grid-cols-[minmax(230px,340px)_210px]"><Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm tên đề, môn học..." value={keyword} onChange={(event) => setKeyword(event.target.value)} /><Select allowClear size="large" placeholder="Tất cả môn học" aria-label="Lọc theo môn học" value={selectedSubjectId} onChange={setSelectedSubjectId} options={subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))} /></div></div>

        {visibleExams.length ? <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{visibleExams.map((exam, index) => <article key={exam.id} className="student-exam-card group">
          <div className={`student-exam-card__cover bg-gradient-to-br ${subjectStyles[index % subjectStyles.length]}`}><BookOutlined /><span>{exam.subject?.subjectName || "Môn học"}</span></div>
          <div className="flex flex-1 flex-col p-5"><div className="flex items-center justify-between gap-2"><span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${exam.status === "completed" ? "bg-emerald-100 text-emerald-700" : exam.status === "available" ? "bg-blue-100 text-blue-700" : exam.status === "upcoming" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{exam.status === "completed" ? "Đã hoàn thành" : exam.status === "available" ? "Đang mở" : exam.status === "upcoming" ? "Sắp diễn ra" : "Đã kết thúc"}</span><span className="text-xs font-semibold text-slate-500"><ClockCircleOutlined /> {exam.durationMinutes} phút</span></div><h4 className="mt-4 line-clamp-2 text-lg font-black text-slate-900 group-hover:text-blue-700">{exam.title}</h4><p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{exam.description || (exam.classId == null ? "Đề luyện tập công khai cho mọi học sinh." : "Đề ôn tập được giáo viên giao cho lớp.")}</p><div className="mt-auto pt-5"><div className="border-t border-slate-100 pt-4">{exam.status === "completed" ? <div className="flex items-center justify-between"><strong className="text-xl text-emerald-600">{exam.score == null ? "Đang chờ chấm" : `${formatScore(exam.score)} điểm`}</strong><Button as={Link} to="/student/history" size="sm" variant="light">Xem lại</Button></div> : exam.status === "available" ? <Button as={Link} to={`/student/quiz/${exam.id}`} className="w-full" size="md">Bắt đầu làm bài <ArrowRightOutlined /></Button> : <p className="text-sm font-semibold text-slate-500">{exam.status === "upcoming" && exam.time ? `Mở lúc ${new Date(exam.time.replace(" ", "T")).toLocaleString("vi-VN")}` : "Đề đã đóng"}</p>}</div></div></div>
        </article>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={student?.className ? "Chưa có đề phù hợp với bộ lọc" : keyword || selectedSubjectId ? "Chưa có đề phù hợp với bộ lọc" : "Chưa có đề công khai nào được công bố"} /></div>}
        {filteredExams.length > PAGE_SIZE && <div className="mt-6 flex justify-center border-t border-slate-100 pt-5"><Pagination current={safePage} pageSize={PAGE_SIZE} total={filteredExams.length} showSizeChanger={false} onChange={setPage} /></div>}
      </section>

      {recentResults.length > 0 && <section className="rounded-3xl bg-slate-950 p-5 text-white sm:p-6"><div className="flex items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-cyan-300">Hoạt động gần đây</p><h3 className="mt-1 text-2xl font-black">Những bài bạn vừa hoàn thành</h3></div><Link to="/student/history" className="shrink-0 text-sm font-bold text-cyan-300! hover:text-cyan-200!">Xem lịch sử <ArrowRightOutlined /></Link></div><div className="mt-5 grid gap-3 lg:grid-cols-3">{recentResults.map((result) => <article key={result.id} className="rounded-2xl border border-white/10 bg-white/5 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-bold">{result.exam.title}</p><p className="mt-1 text-xs text-slate-400">{result.exam.subjectName} · {result.finishedAt ? new Date(result.finishedAt).toLocaleDateString("vi-VN") : "Đã nộp"}</p></div><strong className={`text-xl ${result.score == null ? "text-slate-300" : result.score >= 8 ? "text-emerald-300" : result.score >= 5 ? "text-cyan-300" : "text-amber-300"}`}>{formatScore(result.score)}</strong></div></article>)}</div></section>}
    </div>
  );
};

export default StudentDashboard;
