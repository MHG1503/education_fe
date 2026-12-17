import { useCallback, useEffect, useMemo, useState } from "react";
import { SearchOutlined, TeamOutlined } from "@ant-design/icons";
import { Alert, App, Button, Cascader, Checkbox, Input, Modal, Segmented } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import Avatar from "../../Avatar";
import { EmptyState, Panel } from "../../ui";
import apiService from "../../../services/api";
import { buildSchoolTree, toClassOptions, type LevelNode } from "../../../services/schoolTree";
import type { PagedResponse, Student } from "../../../types";
import { ListState, Pager } from "./ListParts";
import { PAGE_SIZE, useDebounced } from "./listing";

const ClassChooser = ({ tree, onChoose }: { tree: LevelNode[]; onChoose: (classId: string) => void }) => {
  const levels = tree.filter((node) => node.classCount > 0);
  if (!levels.length) return <EmptyState title="Chưa có lớp nào" hint="Tạo cấp, khối và lớp trước, rồi xếp học sinh vào lớp." />;
  return <div className="grid gap-6">
    <p className="text-sm text-slate-500">Chọn một lớp để xem học sinh, hoặc tìm theo tên ở ô phía trên.</p>
    {levels.map((node) => <div key={node.name}>
      <h3 className="mb-1 font-bold text-slate-900">{node.name} <span className="text-sm font-normal text-slate-500">{node.studentCount} học sinh</span></h3>
      {node.grades.filter((item) => item.classes.length).map((item) => <div key={item.grade.id} className="grid gap-2 border-t border-slate-100 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center">
        <span className="inline-flex items-center gap-2.5 font-semibold text-slate-700"><span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-sky-100 text-sky-600"><TeamOutlined /></span>{item.grade.gradeName}</span>
        <span className="flex flex-wrap gap-2">{item.classes.map((schoolClass) => <button key={schoolClass.id} type="button" onClick={() => onChoose(String(schoolClass.id))} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-900 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">{schoolClass.code}<span className="font-normal text-slate-600">{schoolClass.studentCount ?? 0} học sinh</span></button>)}</span>
      </div>)}
    </div>)}
  </div>;
};

/** Học sinh theo cấp → khối → lớp; chọn nhiều em để xếp hoặc chuyển lớp một lần. */
const StudentsTab = () => {
  const { message } = App.useApp();
  const [params, setParams] = useSearchParams();
  const classParam = params.get("class");
  const unassigned = classParam === "none";
  const [tree, setTree] = useState<LevelNode[] | null>(null);
  const options = useMemo(() => toClassOptions(tree ?? []), [tree]);
  const [data, setData] = useState<PagedResponse<Student> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const search = useDebounced(keyword);
  const [page, setPage] = useState(1);
  // Chưa chọn lớp và chưa tìm thì mời chọn lớp, không đổ toàn bộ học sinh ra.
  const choosing = !classParam && !search;
  const [picked, setPicked] = useState<Student[]>([]);
  const [moving, setMoving] = useState(false);
  const [target, setTarget] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const loadTree = useCallback(() => Promise.all([apiService.education_levels.getList(), apiService.grades.getList(1, 100), apiService.school_classes.getList(1, 500)])
      .then(([levels, grades, classes]) => setTree(buildSchoolTree(levels, grades.content, classes.content)))
      .catch((err: unknown) => { setTree([]); message.error(err instanceof Error ? err.message : "Không tải được danh sách lớp."); }), [message]);
  useEffect(() => { void loadTree(); }, [loadTree]);

  const load = useCallback(async () => {
    if (choosing) return;
    setLoading(true);
    try {
      setData(await apiService.students.getList({ keyword: search, unassigned, classId: classParam && !unassigned ? Number(classParam) : undefined, pageNum: page - 1, pageSize: PAGE_SIZE }));
      setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : "Không thể tải học sinh."); }
    finally { setLoading(false); }
  }, [choosing, classParam, page, search, unassigned]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(1); }, [search]);

  const setClass = (value?: string) => { setPage(1); setPicked([]); setParams({ tab: "students", ...(value ? { class: value } : {}) }, { replace: true }); };
  const path = useMemo(() => {
    for (const level of options) for (const grade of level.children) if (grade.children.some((item) => item.value === classParam)) return [level.value, grade.value, classParam!];
    return undefined;
  }, [classParam, options]);

  const openMove = (students: Student[]) => { setPicked(students); setTarget([]); setMoving(true); };
  const move = async () => {
    setSaving(true);
    try {
      await apiService.students.assignManyToClass(Number(target[2]), picked.map((student) => student.id));
      message.success(`Đã xếp lớp cho ${picked.length} học sinh.`);
      setMoving(false); setPicked([]);
      void loadTree(); // sĩ số từng lớp vừa đổi
      if (page === 1) await load(); else setPage(1);
    } catch (err) { message.error(err instanceof Error ? err.message : "Không thể xếp lớp."); }
    finally { setSaving(false); }
  };
  const toggle = (student: Student, checked: boolean) => setPicked((current) => checked ? [...current, student] : current.filter((item) => item.id !== student.id));

  return <Panel title="Học sinh theo lớp" description="Chọn lớp để xem học sinh, hoặc lọc các em chưa xếp lớp để xếp một lần.">
    <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 lg:grid-cols-[minmax(0,1fr)_auto_280px]">
      <Input allowClear aria-label="Tìm học sinh" prefix={<SearchOutlined />} placeholder="Tìm tên, mã học sinh hoặc số điện thoại" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      <Segmented aria-label="Lọc theo tình trạng lớp" value={unassigned ? "none" : "all"} onChange={(value) => setClass(value === "none" ? "none" : undefined)} options={[{ value: "all", label: "Theo lớp" }, { value: "none", label: "Chưa xếp lớp" }]} />
      <Cascader className="w-full!" aria-label="Chọn lớp theo cấp và khối" options={options} value={path} placeholder="Chọn cấp, khối, lớp" allowClear showSearch displayRender={(labels) => labels[labels.length - 1]} onChange={(value) => setClass(value ? String(value[2]) : undefined)} />
    </div>
    {picked.length > 0 && !moving && <div className="flex flex-wrap items-center justify-between gap-3 mb-4 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-2.5"><span className="text-sm font-semibold text-blue-900">Đã chọn {picked.length} học sinh</span><span className="flex gap-2"><Button onClick={() => setPicked([])}>Bỏ chọn</Button><Button type="primary" onClick={() => openMove(picked)}>Xếp lớp</Button></span></div>}
    {choosing ? tree === null ? <ListState loading error={null} onRetry={() => void load()} /> : <ClassChooser tree={tree} onChoose={setClass} /> : <>
    <ListState loading={loading} error={error} onRetry={() => void load()} />
    {!loading && !error && (data?.content.length ? <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">{data.content.map((student) => <article key={student.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/40">
      <Checkbox aria-label={`Chọn ${student.fullName}`} checked={picked.some((item) => item.id === student.id)} onChange={(event) => toggle(student, event.target.checked)} />
      <Avatar name={student.fullName} className="h-11 w-11 rounded-2xl text-base" />
      <span className="min-w-0 flex-1">
        {student.userId ? <Link to={`/teacher/users/${student.userId}`} className="block truncate font-semibold text-slate-900! hover:text-blue-700!">{student.fullName}</Link> : <span className="block truncate font-semibold text-slate-900">{student.fullName}</span>}
        <span className="block truncate text-sm text-slate-500">{student.code}{student.phone && ` · ${student.phone}`}</span>
      </span>
      {student.classId
        ? <Link to={`/teacher/classes/${student.classId}`} aria-label={`Mở lớp ${student.classCode}`} className="inline-flex min-h-8 shrink-0 items-center rounded-lg bg-slate-100 px-2.5 text-sm font-semibold text-slate-700! hover:bg-blue-50 hover:text-blue-700!">{student.classCode}</Link>
        : <Button size="small" onClick={() => openMove([student])}>Xếp lớp</Button>}
    </article>)}</div> : <EmptyState title={search || classParam ? "Không có học sinh phù hợp" : "Chưa có học sinh"} hint={unassigned && !search ? "Mọi học sinh đều đã có lớp." : undefined} />)}
    {!loading && !error && <Pager page={page} total={data?.totalElements ?? 0} onChange={setPage} />}
    </>}
    <Modal title={`Xếp lớp cho ${picked.length} học sinh`} open={moving} onCancel={() => setMoving(false)} onOk={() => void move()} okText="Xếp lớp" cancelText="Hủy" confirmLoading={saving} okButtonProps={{ disabled: target.length !== 3 }}>
      <p className="mb-3 text-sm text-slate-600">{picked.slice(0, 5).map((student) => student.fullName).join(", ")}{picked.length > 5 && ` và ${picked.length - 5} học sinh khác`}</p>
      <Cascader className="w-full!" aria-label="Lớp chuyển đến" options={options} value={target} onChange={(value) => setTarget((value as string[] | undefined) ?? [])} placeholder="Chọn cấp, khối rồi lớp" showSearch />
      {picked.some((student) => student.classId) && <Alert className="mt-3!" showIcon type="warning" message="Có học sinh đang ở lớp khác và sẽ được chuyển sang lớp mới." />}
    </Modal>
  </Panel>;
};

export default StudentsTab;
