import { useCallback, useEffect, useMemo, useState } from "react";
import { App, Button, Card, Empty, Grid, Input, Popconfirm, Select, Space, Table, Tag, Typography } from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Link, useSearchParams } from "react-router-dom";
import ClassMembers from "../../components/teacher/school/ClassMembers";
import SchoolClassFormModal from "../../components/teacher/school/SchoolClassFormModal";
import { PillFilter } from "../../components/ui";
import apiService from "../../services/api";
import { buildSchoolTree } from "../../services/schoolTree";
import type { EducationLevel, Grade, SchoolClass } from "../../types";

const { Title, Text } = Typography;
const levelKey = (level: EducationLevel | null) => String(level?.id ?? "none");

const SchoolClassesPage = () => {
  const { message } = App.useApp();
  const isDesktop = Grid.useBreakpoint().lg;
  const [params, setParams] = useSearchParams();
  const [levels, setLevels] = useState<EducationLevel[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [form, setForm] = useState<{ editing: SchoolClass | null } | null>(null);
  const isAdmin = (JSON.parse(localStorage.getItem("user") || "{}") as { role?: string }).role === "ADMIN";

  const loadData = useCallback(async () => {
    try {
      const [classPage, gradePage, levelList] = await Promise.all([apiService.school_classes.getList(1, 500), apiService.grades.getList(1, 100), apiService.education_levels.getList()]);
      setClasses(classPage.content); setGrades(gradePage.content); setLevels(levelList);
    } catch (error) { message.error(error instanceof Error ? error.message : "Không thể tải danh sách lớp học."); }
    finally { setLoading(false); }
  }, [message]);
  useEffect(() => { void loadData(); }, [loadData]);

  // Giáo viên chỉ thấy cấp và khối có lớp của mình; quản trị thấy cả khối chưa có lớp.
  const tree = useMemo(() => buildSchoolTree(levels, grades, classes)
    .map((node) => isAdmin ? node : { ...node, grades: node.grades.filter((item) => item.classes.length) })
    .filter((node) => node.grades.length), [classes, grades, isAdmin, levels]);
  const gradeId = Number(params.get("grade")) || null;
  const teacher = params.get("teacher") ?? "all";
  const gradeLevel = tree.find((node) => node.grades.some((item) => item.grade.id === gradeId));
  const activeLevel = gradeLevel ?? tree.find((node) => levelKey(node.level) === params.get("level"));

  const setFilter = (next: { level?: string; grade?: string; teacher?: string }) => {
    const merged = { level: activeLevel ? levelKey(activeLevel.level) : undefined, grade: gradeId ? String(gradeId) : undefined, teacher, ...next };
    setParams(Object.fromEntries(Object.entries(merged).filter(([, value]) => value && value !== "all")) as Record<string, string>, { replace: true });
  };

  const teachers = useMemo(() => Array.from(new Map(classes.filter((item) => item.homeroomTeacherId).map((item) => [String(item.homeroomTeacherId), item.homeroomTeacherName]))), [classes]);
  const filteredClasses = useMemo(() => {
    const normalized = keyword.trim().toLocaleLowerCase("vi");
    const scope = gradeId ? classes.filter((item) => item.gradeId === gradeId) : activeLevel ? activeLevel.grades.flatMap((item) => item.classes) : tree.flatMap((node) => node.grades.flatMap((item) => item.classes));
    return scope.filter((item) => (!normalized || [item.code, item.name, item.gradeName, item.homeroomTeacherName].some((value) => value?.toLocaleLowerCase("vi").includes(normalized)))
      && (teacher === "all" || (teacher === "unassigned" ? !item.homeroomTeacherId : String(item.homeroomTeacherId) === teacher)));
  }, [activeLevel, classes, gradeId, keyword, teacher, tree]);

  const remove = async (id: number) => {
    try { await apiService.school_classes.delete(id); message.success("Đã xóa lớp học."); await loadData(); }
    catch (error) { message.error(error instanceof Error ? error.message : "Không thể xóa lớp học đang có dữ liệu liên quan."); }
  };

  const columns = [
    { title: "Mã lớp", dataIndex: "code", key: "code", responsive: ["sm" as const], render: (value: string, item: SchoolClass) => <Link to={`/teacher/classes/${item.id}`}><Tag color="blue">{value}</Tag></Link> },
    { title: "Tên lớp", dataIndex: "name", key: "name", render: (value: string, item: SchoolClass) => <Link className="font-bold text-blue-600! hover:text-blue-800!" to={`/teacher/classes/${item.id}`}>{value}</Link> },
    { title: "Khối", dataIndex: "gradeName", key: "gradeName", responsive: ["md" as const] },
    { title: "Sĩ số", dataIndex: "studentCount", key: "studentCount", width: 80, responsive: ["sm" as const], render: (value?: number) => value ?? 0 },
    { title: "Giáo viên chủ nhiệm", dataIndex: "homeroomTeacherName", key: "homeroomTeacherName", responsive: ["lg" as const], render: (value: string) => value || <span className="text-amber-700">Chưa phân công</span> },
    { title: "Chi tiết", key: "open", width: 110, responsive: ["md" as const], render: (_: unknown, item: SchoolClass) => <Link className="font-semibold text-blue-600! hover:text-blue-800!" to={`/teacher/classes/${item.id}`}>Mở lớp →</Link> },
    {
      title: "Thao tác", key: "actions", width: isDesktop ? 150 : 84,
      render: (_: unknown, item: SchoolClass) => <Space size={0}>
        <Button type="text" icon={isDesktop ? undefined : <EditOutlined />} aria-label={`Sửa lớp ${item.name}`} onClick={() => setForm({ editing: item })}>{isDesktop && "Sửa"}</Button>
        <Popconfirm title="Xóa lớp học này?" description="Lớp đang có học sinh, phân công hoặc đề kiểm tra sẽ không xóa được." okText="Xóa" cancelText="Hủy" onConfirm={() => remove(item.id)}>
          <Button type="text" danger icon={isDesktop ? undefined : <DeleteOutlined />} aria-label={`Xóa lớp ${item.name}`}>{isDesktop && "Xóa"}</Button>
        </Popconfirm>
      </Space>,
    },
  ];

  return <div className="grid grid-cols-1 gap-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Title level={2} className="mb-1! font-bold!">Lớp học</Title>
        <Text type="secondary">{isAdmin ? "Quản lý lớp thực tế, khối lớp và giáo viên chủ nhiệm." : "Các lớp bạn chủ nhiệm hoặc được phân công giảng dạy."}</Text>
      </div>
      {isAdmin && <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => setForm({ editing: null })}>Thêm lớp học</Button>}
    </div>

    {tree.length > 0 && <section className="grid gap-2">
      <PillFilter label="Chọn cấp học" value={activeLevel ? levelKey(activeLevel.level) : "all"} onChange={(value) => setFilter({ level: value, grade: undefined })}
        options={[{ value: "all", label: "Tất cả cấp học", count: classes.length }, ...tree.map((node) => ({ value: levelKey(node.level), label: node.name, count: node.classCount }))]} />
      {activeLevel && <PillFilter label="Chọn khối lớp" value={gradeId ? String(gradeId) : "all"} onChange={(value) => setFilter({ grade: value })}
        options={[{ value: "all", label: "Mọi khối", count: activeLevel.classCount }, ...activeLevel.grades.map((item) => ({ value: String(item.grade.id), label: item.grade.gradeName ?? `Khối ${item.grade.id}`, count: item.classes.length }))]} />}
    </section>}

    <Card className="min-w-0">
      <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(260px,1fr)_220px_260px]">
        <Input allowClear size="large" prefix={<SearchOutlined />} placeholder="Tìm mã lớp, tên lớp hoặc giáo viên..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        <Select size="large" aria-label="Lọc theo khối lớp" value={gradeId ? String(gradeId) : "all"} onChange={(value) => setFilter({ grade: value, level: undefined })} options={[{ value: "all", label: "Tất cả khối lớp" }, ...tree.flatMap((node) => node.grades.map((item) => ({ value: String(item.grade.id), label: item.grade.gradeName || `Khối ${item.grade.id}` })))]} />
        <Select size="large" aria-label="Lọc theo giáo viên chủ nhiệm" showSearch optionFilterProp="label" value={teacher} onChange={(value) => setFilter({ teacher: value })} options={[{ value: "all", label: "Tất cả giáo viên chủ nhiệm" }, { value: "unassigned", label: "Chưa phân công chủ nhiệm" }, ...teachers.map(([id, name]) => ({ value: id, label: name }))]} />
      </div>
      <p className="mb-3 text-xs text-slate-500">Hiển thị {filteredClasses.length}/{classes.length} lớp học</p>
      <div className="responsive-table-shell">
        <Table<SchoolClass> rowKey="id" loading={loading} columns={columns.filter((column) => isAdmin || column.key !== "actions")} dataSource={filteredClasses}
          expandable={{ expandedRowRender: (item) => <ClassMembers schoolClass={item} isAdmin={isAdmin} onChanged={() => void loadData()} />, rowExpandable: () => true }}
          pagination={{ pageSize: 10, showSizeChanger: false, hideOnSinglePage: true }} locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={classes.length ? "Không có lớp phù hợp" : "Chưa có lớp học nào"} /> }} />
      </div>
    </Card>

    <SchoolClassFormModal open={Boolean(form)} editing={form?.editing ?? null} defaultGradeId={gradeId ?? undefined} grades={grades} onClose={() => setForm(null)} onSaved={loadData} />
  </div>;
};

export default SchoolClassesPage;
