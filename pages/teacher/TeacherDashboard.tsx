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
  UserSwitchOutlined,
} from "@ant-design/icons";
import apiService from "../../services/api";
import { BarChart } from "../../components/charts";
import { isGraded, scoreBuckets } from "../../services/examResult";
import type { Exam, ExamResult, SchoolClass } from "../../types";

const examStatus = (exam: Exam) => {
  if (!exam.isPublished) return "draft";
  if (!exam.time) return "published";
  const start = new Date(exam.time.replace(" ", "T"));
  const end = new Date(start.getTime() + (exam.durationMinutes || 0) * 60_000);
  const now = new Date();
  return now < start ? "scheduled" : now <= end ? "open" : "ended";
};

const TeacherDashboard: React.FC = () => {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [unassigned, setUnassigned] = useState(0);
  const isAdmin = (JSON.parse(localStorage.getItem("user") || "{}") as { role?: string }).role === "ADMIN";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiService.school_classes.getList(1, 500),
      apiService.exams.getList(1, 500),
      apiService.exam_results.getList(1, 1000),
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
    if (isAdmin) apiService.students.getList({ unassigned: true, pageSize: 1 }).then((page) => setUnassigned(page.totalElements)).catch(() => undefined);
  }, [isAdmin]);

  const summary = useMemo(
    () => ({
      classes: classes.length,
      scheduled: exams.filter((exam) => examStatus(exam) === "scheduled").length,
      open: exams.filter((exam) => ["open", "published"].includes(examStatus(exam))).length,
      drafts: exams.filter((exam) => !exam.isPublished).length,
      missingTeacher: classes.filter((item) => !item.homeroomTeacherId).length,
      submissions: results.length,
      needSupport: results.filter((result) => isGraded(result) && result.score < 5).length,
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
  // Quản trị xem sĩ số theo khối; giáo viên xem theo từng lớp mình dạy.
  const sizes = useMemo(() => {
    const groups = new Map<string, number>();
    classes.forEach((item) => { const key = isAdmin ? item.gradeName || "Khác" : item.code; groups.set(key, (groups.get(key) ?? 0) + (item.studentCount ?? 0)); });
    return Array.from(groups).sort(([a], [b]) => a.localeCompare(b, "vi", { numeric: true })).slice(0, 12)
      .map(([name, value]) => ({ label: isAdmin ? name.replace(/^khối\s*/i, "K") : name.split("-")[0], value, detail: `${isAdmin ? name : `Lớp ${name}`}: ${value} học sinh`, color: "#0ea5e9" }));
  }, [classes, isAdmin]);
  const graded = results.filter(isGraded);
  const cards = [
    [isAdmin ? "Lớp học" : "Lớp đang dạy", summary.classes, isAdmin ? "Lớp học trong toàn hệ thống" : "Lớp học trong phạm vi phụ trách", <TeamOutlined />, "sky"],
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
        <div className="flex flex-wrap gap-2">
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
                <section><h3>{exam.title}</h3><p>{[exam.subject?.subjectName, exam.className || exam.grade?.gradeName || "Tất cả học sinh"].filter(Boolean).join(" · ")}</p></section>
                <time>{new Date(exam.time!).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</time>
                <Tag color={examStatus(exam) === "open" ? "green" : "blue"}>{examStatus(exam) === "open" ? "Đang mở" : "Sắp diễn ra"}</Tag>
              </article>
            ))}</div>
          )}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <section className="teacher-panel">
          <header><div><CheckCircleOutlined /><b>Việc cần làm</b></div><span>{summary.needSupport + summary.open + summary.drafts + (isAdmin ? unassigned + summary.missingTeacher : 0)} việc cần chú ý</span></header>
          <div className="task-list">
            <Link to="/teacher/reports"><span className="bg-rose-50 text-rose-600"><UserDeleteOutlined /></span><section><b>Học sinh cần hỗ trợ</b><p>{summary.needSupport} lượt làm bài có kết quả dưới 5 điểm</p></section><RightOutlined /></Link>
            <Link to="/teacher/reports"><span className="bg-emerald-50 text-emerald-600"><ReadOutlined /></span><section><b>Theo dõi bài đang mở</b><p>{summary.open} bài kiểm tra đang nhận bài làm</p></section><RightOutlined /></Link>
            {isAdmin && unassigned > 0 && <Link to="/teacher/users?tab=students&class=none"><span className="bg-amber-50 text-amber-600"><UserSwitchOutlined /></span><section><b>Xếp lớp cho học sinh</b><p>{unassigned} học sinh chưa thuộc lớp nào</p></section><RightOutlined /></Link>}
            {isAdmin && summary.missingTeacher > 0 && <Link to="/teacher/classes?teacher=unassigned"><span className="bg-violet-50 text-violet-600"><TeamOutlined /></span><section><b>Phân công chủ nhiệm</b><p>{summary.missingTeacher} lớp chưa có giáo viên chủ nhiệm</p></section><RightOutlined /></Link>}
            {summary.drafts > 0 && <Link to="/teacher/exams/create?status=DRAFT"><span className="bg-slate-100 text-slate-600"><FileAddOutlined /></span><section><b>Công bố đề còn là bản nháp</b><p>{summary.drafts} đề học sinh chưa nhìn thấy</p></section><RightOutlined /></Link>}
            <Link to="/teacher/exams"><span className="bg-sky-50 text-sky-600"><FormOutlined /></span><section><b>Chuẩn bị nội dung</b><p>Soạn câu hỏi và hoàn thiện đề cho tiết học tiếp theo</p></section><RightOutlined /></Link>
          </div>
        </section>
        <section className="teacher-panel">
          <header><div><ReadOutlined /><b>Truy cập nhanh</b></div></header>
          <div className="quick-links">
            {[[isAdmin ? "Danh sách lớp học" : "Lớp học của tôi", "/teacher/classes"], ["Ngân hàng câu hỏi", "/teacher/exams"], ["Tạo bài kiểm tra", "/teacher/exams/create"], ["Xem kết quả học tập", "/teacher/reports"]].map(([label, to]) => <Link key={to} to={to}>{label}<RightOutlined /></Link>)}
          </div>
        </section>
      </div>

      {!loading && (sizes.length > 0 || graded.length > 0) && <div className="grid gap-5 xl:grid-cols-2">
        <section className="teacher-panel">
          <header><div><TeamOutlined /><b>{isAdmin ? "Sĩ số theo khối" : "Sĩ số các lớp"}</b></div><span>{sizes.reduce((sum, item) => sum + item.value, 0)} học sinh</span></header>
          <div className="p-4 sm:p-5">{sizes.length ? <BarChart label="Số học sinh" data={sizes} /> : <p className="text-sm text-slate-500">Chưa có lớp học nào.</p>}</div>
        </section>
        <section className="teacher-panel">
          <header><div><BarChartOutlined /><b>Phân bố điểm</b></div><span>{graded.length} bài đã chấm</span></header>
          <div className="p-4 sm:p-5">{graded.length ? <BarChart label="Số bài theo mức điểm" data={scoreBuckets(results)} /> : <p className="text-sm text-slate-500">Chưa có bài nào được chấm.</p>}</div>
        </section>
      </div>}
    </div>
  );
};

export default TeacherDashboard;
