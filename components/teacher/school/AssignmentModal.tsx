import { useEffect, useState } from "react";
import { App, Form, Modal, Select } from "antd";
import apiService from "../../../services/api";
import type { SchoolClass, Subject, Teacher } from "../../../types";

interface Props {
  open: boolean;
  schoolClass: SchoolClass;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

const AssignmentModal = ({ open, schoolClass, onClose, onSaved }: Props) => {
  const { message } = App.useApp();
  const [form] = Form.useForm<{ teacherId: number; subjectId: number }>();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    setLoading(true);
    Promise.all([apiService.teachers.getList(1, 500), apiService.subjects.getList(0, 100)])
      .then(([teacherPage, subjectPage]) => { setTeachers(teacherPage.content); setSubjects(subjectPage.content); })
      .catch((err: unknown) => message.error(err instanceof Error ? err.message : "Không tải được giáo viên và môn học."))
      .finally(() => setLoading(false));
  }, [form, message, open]);

  const save = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      await apiService.teaching_assignments.create(values.teacherId, values.subjectId, schoolClass.id);
      message.success("Đã phân công giảng dạy.");
      onClose();
      await onSaved();
    } catch (error) { message.error(error instanceof Error ? error.message : "Không thể phân công giảng dạy."); }
    finally { setSaving(false); }
  };

  return <Modal title={`Phân công giáo viên cho ${schoolClass.code}`} open={open} onCancel={onClose} onOk={() => void save().catch(() => undefined)} okText="Phân công" cancelText="Hủy" confirmLoading={saving} forceRender>
    <Form form={form} name="assignment" layout="vertical" className="pt-3" requiredMark="optional">
      <Form.Item name="subjectId" label="Môn học" rules={[{ required: true, message: "Chọn môn học" }]}><Select showSearch loading={loading} optionFilterProp="label" placeholder="Chọn môn học" options={subjects.map((subject) => ({ value: subject.id, label: subject.subjectName }))} /></Form.Item>
      <Form.Item name="teacherId" label="Giáo viên" rules={[{ required: true, message: "Chọn giáo viên" }]}><Select showSearch loading={loading} optionFilterProp="label" placeholder="Chọn giáo viên" options={teachers.map((teacher) => ({ value: teacher.id, label: `${teacher.fullName} · ${teacher.email}` }))} /></Form.Item>
    </Form>
  </Modal>;
};

export default AssignmentModal;
