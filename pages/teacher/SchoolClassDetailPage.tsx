import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChartOutlined, BookOutlined, DeleteOutlined, EditOutlined, HomeOutlined, LineChartOutlined, PlusOutlined, SearchOutlined, TeamOutlined, UserAddOutlined, UserDeleteOutlined, UserOutlined } from "@ant-design/icons";
import { Alert, App, Button, Empty, Input, Pagination, Select, Skeleton, Tag, Tooltip } from "antd";
import { Link, useNavigate, useParams } from "react-router-dom";
import Card from "../../components/Card";
import StatCard from "../../components/StatCard";
import AddStudentsModal from "../../components/teacher/school/AddStudentsModal";
import AssignmentModal from "../../components/teacher/school/AssignmentModal";
import SchoolClassFormModal from "../../components/teacher/school/SchoolClassFormModal";
import StudentFormModal from "../../components/teacher/school/StudentFormModal";
import apiService from "../../services/api";
import type { Grade, SchoolClass, Student, TeachingAssignment } from "../../types";

const PAGE_SIZE = 12;

const SchoolClassDetailPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const id = Number(classId);
  const navigate = useNavigate();
  const { message, modal } = App.useApp();
  const isAdmin = (JSON.parse(localStorage.getItem("user") || "{}") as { role?: string }).role === "ADMIN";
  const [grades, setGrades] = useState<Grade[]>([]);
  const [schoolClass, setSchoolClass] = useState<SchoolClass | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [classFormOpen, setClassFormOpen] = useState(false);
  const [studentForm, setStudentForm] = useState<{ editing: Student | null } | null>(null);

  const loadData = useCallback(async () => {
    if (!Number.isFinite(id)) { setError("Mã lớp học không hợp lệ."); setLoading(false); return; }
    try {
      const [classDetail, studentPage, classAssignments, gradePage] = await Promise.all([
        apiService.school_classes.getDetail(id),
        apiService.students.getList({ classId: id, pageSize: 500 }),
        apiService.teaching_assignments.getByClass(id),
        apiService.grades.getList(1, 100),
      ]);
      setSchoolClass(classDetail); setStudents([...studentPage.content].sort((a, b) => a.code.localeCompare(b.code))); setAssignments([...classAssignments].sort((a, b) => a.subjectName.localeCompare(b.subjectName, "vi"))); setGrades(gradePage.content); setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : "Không thể tải chi tiết lớp học."); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { void loadData(); }, [loadData]);
  useEffect(() => { setPage(1); }, [genderFilter, keyword]);

  const filteredStudents = useMemo(() => {
    const search = keyword.trim().toLocaleLowerCase("vi");
    return students.filter((student) => {
      const matchesKeyword = `${student.code} ${student.fullName} ${student.phone || ""}`.toLocaleLowerCase("vi").includes(search);
      const matchesGender = genderFilter === "all" || (genderFilter === "unset" ? !student.gender : student.gender === genderFilter);
      return matchesKeyword && matchesGender;
    });
  }, [genderFilter, keyword, students]);
  const visibleStudents = filteredStudents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const subjectCount = new Set(assignments.map((item) => item.subjectId)).size;

  const confirm = (title: string, content: string, okText: string, action: () => Promise<void>, done: string, after: () => void | Promise<void>) => modal.confirm({
    title, content, okText, cancelText: "Hủy", okButtonProps: { danger: true },
    onOk: async () => {
      try { await action(); message.success(done); await after(); }
      catch (err) { message.error(err instanceof Error ? err.message : "Không thực hiện được."); }
    },
  });
  const deleteClass = (item: SchoolClass) => confirm(`Xóa lớp ${item.code}?`, "Lớp đang có học sinh, phân công hoặc đề kiểm tra sẽ không xóa được.", "Xóa lớp", () => apiService.school_classes.delete(id), "Đã xóa lớp học.", () => navigate(`/teacher/classes?grade=${item.gradeId}`));
  const removeStudent = (student: Student) => confirm(`Đưa ${student.fullName} khỏi lớp?`, "Tài khoản và kết quả làm bài của học sinh vẫn được giữ lại.", "Đưa khỏi lớp", () => apiService.students.removeFromClass(id, student.id), "Đã đưa học sinh khỏi lớp.", loadData);
  const removeAssignment = (item: TeachingAssignment) => confirm(`Gỡ phân công môn ${item.subjectName}?`, `${item.teacherName} sẽ không còn dạy môn này ở lớp.`, "Gỡ phân công", () => apiService.teaching_assignments.delete(item.teacherId, item.subjectId, item.classId), "Đã gỡ phân công.", loadData);

  if (loading) return <Skeleton active avatar paragraph={{ rows: 10 }} />;
  if (error || !schoolClass) return <Alert showIcon type="error" message="Không tải được lớp học" description={error} action={<button className="font-semibold text-blue-600" onClick={() => void loadData()}>Thử lại</button>} />;

  return <div className="space-y-5">
    <nav className="flex items-center gap-2 text-sm text-slate-500"><Link to="/teacher/classes" className="font-medium text-blue-600! hover:text-blue-800!">Lớp học</Link><span>/</span><Link to={`/teacher/classes?grade=${schoolClass.gradeId}`} className="font-medium text-blue-600! hover:text-blue-800!">{schoolClass.gradeName}</Link><span>/</span><span>{schoolClass.code}</span></nav>
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-6 text-white shadow-lg sm:p-8">
      <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="relative"><div className="flex flex-wrap gap-2"><Tag color="blue">{schoolClass.code}</Tag><Tag>{schoolClass.gradeName}</Tag></div><h1 className="mt-3 text-3xl font-black sm:text-4xl">{schoolClass.name}</h1><p className="mt-2 text-blue-100">Không gian tổng hợp học sinh, giáo viên và môn học của lớp.</p><div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm"><HomeOutlined /><span>Chủ nhiệm:</span><strong>{schoolClass.homeroomTeacherName || "Chưa phân công"}</strong></div>
        <div className="mt-5 flex flex-wrap gap-2"><Button icon={<BarChartOutlined />} onClick={() => navigate(`/teacher/reports?class=${id}`)}>Kết quả của lớp</Button>{isAdmin && <><Button icon={<EditOutlined />} onClick={() => setClassFormOpen(true)}>Sửa lớp</Button><Button danger icon={<DeleteOutlined />} onClick={() => deleteClass(schoolClass)}>Xóa lớp</Button></>}</div></div>
    </section>

    <div className="grid gap-3 sm:grid-cols-3">
      <StatCard label="Học sinh" value={students.length} hint="thành viên trong lớp" icon={<TeamOutlined />} accent="from-blue-500 to-cyan-400" tone="bg-blue-50 text-blue-600" />
      <StatCard label="Môn đang dạy" value={subjectCount} hint="môn đã được phân công" icon={<BookOutlined />} accent="from-violet-500 to-fuchsia-400" tone="bg-violet-50 text-violet-600" />
      <StatCard label="Giáo viên" value={new Set(assignments.map((item) => item.teacherId)).size} hint="giáo viên phụ trách" icon={<UserOutlined />} accent="from-emerald-500 to-teal-400" tone="bg-emerald-50 text-emerald-600" />
    </div>

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,.75fr)]">
      <Card><div className="mb-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Danh sách học sinh</h2><p className="text-sm text-slate-500">Hiển thị theo mã học sinh và họ tên.</p></div><div className="flex flex-wrap gap-2"><Button icon={<PlusOutlined />} onClick={() => setStudentForm({ editing: null })}>Tạo hồ sơ</Button><Button type="primary" icon={<UserAddOutlined />} onClick={() => setAddOpen(true)}>Thêm học sinh</Button></div></div><div className="mt-3 grid gap-2 sm:grid-cols-[minmax(180px,1fr)_180px]"><Input allowClear prefix={<SearchOutlined />} placeholder="Tìm mã, tên hoặc số điện thoại..." value={keyword} onChange={(event) => setKeyword(event.target.value)} /><Select aria-label="Lọc theo giới tính" value={genderFilter} onChange={setGenderFilter} options={[{ value: "all", label: "Tất cả giới tính" }, { value: "Nam", label: "Nam" }, { value: "Nữ", label: "Nữ" }, { value: "Khác", label: "Khác" }, { value: "unset", label: "Chưa cập nhật" }]} /></div></div>
        {visibleStudents.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{visibleStudents.map((student) => <article key={student.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/40"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 font-bold text-blue-600">{student.fullName.charAt(0)}</div><div className="min-w-0 flex-1"><p className="font-bold text-slate-900">{student.code} - {student.fullName}</p><p className="truncate text-sm text-slate-500">{student.phone || "Chưa có số điện thoại"}</p></div><div className="flex shrink-0">{student.userId && <Tooltip title="Kết quả học tập"><Button type="text" size="small" icon={<LineChartOutlined />} aria-label={`Kết quả học tập của ${student.fullName}`} onClick={() => navigate(`/teacher/users/${student.userId}`)} /></Tooltip>}<Tooltip title="Sửa hồ sơ"><Button type="text" size="small" icon={<EditOutlined />} aria-label={`Sửa hồ sơ ${student.fullName}`} onClick={() => setStudentForm({ editing: student })} /></Tooltip><Tooltip title="Đưa khỏi lớp"><Button type="text" size="small" danger icon={<UserDeleteOutlined />} aria-label={`Đưa ${student.fullName} khỏi lớp`} onClick={() => removeStudent(student)} /></Tooltip></div></article>)}</div> : <Empty description={students.length ? "Không tìm thấy học sinh" : "Lớp chưa có học sinh. Bấm Thêm học sinh để bắt đầu."} />}
        {filteredStudents.length > PAGE_SIZE && <div className="mt-5 flex justify-center border-t border-slate-100 pt-5"><Pagination current={page} pageSize={PAGE_SIZE} total={filteredStudents.length} showSizeChanger={false} onChange={setPage} /></div>}
      </Card>

      <Card><div className="mb-5 flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-xl font-bold text-slate-900">Phân công giảng dạy</h2><p className="text-sm text-slate-500">Giáo viên và môn học trong lớp.</p></div>{isAdmin && <Button icon={<PlusOutlined />} onClick={() => setAssignmentOpen(true)}>Phân công</Button>}</div>{assignments.length ? <div className="space-y-3">{assignments.map((item) => <div key={item.id} className="relative rounded-2xl border border-slate-200 p-4">{isAdmin && <Button type="text" danger size="small" className="absolute! right-3 top-3" icon={<DeleteOutlined />} aria-label={`Gỡ phân công môn ${item.subjectName}`} onClick={() => removeAssignment(item)} />}<Tag color="blue">{item.subjectName}</Tag><p className="mt-2 font-bold text-slate-900">{item.teacherName}</p><p className="text-xs text-slate-500">Giáo viên phụ trách</p></div>)}</div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có phân công" />}</Card>
    </div>

    <AddStudentsModal open={addOpen} schoolClass={schoolClass} isAdmin={isAdmin} onClose={() => setAddOpen(false)} onAdded={loadData} />
    <StudentFormModal open={Boolean(studentForm)} schoolClass={schoolClass} editing={studentForm?.editing ?? null} onClose={() => setStudentForm(null)} onSaved={loadData} />
    {isAdmin && <><AssignmentModal open={assignmentOpen} schoolClass={schoolClass} onClose={() => setAssignmentOpen(false)} onSaved={loadData} />
      <SchoolClassFormModal open={classFormOpen} editing={schoolClass} grades={grades} onClose={() => setClassFormOpen(false)} onSaved={loadData} /></>}
  </div>;
};

export default SchoolClassDetailPage;
