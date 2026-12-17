import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightOutlined, ReadOutlined, SafetyCertificateOutlined, SearchOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { Button as AntButton, Alert, App, Empty, Form, Input, Modal, Pagination, Popconfirm, Select, Skeleton, Tabs, Tag } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Card from "../../components/Card";
import StatCard from "../../components/StatCard";
import TeacherAssignmentModal from "../../components/teacher/users/TeacherAssignmentModal";
import StudentsTab from "../../components/teacher/users/StudentsTab";
import apiService from "../../services/api";
import type { PagedResponse, Role, SchoolClass, Subject, Teacher, TeacherRegisterRequest, TeachingAssignment, UserProfile } from "../../types";

const roleMeta: Record<string, { label: string; color: string; description: string }> = {
  ADMIN: { label: "Quản trị viên", color: "purple", description: "Quản lý toàn hệ thống" },
  TEACHER: { label: "Giáo viên", color: "blue", description: "Quản lý lớp được phân công" },
  STUDENT: { label: "Học sinh", color: "green", description: "Học và làm đề của lớp" },
};

const TEACHERS_PER_PAGE = 9;

const TeacherUsersByClass: React.FC = () => {
  const [classesPage, setClassesPage] = useState<PagedResponse<SchoolClass> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  const fetchClasses = useCallback(async () => {
    try {
      setIsLoading(true);
      setClassesPage(await apiService.school_classes.getList(1, 500));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách lớp được phân công.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void fetchClasses(); }, [fetchClasses]);

  const filteredClasses = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return (classesPage?.content ?? []).filter((schoolClass) =>
      `${schoolClass.code} ${schoolClass.name} ${schoolClass.gradeName} ${schoolClass.homeroomTeacherName ?? ""}`
        .toLocaleLowerCase("vi")
        .includes(normalized));
  }, [classesPage, keyword]);
  const totalPages = Math.max(1, Math.ceil(filteredClasses.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleClasses = filteredClasses.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => { setCurrentPage(1); }, [keyword]);

  return <div className="grid grid-cols-1 gap-5">
    <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-700 p-6 text-white shadow-lg sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[.18em] text-blue-200">Học sinh theo lớp phụ trách</p>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Chọn lớp để quản lý học sinh</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-blue-100">Chỉ các lớp bạn đang chủ nhiệm hoặc được phân công giảng dạy mới xuất hiện. Mở một lớp để xem, thêm, sửa hoặc đưa học sinh ra khỏi lớp.</p>
    </section>

    <div className="grid gap-3 sm:max-w-sm">
      <StatCard label="Lớp đang phụ trách" value={classesPage?.totalElements ?? 0} hint="lớp được phân công giảng dạy" icon={<TeamOutlined />} accent="from-blue-500 to-cyan-400" tone="bg-blue-50 text-blue-600" loading={isLoading} />
    </div>

    <Card>
      <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div><h3 className="text-xl font-bold text-slate-800">Danh sách lớp học</h3><p className="mt-1 text-sm text-slate-500">Nhấn vào lớp để mở danh sách học sinh và các thao tác quản lý.</p></div>
        <Input allowClear size="large" className="w-full lg:max-w-md" prefix={<SearchOutlined />} placeholder="Tìm mã lớp, tên lớp hoặc khối..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      </div>

      {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : error ? <Alert showIcon type="error" message="Không tải được danh sách lớp" description={error} action={<AntButton onClick={() => void fetchClasses()}>Thử lại</AntButton>} /> : !visibleClasses.length ? <Empty description={keyword ? "Không tìm thấy lớp phù hợp" : "Bạn chưa được phân công lớp học nào"} /> : <>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleClasses.map((schoolClass) => <Link key={schoolClass.id} to={`/teacher/classes/${schoolClass.id}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500">
            <div className="flex items-start justify-between gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-xl text-blue-600"><ReadOutlined /></div><Tag color="blue">{schoolClass.gradeName || "Chưa xác định khối"}</Tag></div>
            <p className="mt-5 text-sm font-bold uppercase tracking-wide text-blue-600">{schoolClass.code}</p>
            <h4 className="mt-1 text-lg font-bold text-slate-900">{schoolClass.name}</h4>
            <p className="mt-2 text-sm text-slate-500">Chủ nhiệm: {schoolClass.homeroomTeacherName || "Chưa phân công"}</p>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-blue-600"><span>Mở danh sách học sinh</span><ArrowRightOutlined className="transition-transform group-hover:translate-x-1" /></div>
          </Link>)}
        </div>
        {filteredClasses.length > pageSize && <div className="mt-6 flex justify-center border-t border-slate-100 pt-5"><Pagination current={safePage} pageSize={pageSize} total={filteredClasses.length} showSizeChanger={false} onChange={setCurrentPage} /></div>}
      </>}
    </Card>
  </div>;
};

const AdminUsersPage: React.FC = () => {
  const { message } = App.useApp();
  const [usersPage, setUsersPage] = useState<PagedResponse<UserProfile> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [assigning, setAssigning] = useState<Teacher | null>(null);
  const [teacherSubject, setTeacherSubject] = useState<number | "all" | "none">("all");
  const [teacherKeyword, setTeacherKeyword] = useState("");
  const [teacherPage, setTeacherPage] = useState(1);
  const [params, setParams] = useSearchParams();
  const [counts, setCounts] = useState({ ADMIN: 0, TEACHER: 0, STUDENT: 0 });
  const [teacherModal, setTeacherModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [teacherForm] = Form.useForm<TeacherRegisterRequest & { id?: number }>();
  const session = JSON.parse(localStorage.getItem("user") || "{}") as { role?: Role };

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      setUsersPage(await apiService.user.getList({ pageNum: currentPage, pageSize: 10, keyword: debouncedSearch, role: roleFilter === "ALL" ? undefined : roleFilter }));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách người dùng.");
    } finally { setIsLoading(false); }
  }, [currentPage, debouncedSearch, roleFilter]);

  const fetchAssignments = useCallback(async () => setAssignments(await apiService.teaching_assignments.getAll()), []);

  // Tổng theo vai trò và hồ sơ giáo viên không phụ thuộc trang hay từ khóa đang xem.
  const fetchOverview = useCallback(async () => {
    if (session.role !== "ADMIN") return;
    try {
      const [admins, teacherUsers, students, teacherList, subjectList, classList] = await Promise.all([
        apiService.user.getList({ role: "ADMIN", pageSize: 1 }),
        apiService.user.getList({ role: "TEACHER", pageSize: 1 }),
        apiService.user.getList({ role: "STUDENT", pageSize: 1 }),
        apiService.teachers.getList(1, 500),
        apiService.subjects.getList(0, 100),
        apiService.school_classes.getList(1, 500),
        fetchAssignments(),
      ]);
      setSubjects(subjectList.content); setClasses(classList.content);
      setCounts({ ADMIN: admins.totalElements, TEACHER: teacherUsers.totalElements, STUDENT: students.totalElements });
      setTeachers(teacherList.content);
      return teacherList.content;
    } catch (err) { message.error(err instanceof Error ? err.message : "Không thể tải thống kê người dùng."); }
  }, [fetchAssignments, message, session.role]);

  useEffect(() => { const timer = window.setTimeout(() => { setDebouncedSearch(searchTerm.trim()); setCurrentPage(1); }, 400); return () => window.clearTimeout(timer); }, [searchTerm]);
  useEffect(() => { void fetchUsers(); }, [fetchUsers]);
  useEffect(() => { void fetchOverview(); }, [fetchOverview]);

  const users = useMemo(() => usersPage?.content ?? [], [usersPage]);
  const role = (value: string) => { const meta = roleMeta[value] ?? roleMeta.STUDENT; return <Tag color={meta.color}>{meta.label}</Tag>; };

  const filteredTeachers = useMemo(() => {
    const query = teacherKeyword.trim().toLocaleLowerCase("vi");
    return teachers.filter((teacher) => `${teacher.fullName} ${teacher.email} ${teacher.phone ?? ""}`.toLocaleLowerCase("vi").includes(query)
      && (teacherSubject === "all" || (teacherSubject === "none" ? !assignments.some((item) => item.teacherId === teacher.id) : assignments.some((item) => item.teacherId === teacher.id && item.subjectId === teacherSubject))));
  }, [assignments, teacherKeyword, teacherSubject, teachers]);
  const subjectsOf = (teacherId: number) => Array.from(assignments.filter((item) => item.teacherId === teacherId)
    .reduce((map, item) => map.set(item.subjectName, (map.get(item.subjectName) ?? 0) + 1), new Map<string, number>()));
  const safeTeacherPage = Math.min(teacherPage, Math.max(1, Math.ceil(filteredTeachers.length / TEACHERS_PER_PAGE)));
  const visibleTeachers = filteredTeachers.slice((safeTeacherPage - 1) * TEACHERS_PER_PAGE, safeTeacherPage * TEACHERS_PER_PAGE);

  const openTeacher = (teacher?: Teacher) => {
    setEditingTeacher(teacher ?? null);
    teacherForm.setFieldsValue(teacher ? { id: teacher.id, fullName: teacher.fullName, email: teacher.email, phone: teacher.phone, username: "", password: "" } : { fullName: "", email: "", phone: "", username: "", password: "" });
    setTeacherModal(true);
  };

  const saveTeacher = async () => {
    const values = await teacherForm.validateFields(); setSavingTeacher(true);
    try {
      if (editingTeacher) await apiService.teachers.save({ id: editingTeacher.id, fullName: values.fullName, email: values.email, phone: values.phone });
      else await apiService.auth.registerTeacher(values);
      message.success(editingTeacher ? "Đã cập nhật giáo viên." : "Đã tạo tài khoản giáo viên."); setTeacherModal(false);
      const [latest] = await Promise.all([fetchOverview(), fetchUsers()]);
      // Giáo viên mới chưa dạy môn nào nên mở luôn bước phân công.
      if (!editingTeacher) setAssigning(latest?.find((teacher) => teacher.email === values.email) ?? null);
    } catch (err) { message.error(err instanceof Error ? err.message : "Không thể lưu giáo viên."); }
    finally { setSavingTeacher(false); }
  };

  const deleteTeacher = async (teacher: Teacher) => {
    try { await apiService.teachers.delete(teacher.id); message.success("Đã xóa hồ sơ giáo viên."); await Promise.all([fetchUsers(), fetchOverview()]); }
    catch (err) { message.error(err instanceof Error ? err.message : "Không thể xóa giáo viên đang có phân công."); }
  };

  const content = () => {
    if (isLoading) return <Skeleton active avatar paragraph={{ rows: 6 }} />;
    if (error) return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700"><p className="font-semibold">Không tải được người dùng</p><p className="mt-1 text-sm">{error}</p><Button variant="light" size="sm" className="mt-3" onClick={fetchUsers}>Thử lại</Button></div>;
    if (!users.length) return <Empty description="Không tìm thấy người dùng phù hợp" />;
    return <>
      <div className="grid gap-3 md:hidden">{users.map((user) => <article key={user.id} className="rounded-2xl border border-slate-200 p-4 shadow-sm"><div className="flex items-start gap-3"><Avatar name={user.fullname || user.username} image={user.image} role={user.role} /><div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">{user.fullname || user.username}</p><p className="truncate text-sm text-slate-500">{user.email}</p><div className="mt-2">{role(user.role)}</div></div></div><p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">{(roleMeta[user.role] ?? roleMeta.STUDENT).description}</p><Button as={Link} to={`/teacher/users/${user.id}`} variant="light" size="sm" className="mt-3 w-full">Mở hồ sơ và kết quả</Button></article>)}</div>
      <div className="responsive-table-shell hidden md:block"><table className="responsive-table w-full"><thead><tr><th>Người dùng</th><th>Liên hệ</th><th>Vai trò và phạm vi</th><th>Thao tác</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><div className="flex items-center gap-3"><Avatar name={user.fullname || user.username} image={user.image} role={user.role} className="h-11 w-11 rounded-2xl text-lg" /><div><p className="font-semibold text-slate-900">{user.fullname || user.username}</p><p className="text-xs text-slate-500">@{user.username}</p></div></div></td><td className="break-all">{user.email}</td><td>{role(user.role)}<p className="mt-1 text-xs text-slate-500">{(roleMeta[user.role] ?? roleMeta.STUDENT).description}</p></td><td><Button as={Link} to={`/teacher/users/${user.id}`} variant="light" size="sm">Mở hồ sơ</Button></td></tr>)}</tbody></table></div>
    </>;
  };

  const statCards = session.role === "ADMIN" ? [
    { label: "Quản trị viên", value: counts.ADMIN, hint: "tài khoản trong hệ thống", icon: <SafetyCertificateOutlined />, accent: "from-violet-500 to-fuchsia-400", tone: "bg-violet-50 text-violet-600" },
    { label: "Giáo viên", value: counts.TEACHER, hint: "tài khoản trong hệ thống", icon: <TeamOutlined />, accent: "from-blue-500 to-cyan-400", tone: "bg-blue-50 text-blue-600" },
    { label: "Học sinh", value: counts.STUDENT, hint: "tài khoản trong hệ thống", icon: <UserOutlined />, accent: "from-emerald-500 to-teal-400", tone: "bg-emerald-50 text-emerald-600" },
  ] : [{ label: "Học sinh", value: users.length, hint: "thuộc lớp đang được phân công", icon: <UserOutlined />, accent: "from-emerald-500 to-teal-400", tone: "bg-emerald-50 text-emerald-600" }];

  return <div className="grid grid-cols-1 gap-5">
    <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-700 p-6 text-white shadow-lg sm:p-8"><p className="text-sm font-semibold uppercase tracking-[.18em] text-indigo-200">Tổ chức và phân quyền</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">{session.role === "ADMIN" ? "Người dùng trong hệ thống" : "Học sinh thuộc lớp đang dạy"}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-indigo-100">{session.role === "ADMIN" ? "Theo dõi tài khoản và vai trò tại đây. Xếp học sinh trong từng lớp học; phân công môn và lớp cho giáo viên ở thẻ Hồ sơ giáo viên." : "Danh sách đã giới hạn theo lớp được phân công. Mở hồ sơ học sinh để xem lịch sử và kết quả làm bài."}</p></section>
    <div className={`grid gap-3 ${statCards.length > 1 ? "sm:grid-cols-3" : "sm:max-w-sm"}`}>{statCards.map((item) => <StatCard key={item.label} {...item} loading={isLoading} />)}</div>
    <Tabs activeKey={params.get("tab") ?? "accounts"} destroyOnHidden onChange={(key) => setParams(key === "accounts" ? {} : { tab: key })} items={[
      { key: "accounts", label: "Tất cả người dùng", children: <Card><div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div><h3 className="text-xl font-bold text-slate-800">Danh sách người dùng</h3><p className="mt-1 text-sm text-slate-500">Tìm kiếm rồi mở hồ sơ để xem thông tin và lịch sử làm bài.</p></div><div className="grid w-full gap-2 sm:grid-cols-[minmax(240px,1fr)_190px] lg:w-auto"><Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Họ tên, tên đăng nhập hoặc email..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />{session.role === "ADMIN" && <Select size="large" aria-label="Lọc theo vai trò" value={roleFilter} onChange={(value) => { setRoleFilter(value); setCurrentPage(1); }} options={[{ value: "ALL", label: "Tất cả vai trò" }, { value: "ADMIN", label: "Quản trị viên" }, { value: "TEACHER", label: "Giáo viên" }, { value: "STUDENT", label: "Học sinh" }]} />}</div></div>{content()}{usersPage && usersPage.totalPages > 1 && <div className="mt-5 flex justify-center border-t border-slate-100 pt-5"><Pagination current={currentPage} pageSize={10} total={usersPage.totalElements} showSizeChanger={false} onChange={setCurrentPage} /></div>}</Card> },
      { key: "students", label: "Học sinh theo lớp", children: <StudentsTab /> },
      { key: "teachers", label: "Hồ sơ giáo viên", children: <Card><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-xl font-bold text-slate-800">Hồ sơ giáo viên</h3><p className="text-sm text-slate-500">Tạo tài khoản, cập nhật thông tin và phân công môn, lớp cho giáo viên.</p></div><AntButton type="primary" onClick={() => openTeacher()}>Thêm giáo viên</AntButton></div><div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]"><Input allowClear size="large" aria-label="Tìm giáo viên" prefix={<SearchOutlined />} placeholder="Tìm tên hoặc email giáo viên..." value={teacherKeyword} onChange={(event) => { setTeacherKeyword(event.target.value); setTeacherPage(1); }} /><Select size="large" aria-label="Lọc theo môn dạy" value={teacherSubject} onChange={(value) => { setTeacherSubject(value); setTeacherPage(1); }} options={[{ value: "all", label: "Tất cả môn dạy" }, { value: "none", label: "Chưa được phân công" }, ...subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))]} /></div>{!visibleTeachers.length && <Empty description={teachers.length ? "Không có giáo viên phù hợp" : "Chưa có giáo viên"} />}<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{visibleTeachers.map((teacher) => <div key={teacher.id} className="flex flex-col rounded-2xl border border-slate-200 p-4"><p className="font-bold text-slate-900">{teacher.fullName}</p><p className="mt-1 break-all text-sm text-slate-500">{teacher.email}</p><p className="text-sm text-slate-500">{teacher.phone || "Chưa có số điện thoại"}</p><div className="mt-2 flex flex-wrap gap-2">{subjectsOf(teacher.id).map(([name, count]) => <Tag key={name} color="blue" className="m-0!">{name} · {count} lớp</Tag>)}{!subjectsOf(teacher.id).length && <Tag color="orange" className="m-0!">Chưa được phân công môn</Tag>}</div><div className="mt-auto flex gap-2 pt-4"><AntButton type="primary" className="flex-1" onClick={() => setAssigning(teacher)}>Phân công</AntButton><AntButton onClick={() => openTeacher(teacher)}>Sửa</AntButton><Popconfirm title="Xóa giáo viên?" description="Tài khoản đăng nhập cũng bị xóa. Hãy gỡ phân công và chủ nhiệm trước." okText="Xóa" cancelText="Hủy" onConfirm={() => deleteTeacher(teacher)}><AntButton danger>Xóa</AntButton></Popconfirm></div></div>)}</div>{filteredTeachers.length > TEACHERS_PER_PAGE && <div className="mt-5 flex justify-center border-t border-slate-100 pt-5"><Pagination current={safeTeacherPage} pageSize={TEACHERS_PER_PAGE} total={filteredTeachers.length} showSizeChanger={false} onChange={setTeacherPage} /></div>}</Card> },
    ]} />
    {assigning && <TeacherAssignmentModal key={assigning.id} teacher={assigning} assignments={assignments} subjects={subjects} classes={classes} onClose={() => setAssigning(null)} onChanged={fetchAssignments} />}
    <Modal title={editingTeacher ? "Cập nhật giáo viên" : "Thêm giáo viên"} open={teacherModal} forceRender onCancel={() => setTeacherModal(false)} onOk={() => void saveTeacher().catch(() => undefined)} okText={editingTeacher ? "Lưu thay đổi" : "Tạo tài khoản"} cancelText="Hủy" confirmLoading={savingTeacher}><Form form={teacherForm} name="teacher" layout="vertical" className="pt-3"><Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, message: "Nhập họ tên" }]}><Input /></Form.Item><Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Nhập email hợp lệ" }]}><Input /></Form.Item><Form.Item name="phone" label="Số điện thoại"><Input /></Form.Item>{!editingTeacher && <><Form.Item name="username" label="Tên đăng nhập" rules={[{ required: true, message: "Nhập tên đăng nhập" }]}><Input /></Form.Item><Form.Item name="password" label="Mật khẩu ban đầu" rules={[{ required: true, min: 8, message: "Mật khẩu tối thiểu 8 ký tự" }]}><Input.Password /></Form.Item></>}</Form></Modal>
  </div>;
};

const UsersPage: React.FC = () => {
  const session = JSON.parse(localStorage.getItem("user") || "{}") as { role?: Role };
  return session.role === "TEACHER" ? <TeacherUsersByClass /> : <AdminUsersPage />;
};

export default UsersPage;
