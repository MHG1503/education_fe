import { useState } from "react";
import { Alert, App, Button, Checkbox, Empty, Modal, Select, Tag } from "antd";
import apiService from "../../../services/api";
import type { SchoolClass, Subject, Teacher, TeachingAssignment } from "../../../types";

interface Props {
  teacher: Teacher;
  /** Phân công của toàn trường, dùng để báo lớp nào đã có người dạy môn đang chọn. */
  assignments: TeachingAssignment[];
  subjects: Subject[];
  classes: SchoolClass[];
  onClose: () => void;
  onChanged: () => Promise<void>;
}

const compare = (first: string, second: string) => first.localeCompare(second, "vi", { numeric: true });

const TeacherAssignmentModal = ({ teacher, assignments, subjects, classes, onClose, onChanged }: Props) => {
  const { message, modal } = App.useApp();
  const own = assignments.filter((item) => item.teacherId === teacher.id);
  const ownSubjects = Array.from(new Map(own.map((item) => [item.subjectId, item.subjectName])));
  // Giáo viên dạy một môn thì chọn sẵn môn đó để chỉ còn việc chọn lớp.
  const [subjectId, setSubjectId] = useState<number | undefined>(ownSubjects.length === 1 ? ownSubjects[0][0] : undefined);
  const [picked, setPicked] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  const assignedClassIds = new Set(own.filter((item) => item.subjectId === subjectId).map((item) => item.classId));
  const otherTeachers = (classId: number) => assignments
    .filter((item) => item.subjectId === subjectId && item.classId === classId && item.teacherId !== teacher.id)
    .map((item) => item.teacherName);
  const grades = Array.from(new Set(classes.map((item) => item.gradeName || "Chưa phân khối"))).sort(compare)
    .map((name) => ({ name, classes: classes.filter((item) => (item.gradeName || "Chưa phân khối") === name).sort((a, b) => compare(a.code, b.code)) }));

  const toggle = (ids: number[], checked: boolean) => setPicked((current) => checked ? Array.from(new Set([...current, ...ids])) : current.filter((id) => !ids.includes(id)));

  const add = async () => {
    if (!subjectId || !picked.length) return;
    setSaving(true);
    try {
      await apiService.teaching_assignments.createMany(teacher.id, subjectId, picked);
      message.success(`Đã phân công ${teacher.fullName} dạy ${picked.length} lớp.`);
      setPicked([]);
      await onChanged();
    } catch (err) { message.error(err instanceof Error ? err.message : "Không thể phân công giảng dạy."); }
    finally { setSaving(false); }
  };

  const remove = (item: TeachingAssignment) => {
    const lastOfSubject = own.filter((other) => other.subjectId === item.subjectId).length === 1;
    modal.confirm({
      title: `Gỡ môn ${item.subjectName} ở lớp ${item.classCode}?`,
      content: lastOfSubject ? `Đây là lớp cuối cùng của môn này. ${teacher.fullName} sẽ không còn soạn câu hỏi và tạo đề môn ${item.subjectName}.` : `${teacher.fullName} sẽ không còn dạy môn này ở lớp.`,
      okText: "Gỡ phân công", cancelText: "Hủy", okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await apiService.teaching_assignments.delete(item.teacherId, item.subjectId, item.classId);
          message.success("Đã gỡ phân công.");
          await onChanged();
        } catch (err) { message.error(err instanceof Error ? err.message : "Không thể gỡ phân công."); }
      },
    });
  };

  return <Modal open width={680} title={`Phân công giảng dạy · ${teacher.fullName}`} onCancel={onClose} footer={<Button onClick={onClose}>Đóng</Button>}>
    <p className="mb-4 text-sm text-slate-600">Giáo viên chỉ soạn câu hỏi và tạo đề cho môn được phân công tại đây.</p>

    <p className="mb-2 font-bold text-slate-900">Đang dạy</p>
    {ownSubjects.length ? <div className="grid gap-3">{ownSubjects.map(([id, name]) => {
      const items = own.filter((item) => item.subjectId === id).sort((a, b) => compare(a.classCode, b.classCode));
      return <div key={id} className="rounded-2xl border border-slate-200 p-4">
        <p className="font-bold text-slate-900">{name} <span className="ml-1 text-sm font-normal text-slate-500">{items.length} lớp</span></p>
        <div className="mt-2 flex flex-wrap gap-2">{items.map((item) => <Tag key={item.id} color="blue" className="m-0! inline-flex! items-center text-sm!" closable title={item.className} closeIcon={<span role="button" className="inline-grid h-8 w-8 place-items-center text-lg" aria-label={`Gỡ môn ${name} ở lớp ${item.classCode}`}>×</span>} onClose={(event) => { event.preventDefault(); remove(item); }}>{item.classCode}</Tag>)}</div>
      </div>;
    })}</div> : <Alert showIcon type="warning" message="Chưa được phân công môn nào" description="Giáo viên này chưa thể soạn câu hỏi hay tạo đề. Chọn môn và lớp bên dưới." />}

    <div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/70 p-4">
      <p className="mb-3 font-bold text-sky-950">Thêm phân công</p>
      <label htmlFor="assignSubject" className="mb-1 block text-sm font-medium text-slate-700">1. Chọn môn</label>
      <Select id="assignSubject" size="large" className="w-full" showSearch optionFilterProp="label" placeholder="Chọn môn học" value={subjectId} onChange={(value) => { setSubjectId(value); setPicked([]); }} options={subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))} />
      <p className="mb-1 mt-4 text-sm font-medium text-slate-700">2. Chọn lớp</p>
      {!subjectId ? <p className="text-sm text-slate-500">Chọn môn trước để xem lớp nào chưa có giáo viên.</p> : !classes.length ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có lớp học nào" /> : <div className="grid max-h-72 gap-3 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3">
        {grades.map((grade) => {
          const free = grade.classes.filter((item) => !assignedClassIds.has(item.id)).map((item) => item.id);
          const count = free.filter((id) => picked.includes(id)).length;
          return <div key={grade.name}>
            <Checkbox className="font-bold!" disabled={!free.length} checked={free.length > 0 ? count === free.length : true} indeterminate={count > 0 && count < free.length} onChange={(event) => toggle(free, event.target.checked)}>{grade.name} (chọn cả khối)</Checkbox>
            <div className="mt-1 grid gap-1 pl-6 sm:grid-cols-2">{grade.classes.map((item) => {
              const assigned = assignedClassIds.has(item.id);
              const others = otherTeachers(item.id);
              return <Checkbox key={item.id} disabled={assigned} checked={assigned || picked.includes(item.id)} onChange={(event) => toggle([item.id], event.target.checked)}>
                {item.code}<span className={`block text-xs ${!assigned && others.length ? "text-amber-700" : "text-slate-500"}`}>{assigned ? "Đã phân công" : others.length ? `${others.join(", ")} đang dạy` : "Chưa có giáo viên"}</span>
              </Checkbox>;
            })}</div>
          </div>;
        })}
      </div>}
      <Button type="primary" size="large" className="mt-4 w-full" disabled={!subjectId || !picked.length} loading={saving} onClick={() => void add()}>{picked.length ? `Phân công ${picked.length} lớp` : "Phân công"}</Button>
    </div>
  </Modal>;
};

export default TeacherAssignmentModal;
