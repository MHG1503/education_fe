import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Skeleton, Tag } from "antd";
import {
  BarChartOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileAddOutlined,
  FileDoneOutlined,
  FormOutlined,
  ReadOutlined,
  RightOutlined,
  TeamOutlined,
  UserDeleteOutlined,
} from "@ant-design/icons";
import apiService from "../../services/api";
import type { Exam, ExamResult, SchoolClass } from "../../types";

const examStatus = (exam: Exam) => {
  if (!exam.isPublished) return "draft";
  if (!exam.time) return "published";
  const start = new Date(exam.time);
  const end = new Date(start.getTime() + (exam.durationMinutes || 0) * 60_000);
  const now = new Date();
  return now < start ? "scheduled" : now <= end ? "open" : "ended";
};

const TeacherDashboard: React.FC = () => {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiService.school_classes.getList(1, 100),
      apiService.exams.getList(1, 100),
      apiService.exam_results.getList(1, 100),
    ])
      .then(([classPage, examPage, resultPage]) => {
        setClasses(classPage.content);
        setExams(examPage.content);
        setResults(resultPage.content);
      })
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Không thể tải dữ liệu tổng quan."),
      )
      .finally(() => setLoading(false));
  }, []);

  const summary = useMemo(
    () => ({
      classes: classes.length,
      scheduled: exams.filter((exam) => examStatus(exam) === "scheduled").length,
      open: exams.filter((exam) => examStatus(exam) === "open").length,
      submissions: results.length,
      needSupport: results.filter((result) => result.score < 5).length,
    }),
    [classes, exams, results],
  );
  const schedule = useMemo(
    () =>
      exams
        .filter((exam) => exam.time && ["scheduled", "open"].includes(examStatus(exam)))
        .sort((first, second) => new Date(first.time!).getTime() - new Date(second.time!).getTime())
        .slice(0, 5),
    [exams],
  );
  const cards = [
    ["Lớp đang dạy", summary.classes, "Lớp học trong phạm vi phụ trách", <TeamOutlined />, "sky"],
    ["Đề đã lên lịch", summary.scheduled, "Bài kiểm tra sắp diễn ra", <CalendarOutlined />, "amber"],
    ["Đang mở", summary.open, "Học sinh có thể làm bài", <ClockCircleOutlined />, "emerald"],
    ["Lượt nộp bài", summary.submissions, "Bài làm đã được ghi nhận", <FileDoneOutlined />, "violet"],
    ["Cần hỗ trợ", summary.needSupport, "Lượt làm bài dưới 5 điểm", <UserDeleteOutlined />, "rose"],
  ] as const;

  return (
    <div className="teacher-home space-y-5">
      <section className="teacher-welcome">
        <div>
          <span>CỔNG NGHIỆP VỤ GIÁO VIÊN</span>
          <h2>Chào ngày mới, thầy cô!</h2>
          <p>Theo dõi lớp học, lịch kiểm tra và những việc cần xử lý trong một màn hình.</p>
        </div>
        <div className="flex gap-2">
          <Button icon={<FileAddOutlined />} href="#/teacher/exams/create" type="primary">Tạo bài kiểm tra</Button>
          <Button icon={<FormOutlined />} href="#/teacher/exams">Soạn câu hỏi</Button>
        </div>
      </section>

      {error && <Alert showIcon type="error" message="Không thể tải tổng quan" description={error} />}

      <section className="teacher-panel">
        <header><div><BarChartOutlined /><b>Thống kê nhanh</b></div><span>Dữ liệu trong phạm vi tài khoản</span></header>
        <div className="teacher-quick-grid">
          {cards.map(([label, value, hint, icon, tone]) => (
            <article className={`quick-stat quick-stat--${tone}`} key={label}>
              <div>{icon}</div><section>{loading ? <Skeleton.Input active size="small" /> : <strong>{value}</strong>}<b>{label}</b><span>{hint}</span></section>
            </article>
          ))}
        </div>
      </section>

      <section className="teacher-panel">
        <header><div><CalendarOutlined /><b>Lịch kiểm tra sắp tới</b></div><Link to="/teacher/exams/create">Quản lý lịch <RightOutlined /></Link></header>
        <div className="p-4 sm:p-5">
          {loading ? <Skeleton active /> : schedule.length === 0 ? (
            <div className="teacher-empty"><CalendarOutlined /><b>Chưa có bài kiểm tra sắp tới</b><span>Tạo và công bố đề để lịch được hiển thị tại đây.</span><Link to="/teacher/exams/create">+ Tạo bài kiểm tra</Link></div>
          ) : (
            <div className="schedule-list">{schedule.map((exam) => (
              <article key={exam.id}>
                <div className="schedule-date"><b>{new Date(exam.time!).getDate()}</b><span>Tháng {new Date(exam.time!).getMonth() + 1}</span></div>
                <section><h3>{exam.title}</h3><p>{exam.subject?.subjectName} · {exam.className || exam.grade?.gradeName || "Chưa gán lớp"}</p></section>
                <time>{new Date(exam.time!).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</time>
                <Tag color={examStatus(exam) === "open" ? "green" : "blue"}>{examStatus(exam) === "open" ? "Đang mở" : "Sắp diễn ra"}</Tag>
              </article>
            ))}</div>
          )}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <section className="teacher-panel">
          <header><div><CheckCircleOutlined /><b>Việc cần làm</b></div><span>{summary.needSupport + summary.open} việc cần chú ý</span></header>
          <div className="task-list">
            <Link to="/teacher/reports"><span className="bg-rose-50 text-rose-600"><UserDeleteOutlined /></span><section><b>Học sinh cần hỗ trợ</b><p>{summary.needSupport} lượt làm bài có kết quả dưới 5 điểm</p></section><RightOutlined /></Link>
            <Link to="/teacher/reports"><span className="bg-emerald-50 text-emerald-600"><ReadOutlined /></span><section><b>Theo dõi bài đang mở</b><p>{summary.open} bài kiểm tra đang nhận bài làm</p></section><RightOutlined /></Link>
            <Link to="/teacher/exams"><span className="bg-sky-50 text-sky-600"><FormOutlined /></span><section><b>Chuẩn bị nội dung</b><p>Soạn câu hỏi và hoàn thiện đề cho tiết học tiếp theo</p></section><RightOutlined /></Link>
          </div>
        </section>
        <section className="teacher-panel">
          <header><div><ReadOutlined /><b>Truy cập nhanh</b></div></header>
          <div className="quick-links">
            {[["Lớp học của tôi", "/teacher/classes"], ["Ngân hàng câu hỏi", "/teacher/exams"], ["Tạo bài kiểm tra", "/teacher/exams/create"], ["Xem kết quả học tập", "/teacher/reports"]].map(([label, to]) => <Link key={to} to={to}>{label}<RightOutlined /></Link>)}
          </div>
        </section>
      </div>
    </div>
  );
};

export default TeacherDashboard;
