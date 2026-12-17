import { useEffect, useState } from "react";
import { App, Form, Input, Modal, Select } from "antd";
import apiService from "../../../services/api";
import type { SaveStudentRequest, SchoolClass, Student, UserProfile } from "../../../types";

interface Props {
  open: boolean;
  schoolClass: SchoolClass;
  editing: Student | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

const StudentFormModal = ({ open, schoolClass, editing, onClose, onSaved }: Props) => {
  const { message } = App.useApp();
  const [form] = Form.useForm<SaveStudentRequest>();
  const [accounts, setAccounts] = useState<UserProfile[] | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (editing) {
      form.setFieldsValue({
        fullName: editing.fullName, gender: editing.gender || undefined,
        dob: editing.dob ? editing.dob.split("-").reverse().join("-") : undefined,
        phone: editing.phone || undefined, parentPhone: editing.parentPhone || undefined,
      });
      return;
    }
    setAccounts(null);
    // Chỉ đưa ra tài khoản chưa có hồ sơ; mỗi tài khoản chỉ gắn được một hồ sơ học sinh.
    Promise.all([apiService.user.getList({ pageNum: 1, pageSize: 500, role: "STUDENT" }), apiService.students.getList({ pageSize: 500 })])
      .then(([users, students]) => {
        const linked = new Set(students.content.map((student) => student.userId));
        setAccounts(users.content.filter((user) => !linked.has(user.id)));
      })
      .catch((err: unknown) => { setAccounts([]); message.error(err instanceof Error ? err.message : "Không tải được tài khoản học sinh."); });
  }, [editing, form, message, open]);

  const save = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      await apiService.students.save({ ...values, id: editing?.id, classId: schoolClass.id });
      message.success(editing ? "Đã cập nhật học sinh." : "Đã thêm học sinh vào lớp.");
      onClose();
      await onSaved();
    } catch (error) { message.error(error instanceof Error ? error.message : "Không thể lưu học sinh."); }
    finally { setSaving(false); }
  };

  return <Modal title={editing ? `Sửa hồ sơ ${editing.code}` : `Tạo hồ sơ học sinh cho ${schoolClass.code}`} open={open} onCancel={onClose} onOk={() => void save().catch(() => undefined)} okText={editing ? "Lưu thay đổi" : "Tạo hồ sơ"} cancelText="Hủy" confirmLoading={saving} width={620} forceRender>
    <Form form={form} name="student" layout="vertical" className="pt-3" requiredMark="optional">
      {!editing && <Form.Item name="userId" label="Tài khoản học sinh" rules={[{ required: true, message: "Chọn tài khoản học sinh" }]} extra={accounts && !accounts.length ? "Mọi tài khoản học sinh đều đã có hồ sơ. Hãy dùng “Thêm học sinh” để xếp lớp." : "Chỉ hiện tài khoản chưa có hồ sơ."}>
        <Select showSearch optionFilterProp="label" loading={accounts === null} disabled={!accounts?.length} placeholder="Tìm theo tên, tên đăng nhập hoặc email"
          onChange={(id) => { const account = accounts?.find((item) => item.id === id); if (account && !form.getFieldValue("fullName")) form.setFieldValue("fullName", account.fullname || ""); }}
          options={accounts?.map((account) => ({ value: account.id, label: `${account.fullname || account.username} · ${account.email}` }))} />
      </Form.Item>}
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, whitespace: true, message: "Nhập họ tên học sinh" }]}><Input /></Form.Item>
        <Form.Item name="gender" label="Giới tính"><Select allowClear options={["Nam", "Nữ", "Khác"].map((value) => ({ value, label: value }))} /></Form.Item>
        <Form.Item name="dob" label="Ngày sinh" rules={[{ pattern: /^\d{2}-\d{2}-\d{4}$/, message: "Nhập theo dạng 31-12-2010" }]}><Input placeholder="31-12-2010" /></Form.Item>
        <Form.Item name="phone" label="Số điện thoại"><Input /></Form.Item>
        <Form.Item name="parentPhone" label="Số điện thoại phụ huynh"><Input /></Form.Item>
      </div>
    </Form>
  </Modal>;
};

export default StudentFormModal;
