import { useCallback, useEffect, useState } from "react";
import { BookOutlined, DeleteOutlined, EditOutlined, PlusOutlined, TeamOutlined, UserAddOutlined } from "@ant-design/icons";
import { Alert, App, Button, Card, Empty, Popconfirm, Skeleton, Space, Tag, Typography } from "antd";
import apiService from "../../../services/api";
import type { SchoolClass, Student, TeachingAssignment } from "../../../types";
import AddStudentsModal from "./AddStudentsModal";
import AssignmentModal from "./AssignmentModal";
import StudentFormModal from "./StudentFormModal";

const { Text } = Typography;

/** Học sinh và phân công của một lớp, chỉ tải khi mở dòng lớp trong danh sách. */
const ClassMembers = ({ schoolClass, isAdmin, onChanged }: { schoolClass: SchoolClass; isAdmin: boolean; onChanged: () => void }) => {
  const { message } = App.useApp();
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [studentForm, setStudentForm] = useState<{ editing: Student | null } | null>(null);
  const classId = schoolClass.id;

  const load = useCallback(async () => {
    try {
      const [studentPage, classAssignments] = await Promise.all([
        apiService.students.getList({ classId, pageSize: 500 }),
        apiService.teaching_assignments.getByClass(classId),
      ]);
      setStudents([...studentPage.content].sort((a, b) => a.code.localeCompare(b.code)));
      setAssignments(classAssignments); setError(null);
    } catch (err) { setError(err instanceof Error ? err.message : "Không thể tải dữ liệu của lớp."); }
    finally { setLoading(false); }
  }, [classId]);
  useEffect(() => { void load(); }, [load]);

  const saved = async () => { await load(); onChanged(); };
  const run = async (action: () => Promise<void>, done: string) => {
    try { await action(); message.success(done); await saved(); }
    catch (err) { message.error(err instanceof Error ? err.message : "Không thực hiện được."); }
  };

  if (loading) return <Skeleton active paragraph={{ rows: 3 }} />;
  if (error) return <Alert showIcon type="error" message="Không tải được dữ liệu của lớp" description={error} action={<Button onClick={() => void load()}>Thử lại</Button>} />;

  return <div className="grid gap-4 p-2 lg:grid-cols-2">
    <Card size="small" title={<Space><TeamOutlined />Học sinh <Tag>{students.length}</Tag></Space>}
      extra={<Space wrap><Button size="small" icon={<PlusOutlined />} onClick={() => setStudentForm({ editing: null })}>Tạo hồ sơ</Button><Button size="small" icon={<UserAddOutlined />} onClick={() => setAddOpen(true)}>Thêm học sinh</Button></Space>}>
      {students.length ? <div className="grid max-h-96 gap-2 overflow-y-auto sm:grid-cols-2">
        {students.map((student) => <div key={student.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
          <div className="min-w-0"><Text strong>{student.code} - {student.fullName}</Text><div><Text type="secondary">{student.gender || "Chưa cập nhật"}</Text></div></div>
          <Space size={0}><Button type="text" icon={<EditOutlined />} aria-label={`Sửa hồ sơ ${student.fullName}`} onClick={() => setStudentForm({ editing: student })} /><Popconfirm title="Đưa học sinh khỏi lớp?" okText="Đưa khỏi lớp" cancelText="Hủy" onConfirm={() => run(() => apiService.students.removeFromClass(classId, student.id), `Đã đưa ${student.fullName} khỏi lớp.`)}><Button type="text" danger icon={<DeleteOutlined />} aria-label={`Đưa ${student.fullName} khỏi lớp`} /></Popconfirm></Space>
        </div>)}
      </div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Lớp chưa có học sinh" />}
    </Card>
    <Card size="small" title={<Space><BookOutlined />Môn học & giáo viên <Tag>{assignments.length}</Tag></Space>} extra={isAdmin && <Button size="small" icon={<PlusOutlined />} onClick={() => setAssignmentOpen(true)}>Phân công</Button>}>
      {assignments.length ? <div className="grid max-h-96 gap-2 overflow-y-auto">{assignments.map((item) =>
        <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
          <Tag color="blue">{item.subjectName}</Tag><Text className="flex-1">{item.teacherName}</Text>{isAdmin && <Popconfirm title="Gỡ phân công này?" okText="Gỡ" cancelText="Hủy" onConfirm={() => run(() => apiService.teaching_assignments.delete(item.teacherId, item.subjectId, item.classId), "Đã gỡ phân công.")}><Button type="text" danger icon={<DeleteOutlined />} aria-label={`Gỡ phân công môn ${item.subjectName}`} /></Popconfirm>}
        </div>)}</div> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa phân công giảng dạy" />}
    </Card>
    <AddStudentsModal open={addOpen} schoolClass={schoolClass} isAdmin={isAdmin} onClose={() => setAddOpen(false)} onAdded={saved} />
    <StudentFormModal open={Boolean(studentForm)} schoolClass={schoolClass} editing={studentForm?.editing ?? null} onClose={() => setStudentForm(null)} onSaved={saved} />
    {isAdmin && <AssignmentModal open={assignmentOpen} schoolClass={schoolClass} onClose={() => setAssignmentOpen(false)} onSaved={saved} />}
  </div>;
};

export default ClassMembers;
