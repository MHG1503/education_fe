import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import apiService from "../../services/api";
import type { Exam, Subject } from "../../types";
import { Input, Pagination, Select } from "antd";
import { ArrowRightOutlined, BookOutlined, ClockCircleOutlined, SearchOutlined } from "@ant-design/icons";

const PAGE_SIZE = 9;

const PracticePage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<number>();
  const [keyword, setKeyword] = useState("");
  const [duration, setDuration] = useState<"all" | "short" | "medium" | "long">("all");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiService.subjects.getList(0, 100), apiService.exams.getAvailable({ pageNum: 1, pageSize: 100 })])
      .then(([subjectPage, examPage]) => {
        setSubjects(subjectPage.content);
        setExams(examPage.content.map((exam) => ({
          ...exam,
          subject: exam.subject || subjectPage.content.find((item) => item.subjectName === exam.subjectName) || { id: 0, subjectName: exam.subjectName || "Môn học" },
        })));
        setError(null);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Không thể tải đề luyện tập."))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredExams = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return exams.filter((exam) => {
      const matchesSubject = !selectedSubject || exam.subject?.id === selectedSubject;
      const matchesKeyword = !normalized || `${exam.title} ${exam.description || ""} ${exam.subject?.subjectName || ""}`.toLocaleLowerCase("vi").includes(normalized);
      const minutes = exam.durationMinutes || 0;
      const matchesDuration = duration === "all" || (duration === "short" && minutes <= 30) || (duration === "medium" && minutes > 30 && minutes <= 60) || (duration === "long" && minutes > 60);
      return matchesSubject && matchesKeyword && matchesDuration;
    });
  }, [duration, exams, keyword, selectedSubject]);
  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredExams.length / PAGE_SIZE)));
  const visibleExams = filteredExams.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return <div className="mx-auto max-w-[1500px] space-y-6">
    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-700 via-teal-600 to-cyan-600 p-7 text-white shadow-[0_24px_60px_rgb(13_148_136/.22)] sm:p-9"><div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" /><div className="relative"><span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em]"><BookOutlined /> Thư viện đề của lớp</span><h2 className="mt-4 text-3xl font-black sm:text-4xl">Học theo nhịp của riêng bạn</h2><p className="mt-3 max-w-2xl leading-7 text-emerald-50">Tìm theo môn, thời lượng và nội dung. Mọi đề ở đây đều đã được giáo viên công bố cho đúng lớp của bạn.</p></div></section>
    <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[minmax(220px,1fr)_220px] sm:p-4">
      <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm tên đề hoặc nội dung luyện tập..." value={keyword} onChange={(event) => { setKeyword(event.target.value); setPage(1); }} />
      <Select size="large" value={duration} onChange={(value) => { setDuration(value); setPage(1); }} options={[{ value: "all", label: "Tất cả thời lượng" }, { value: "short", label: "Tối đa 30 phút" }, { value: "medium", label: "31–60 phút" }, { value: "long", label: "Trên 60 phút" }]} />
    </section>
    <section className="flex gap-2 overflow-x-auto pb-2"><button onClick={() => { setSelectedSubject(undefined); setPage(1); }} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${!selectedSubject ? "bg-slate-900 text-white!" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>Tất cả</button>{subjects.map((subject) => <button key={subject.id} onClick={() => { setSelectedSubject(subject.id); setPage(1); }} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${selectedSubject === subject.id ? "bg-slate-900 text-white!" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{subject.subjectName}</button>)}</section>
    {isLoading ? <div className="rounded-2xl bg-white p-10 text-center text-slate-500">Đang tải bài luyện...</div> : error ? <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div> : <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{visibleExams.map((exam, index) => <article key={exam.id} className="group flex min-h-64 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_10px_30px_rgb(15_23_42/.06)] transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"><div className={`h-2 ${["bg-blue-500","bg-violet-500","bg-emerald-500","bg-amber-500","bg-rose-500"][index % 5]}`} /><div className="flex flex-1 flex-col p-5"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{exam.subject?.subjectName || "Môn học"}</span><span className="text-xs font-semibold text-slate-500"><ClockCircleOutlined /> {exam.durationMinutes} phút</span></div><h3 className="mt-4 text-xl font-black text-slate-900 group-hover:text-emerald-700">{exam.title}</h3><p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">{exam.description || "Đề luyện tập tổng hợp được giáo viên giao cho lớp."}</p><Button as={Link} to={`/student/quiz/${exam.id}`} className="mt-5 w-full" size="md">Bắt đầu luyện <ArrowRightOutlined /></Button></div></article>)}</section>}
    {!isLoading && filteredExams.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">Không tìm thấy đề luyện tập phù hợp với bộ lọc.</div>}
    {!isLoading && filteredExams.length > PAGE_SIZE && <div className="flex justify-center"><Pagination current={safePage} pageSize={PAGE_SIZE} total={filteredExams.length} showSizeChanger={false} onChange={setPage} /></div>}
  </div>;
};

export default PracticePage;
