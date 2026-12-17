import { useEffect, useState } from "react";
import { Alert, App, Form, Input, Modal, Select } from "antd";
import apiService from "../../../services/api";
import type { Grade, SaveSchoolClassRequest, SchoolClass, Teacher } from "../../../types";

interface Props {
  open: boolean;
  editing: SchoolClass | null;
  defaultGradeId?: number;
  grades: Grade[];
  onClose: () => void;
  onSaved: (saved: SchoolClass) => void | Promise<void>;
}

const SchoolClassFormModal = ({ open, editing, defaultGradeId, grades, onClose, onSaved }: Props) => {
  const { message } = App.useApp();
  const [form] = Form.useForm<SaveSchoolClassRequest>();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [teacherError, setTeacherError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(editing
      ? { code: editing.code, name: editing.name, gradeId: editing.gradeId, teacherId: editing.homeroomTeacherId ?? undefined }
      : { gradeId: defaultGradeId });
    setTeacherError(false);
    apiService.teachers.getList(1, 500).then((page) => setTeachers(page.content)).catch(() => setTeacherError(true));
  }, [defaultGradeId, editing, form, open]);

  const save = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      const saved = await apiService.school_classes.save({ ...values, id: editing?.id });
      message.success(editing ? "Đã cập nhật lớp học." : "Đã tạo lớp học.");
      onClose();
      await onSaved(saved);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể lưu lớp học.");
    } finally {
      setSaving(false);
    }
  };

  return <Modal title={editing ? `Sửa lớp ${editing.code}` : "Thêm lớp học"} open={open} onCancel={onClose} onOk={() => void save().catch(() => undefined)} confirmLoading={saving} okText={editing ? "Lưu thay đổi" : "Tạo lớp"} cancelText="Hủy" width={560} forceRender>
    <Form form={form} name="class" layout="vertical" requiredMark="optional" className="pt-3">
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <Form.Item label="Mã lớp" name="code" rules={[{ required: true, whitespace: true, message: "Nhập mã lớp" }, { max: 50 }]}><Input placeholder="Ví dụ: 10A1" /></Form.Item>
        <Form.Item label="Tên lớp" name="name" rules={[{ required: true, whitespace: true, message: "Nhập tên lớp" }]}><Input placeholder="Ví dụ: Lớp 10A1" /></Form.Item>
      </div>
      <Form.Item label="Khối lớp" name="gradeId" rules={[{ required: true, message: "Chọn khối lớp" }]}>
        <Select showSearch optionFilterProp="label" placeholder="Chọn khối" options={grades.map((item) => ({ value: item.id, label: item.gradeName || `Khối ${item.id}` }))} />
      </Form.Item>
      <Form.Item label="Giáo viên chủ nhiệm" name="teacherId" extra="Có thể để trống và chọn sau.">
        <Select allowClear showSearch optionFilterProp="label" placeholder="Chọn giáo viên" options={teachers.map((item) => ({ value: item.id, label: `${item.fullName} · ${item.email}` }))} />
      </Form.Item>
      {teacherError && <Alert type="warning" showIcon message="Chưa tải được danh sách giáo viên. Bạn vẫn có thể lưu lớp." />}
    </Form>
  </Modal>;
};

export default SchoolClassFormModal;
