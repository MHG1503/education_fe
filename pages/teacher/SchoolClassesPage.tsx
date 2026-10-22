import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Empty, Form, Input, Modal, Popconfirm, Select, Space, Table, Tag, Typography, message } from "antd";
import { BookOutlined, DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined, TeamOutlined, UserAddOutlined } from "@ant-design/icons";
import apiService from "../../services/api";
import { Link } from "react-router-dom";
import type { Grade, SaveSchoolClassRequest, SaveStudentRequest, SchoolClass, Student, Subject, Teacher, TeachingAssignment, UserProfile } from "../../types";

const { Title, Text } = Typography;

const SchoolClassesPage = () => {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [accounts, setAccounts] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [gradeFilter, setGradeFilter] = useState<number | "all">("all");
  const [teacherFilter, setTeacherFilter] = useState<number | "all" | "unassigned">("all");
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [open, setOpen] = useState(false);
  const [studentPickerClass, setStudentPickerClass] = useState<SchoolClass | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [studentLookupCode, setStudentLookupCode] = useState("");
  const [lookupStudent, setLookupStudent] = useState<Student | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [studentFormClass, setStudentFormClass] = useState<SchoolClass | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [assignmentClass, setAssignmentClass] = useState<SchoolClass | null>(null);
  const [form] = Form.useForm<SaveSchoolClassRequest>();
  const [studentForm] = Form.useForm<SaveStudentRequest>();
  const [assignmentForm] = Form.useForm<{ teacherId: number; subjectId: number }>();
  const session = JSON.parse(localStorage.getItem("user") || "{}") as { role?: string };
  const isAdmin = session.role === "ADMIN";

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [classPage, gradePage, teacherPage, studentPage, subjectPage, accountPage] = await Promise.all([
        apiService.school_classes.getList(1, 100),
        apiService.grades.getList(1, 100),
        apiService.teachers.getList(1, 100),
        apiService.students.getList({ pageSize: 500 }),
        apiService.subjects.getList(0, 100),
        apiService.user.getList({ pageNum: 1, pageSize: 500 }),
      ]);
      setClasses(classPage.content);
      setGrades(gradePage.content);
      setTeachers(teacherPage.content);
      setStudents(studentPage.content);
      setSubjects(subjectPage.content);
      setAccounts(accountPage.content);
      const assignmentGroups = await Promise.all(classPage.content.map((item) => apiService.teaching_assignments.getByClass(item.id)));
      setAssignments(assignmentGroups.flat());
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể tải danh sách lớp học.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const filteredClasses = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    return classes.filter((item) => {
      const matchesKeyword = !normalized || [item.code, item.name, item.gradeName, item.homeroomTeacherName].some((value) => value?.toLocaleLowerCase("vi").includes(normalized));
      const matchesGrade = gradeFilter === "all" || item.gradeId === gradeFilter;
      const matchesTeacher = teacherFilter === "all" || (teacherFilter === "unassigned" ? !item.homeroomTeacherId : item.homeroomTeacherId === teacherFilter);
      return matchesKeyword && matchesGrade && matchesTeacher;
    });
  }, [classes, gradeFilter, keyword, teacherFilter]);

  const showForm = (item?: SchoolClass) => {
    setEditing(item ?? null);
    form.setFieldsValue(item ? {
      id: item.id,
      code: item.code,
      name: item.name,
      gradeId: item.gradeId,
      teacherId: item.homeroomTeacherId,
    } : { code: "", name: "" });
    setOpen(true);
  };

  const save = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      await apiService.school_classes.save({ ...values, id: editing?.id });
      message.success(editing ? "Đã cập nhật lớp học." : "Đã tạo lớp học.");
      setOpen(false);
      await loadData();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể lưu lớp học.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await apiService.school_classes.delete(id);
      message.success("Đã xóa lớp học.");
      await loadData();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể xóa lớp học đang có dữ liệu liên quan.");
    }
  };

  const assignStudents = async () => {
    if (!studentPickerClass || !selectedStudentIds.length) return;
    setSaving(true);
    try {
      await apiService.students.assignManyToClass(studentPickerClass.id, selectedStudentIds);
      message.success(`Đã thêm ${selectedStudentIds.length} học sinh vào ${studentPickerClass.code}.`);
      setStudentPickerClass(null);
      setSelectedStudentIds([]);
      await loadData();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể thêm học sinh vào lớp.");
    } finally { setSaving(false); }
  };

  const lookupStudentByCode = async () => {
    if (!studentLookupCode.trim()) {
      message.warning("Nhập mã học sinh cần tìm.");
      return;
    }
    setLookupLoading(true);
    setLookupStudent(null);
    setSelectedStudentIds([]);
    try {
      const student = await apiService.students.lookupByCode(studentLookupCode);
      setLookupStudent(student);
      if (student.classId === studentPickerClass?.id) {
        message.info("Học sinh đã thuộc lớp này.");
      } else if (!student.classId || isAdmin) {
        setSelectedStudentIds([student.id]);
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không tìm thấy học sinh với mã này.");
    } finally {
      setLookupLoading(false);
    }
  };

  const openStudentForm = (schoolClass: SchoolClass, student?: Student) => {
    setStudentFormClass(schoolClass);
    setEditingStudent(student ?? null);
    studentForm.setFieldsValue(student ? {
      id: student.id, classId: schoolClass.id, fullName: student.fullName,
      gender: student.gender || undefined,
      dob: student.dob ? student.dob.split("-").reverse().join("-") : undefined,
      phone: student.phone || undefined, parentPhone: student.parentPhone || undefined,
    } : { classId: schoolClass.id, fullName: "" });
  };

  const saveStudent = async () => {
    if (!studentFormClass) return;
    const values = await studentForm.validateFields();
    setSaving(true);
    try {
      await apiService.students.save({ ...values, id: editingStudent?.id, classId: studentFormClass.id });
      message.success(editingStudent ? "Đã cập nhật học sinh." : "Đã thêm học sinh vào lớp.");
      setStudentFormClass(null); setEditingStudent(null); await loadData();
    } catch (error) { message.error(error instanceof Error ? error.message : "Không thể lưu học sinh."); }
    finally { setSaving(false); }
  };

  const removeStudent = async (schoolClass: SchoolClass, student: Student) => {
    try { await apiService.students.removeFromClass(schoolClass.id, student.id); message.success(`Đã đưa ${student.fullName} khỏi lớp.`); await loadData(); }
    catch (error) { message.error(error instanceof Error ? error.message : "Không thể đưa học sinh khỏi lớp."); }
  };

  const createAssignment = async () => {
    if (!assignmentClass) return;
    const values = await assignmentForm.validateFields();
    setSaving(true);
    try { await apiService.teaching_assignments.create(values.teacherId, values.subjectId, assignmentClass.id); message.success("Đã phân công giảng dạy."); setAssignmentClass(null); await loadData(); }
    catch (error) { message.error(error instanceof Error ? error.message : "Không thể phân công giảng dạy."); }
    finally { setSaving(false); }
  };

  const removeAssignment = async (assignment: TeachingAssignment) => {
    try { await apiService.teaching_assignments.delete(assignment.teacherId, assignment.subjectId, assignment.classId); message.success("Đã gỡ phân công."); await loadData(); }
    catch (error) { message.error(error instanceof Error ? error.message : "Không thể gỡ phân công."); }
  };

  const expandedRow = (item: SchoolClass) => {
    const classStudents = students.filter((student) => student.classId === item.id);
    const classAssignments = assignments.filter((assignment) => assignment.classId === item.id);
    return <div className="grid gap-4 p-2 lg:grid-cols-2">
      <Card size="small" title={<Space><TeamOutlined />Học sinh <Tag>{classStudents.length}</Tag></Space>}
        extra={<Space wrap><Button size="small" icon={<PlusOutlined />} onClick={() => openStudentForm(item)}>Tạo hồ sơ</Button><Button size="small" icon={<UserAddOutlined />} onClick={() => { setStudentPickerClass(item); setSelectedStudentIds([]); setLookupStudent(null); setStudentLookupCode(""); }}>Thêm bằng mã HS</Button></Space>}>
        {classStudents.length ? <div className="grid gap-2 sm:grid-cols-2">
          {classStudents.map((student) => <div key={student.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <div className="min-w-0"><Text strong>{student.code} - {student.fullName}</Text><div><Text type="secondary">{student.gender || "Chưa cập nhật"}</Text></div></div><Space size={0}><Button type="text" icon={<EditOutlined />} aria-label="Sửa học sinh" onClick={() => openStudentForm(item, student)} /><Popconfirm title="Đưa học sinh khỏi lớp?" okText="Đưa khỏi lớp" cancelText="Hủy" onConfirm={() => removeStudent(item, student)}><Button type="text" danger icon={<DeleteOutlined />} aria-label="Đưa khỏi lớp" /></Popconfirm></Space>
          </div>)}
        </div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Lớp chưa có học sinh" />}
      </Card>
      <Card size="small" title={<Space><BookOutlined />Môn học & giáo viên <Tag>{classAssignments.length}</Tag></Space>} extra={isAdmin && <Button size="small" icon={<PlusOutlined />} onClick={() => { assignmentForm.resetFields(); setAssignmentClass(item); }}>Phân công</Button>}>
        {classAssignments.length ? <div className="space-y-2">{classAssignments.map((assignment) =>
          <div key={assignment.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
            <Tag color="blue">{assignment.subjectName}</Tag><Text className="flex-1">{assignment.teacherName}</Text>{isAdmin && <Popconfirm title="Gỡ phân công này?" okText="Gỡ" cancelText="Hủy" onConfirm={() => removeAssignment(assignment)}><Button type="text" danger icon={<DeleteOutlined />} aria-label="Gỡ phân công" /></Popconfirm>}
          </div>)}</div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa phân công giảng dạy" />}
      </Card>
    </div>;
  };

  const columns = [
    { title: "Mã lớp", dataIndex: "code", key: "code", render: (value: string, item: SchoolClass) => <Link to={`/teacher/classes/${item.id}`}><Tag color="blue">{value}</Tag></Link> },
    { title: "Tên lớp", dataIndex: "name", key: "name", render: (value: string, item: SchoolClass) => <Link className="font-bold text-slate-900 hover:text-blue-600" to={`/teacher/classes/${item.id}`}>{value}</Link> },
    { title: "Khối", dataIndex: "gradeName", key: "gradeName" },
    { title: "Giáo viên chủ nhiệm", dataIndex: "homeroomTeacherName", key: "homeroomTeacherName", render: (value: string) => value || "Chưa phân công" },
    { title: "Chi tiết", key: "open", width: 110, render: (_: unknown, item: SchoolClass) => <Link className="font-semibold text-blue-600 hover:text-blue-800" to={`/teacher/classes/${item.id}`}>Mở lớp →</Link> },
    {
      title: "Thao tác", key: "actions", width: 150, fixed: "right" as const,
      render: (_: unknown, item: SchoolClass) => <Space>
        <Button type="text" icon={<EditOutlined />} onClick={() => showForm(item)}>Sửa</Button>
        <Popconfirm title="Xóa lớp học này?" description="Thao tác có thể bị chặn nếu lớp đang có học sinh." okText="Xóa" cancelText="Hủy" onConfirm={() => remove(item.id)}>
          <Button type="text" danger>Xóa</Button>
        </Popconfirm>
      </Space>,
    },
  ];

  return <div className="min-w-0 space-y-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Title level={2} className="!mb-1">Lớp học</Title>
        <Text type="secondary">Quản lý lớp thực tế, khối lớp và giáo viên chủ nhiệm.</Text>
      </div>
      {isAdmin && <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => showForm()}>Thêm lớp học</Button>}
    </div>

    <Card className="min-w-0">
      <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(260px,1fr)_220px_260px]">
        <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm mã lớp, tên lớp hoặc giáo viên..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        <Select size="large" value={gradeFilter} onChange={setGradeFilter} options={[{ value: "all", label: "Tất cả khối lớp" }, ...grades.map((grade) => ({ value: grade.id, label: grade.gradeName || `Khối ${grade.id}` }))]} />
        <Select size="large" value={teacherFilter} onChange={setTeacherFilter} options={[{ value: "all", label: "Tất cả giáo viên chủ nhiệm" }, { value: "unassigned", label: "Chưa phân công chủ nhiệm" }, ...teachers.map((teacher) => ({ value: teacher.id, label: teacher.fullName }))]} />
      </div>
      <p className="mb-3 text-xs text-slate-500">Hiển thị {filteredClasses.length}/{classes.length} lớp học</p>
      <div className="responsive-table-shell">
        <Table<SchoolClass> rowKey="id" loading={loading} columns={columns.filter((column) => isAdmin || column.key !== "actions")} dataSource={filteredClasses} expandable={{ expandedRowRender: expandedRow, rowExpandable: () => true }} scroll={{ x: 760 }} pagination={{ pageSize: 10, showSizeChanger: false }} locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có lớp học nào" /> }} />
      </div>
    </Card>

    <Modal title={<Space><TeamOutlined /><span>{editing ? "Cập nhật lớp học" : "Thêm lớp học"}</span></Space>} open={open} onCancel={() => setOpen(false)} onOk={() => void save()} confirmLoading={saving} okText={editing ? "Lưu thay đổi" : "Tạo lớp"} cancelText="Hủy" destroyOnHidden width={620} centered styles={{ body: { maxHeight: "calc(100dvh - 220px)", overflowY: "auto" } }}>
      <Form form={form} layout="vertical" requiredMark="optional" className="pt-3">
        <div className="mb-4 rounded-xl bg-blue-50 p-3 text-sm leading-6 text-blue-800">Lớp học thuộc một khối lớp. Giáo viên chủ nhiệm có thể chọn ngay hoặc phân công sau.</div>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Form.Item label="Mã lớp" name="code" rules={[{ required: true, message: "Nhập mã lớp" }, { max: 50 }]}><Input placeholder="Ví dụ: 10A1" /></Form.Item>
          <Form.Item label="Tên lớp" name="name" rules={[{ required: true, message: "Nhập tên lớp" }]}><Input placeholder="Ví dụ: Lớp 10A1" /></Form.Item>
        </div>
        <Form.Item label="Khối lớp" name="gradeId" rules={[{ required: true, message: "Chọn khối lớp" }]}>
          <Select size="large" showSearch optionFilterProp="label" placeholder={grades.length ? "Chọn khối" : "Chưa có khối lớp — hãy tạo khối trước"} disabled={!grades.length} options={grades.map((item) => ({ value: item.id, label: item.gradeName || `Khối ${item.id}` }))} />
        </Form.Item>
        <Form.Item label="Giáo viên chủ nhiệm (không bắt buộc)" name="teacherId" extra="Bạn có thể phân công hoặc thay đổi giáo viên sau.">
          <Select size="large" allowClear showSearch optionFilterProp="label" placeholder={teachers.length ? "Chọn giáo viên" : "Chưa có giáo viên để phân công"} disabled={!teachers.length} options={teachers.map((item) => ({ value: item.id, label: `${item.fullName} — ${item.email}` }))} />
        </Form.Item>
      </Form>
    </Modal>

    <Modal title={`Thêm học sinh vào ${studentPickerClass?.code || "lớp"}`} open={Boolean(studentPickerClass)} onCancel={() => { setStudentPickerClass(null); setLookupStudent(null); }} onOk={() => void assignStudents()} okText="Xác nhận thêm vào lớp" cancelText="Hủy" confirmLoading={saving} okButtonProps={{ disabled: !selectedStudentIds.length }}>
      <Alert className="mb-4" showIcon type="info" message="Nhập đúng mã do học sinh cung cấp" description="Hệ thống chỉ tra cứu theo mã học sinh đầy đủ để bảo vệ thông tin. Học sinh không thể tự tham gia lớp." />
      <Input.Search value={studentLookupCode} onChange={(event) => setStudentLookupCode(event.target.value.toUpperCase())} onSearch={() => void lookupStudentByCode()} loading={lookupLoading} size="large" enterButton="Tìm học sinh" placeholder="Ví dụ: HS202600123" maxLength={50} />
      {lookupStudent && <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-600 text-lg font-black text-white">{lookupStudent.fullName.charAt(0).toLocaleUpperCase("vi")}</span><div className="min-w-0"><p className="font-black text-slate-900">{lookupStudent.fullName}</p><p className="font-mono text-sm font-bold text-blue-700">{lookupStudent.code}</p></div></div>
        <div className="mt-3 border-t border-slate-200 pt-3 text-sm text-slate-600">{lookupStudent.classId ? <span>Hiện thuộc: <strong>{lookupStudent.classCode} · {lookupStudent.className}</strong></span> : <span className="font-semibold text-emerald-700">Chưa thuộc lớp nào · Có thể thêm vào lớp</span>}</div>
        {lookupStudent.classId && lookupStudent.classId !== studentPickerClass?.id && !isAdmin && <Alert className="mt-3" showIcon type="warning" message="Học sinh đang thuộc lớp khác" description="Giáo viên không thể tự chuyển lớp. Hãy liên hệ quản trị viên." />}
      </div>}
    </Modal>

    <Modal title={editingStudent ? `Cập nhật ${editingStudent.code}` : `Tạo hồ sơ học sinh cho ${studentFormClass?.code || "lớp"}`} open={Boolean(studentFormClass)} onCancel={() => { setStudentFormClass(null); setEditingStudent(null); }} onOk={() => void saveStudent()} okText={editingStudent ? "Lưu thay đổi" : "Thêm học sinh"} cancelText="Hủy" confirmLoading={saving} width={680}>
      <Form form={studentForm} layout="vertical" className="pt-3" requiredMark="optional">
        {!editingStudent && <Form.Item name="userId" label="Tài khoản học sinh" rules={[{ required: true, message: "Chọn tài khoản học sinh" }]} extra="Danh sách được lấy trực tiếp từ dữ liệu tài khoản trong hệ thống."><Select showSearch optionFilterProp="label" placeholder="Tìm theo tên, username hoặc email" options={accounts.filter((account) => account.role === "STUDENT").map((account) => ({ value: account.id, label: `${account.fullname || account.username} — ${account.username} · ${account.email}` }))} /></Form.Item>}
        <div className="grid gap-x-4 sm:grid-cols-2"><Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, message: "Nhập họ tên học sinh" }]}><Input /></Form.Item><Form.Item name="gender" label="Giới tính"><Select allowClear options={[{ value: "Nam", label: "Nam" }, { value: "Nữ", label: "Nữ" }, { value: "Khác", label: "Khác" }]} /></Form.Item><Form.Item name="dob" label="Ngày sinh" extra="Định dạng ngày-tháng-năm"><Input placeholder="31-12-2010" /></Form.Item><Form.Item name="phone" label="Số điện thoại"><Input /></Form.Item></div>
        <Form.Item name="parentPhone" label="Số điện thoại phụ huynh"><Input /></Form.Item>
      </Form>
    </Modal>

    <Modal title={`Phân công giảng dạy · ${assignmentClass?.code || "lớp"}`} open={Boolean(assignmentClass)} onCancel={() => setAssignmentClass(null)} onOk={() => void createAssignment()} okText="Phân công" cancelText="Hủy" confirmLoading={saving}>
      <Form form={assignmentForm} layout="vertical" className="pt-3"><Form.Item name="teacherId" label="Giáo viên" rules={[{ required: true, message: "Chọn giáo viên" }]}><Select showSearch optionFilterProp="label" placeholder="Tìm giáo viên từ database" options={teachers.map((teacher) => ({ value: teacher.id, label: `${teacher.fullName} — ${teacher.email}` }))} /></Form.Item><Form.Item name="subjectId" label="Môn giảng dạy" rules={[{ required: true, message: "Chọn môn học" }]}><Select showSearch optionFilterProp="label" placeholder="Tìm môn học từ database" options={subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))} /></Form.Item></Form>
    </Modal>
  </div>;
};

export default SchoolClassesPage;
