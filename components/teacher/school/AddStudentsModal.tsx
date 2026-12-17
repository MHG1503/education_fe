import { useEffect, useState } from "react";
import { Alert, App, Button, Checkbox, Input, Modal, Skeleton, Tabs } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import apiService from "../../../services/api";
import type { SchoolClass, Student } from "../../../types";

interface Props {
  open: boolean;
  schoolClass: SchoolClass;
  isAdmin: boolean;
  onClose: () => void;
  onAdded: () => void | Promise<void>;
}

/** Thêm học sinh: quản trị chọn từ danh sách chưa xếp lớp, hoặc tra bằng mã đầy đủ. */
const AddStudentsModal = ({ open, schoolClass, isAdmin, onClose, onAdded }: Props) => {
  const { message } = App.useApp();
  const [tab, setTab] = useState("pick");
  const [waiting, setWaiting] = useState<Student[] | null>(null);
  const [waitingTotal, setWaitingTotal] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [code, setCode] = useState("");
  const [candidate, setCandidate] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(isAdmin ? "pick" : "code");
    setKeyword(""); setPicked([]); setCode(""); setCandidate(null); setError(null);
  }, [isAdmin, open]);

  useEffect(() => {
    if (!open || !isAdmin) return;
    let active = true;
    setWaiting(null);
    const timer = window.setTimeout(() => {
      apiService.students.getList({ unassigned: true, keyword, pageSize: 50 })
        .then((page) => { if (active) { setWaiting(page.content); setWaitingTotal(page.totalElements); } })
        .catch((err: unknown) => { if (active) { setWaiting([]); setError(err instanceof Error ? err.message : "Không tải được học sinh chưa xếp lớp."); } });
    }, keyword ? 350 : 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [isAdmin, keyword, open]);

  const lookup = async () => {
    if (!code.trim()) return;
    setBusy(true); setCandidate(null); setError(null);
    try { setCandidate(await apiService.students.lookupByCode(code)); }
    catch (err) { setError(err instanceof Error ? err.message : "Không tìm được học sinh."); }
    finally { setBusy(false); }
  };

  const transferable = candidate != null && candidate.classId !== schoolClass.id && (candidate.classId == null || isAdmin);
  const ids = tab === "pick" ? picked : transferable ? [candidate.id] : [];

  const submit = async () => {
    setBusy(true); setError(null);
    try {
      await apiService.students.assignManyToClass(schoolClass.id, ids);
      message.success(`Đã thêm ${ids.length} học sinh vào ${schoolClass.code}.`);
      onClose();
      await onAdded();
    } catch (err) { setError(err instanceof Error ? err.message : "Không thêm được học sinh."); }
    finally { setBusy(false); }
  };

  const pickTab = <>
    <Input allowClear aria-label="Tìm học sinh chưa xếp lớp" prefix={<SearchOutlined />} placeholder="Tìm theo tên hoặc mã học sinh" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
    <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-slate-200">
      {waiting === null ? <div className="p-4"><Skeleton active title={false} paragraph={{ rows: 4 }} /></div>
        : !waiting.length ? <p className="p-6 text-center text-sm text-slate-500">{keyword ? "Không có học sinh phù hợp." : "Mọi học sinh đều đã có lớp."}</p>
        : <Checkbox.Group className="block! w-full" value={picked} onChange={(values) => {
          // Giữ các em đã chọn ở lần tìm trước dù không còn trong danh sách đang hiện.
          const shown = new Set(waiting.map((item) => item.id));
          setPicked((current) => [...current.filter((id) => !shown.has(id)), ...(values as number[]).filter((id) => shown.has(id))]);
        }}>
          {waiting.map((student) => <Checkbox key={student.id} value={student.id} className="flex! min-h-12 w-full items-center! border-b border-slate-100 px-3! last:border-b-0"><span className="font-semibold text-slate-900">{student.fullName}</span><span className="ml-2 text-sm text-slate-500">{student.code}</span></Checkbox>)}
        </Checkbox.Group>}
    </div>
    <p className="mt-2 text-sm text-slate-500">Đã chọn {picked.length}.{waiting && waitingTotal > waiting.length ? ` Đang hiện ${waiting.length}/${waitingTotal}, hãy tìm theo tên để thu hẹp.` : ""}</p>
  </>;

  const codeTab = <>
    <p className="mb-3 text-sm text-slate-600">Nhập mã đầy đủ mà học sinh thấy trong hồ sơ LEARNOVA.</p>
    <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void lookup(); }}>
      <Input aria-label="Mã học sinh" placeholder="Ví dụ: HS202600123" maxLength={50} value={code} disabled={busy} onChange={(event) => { setCode(event.target.value.toUpperCase()); setCandidate(null); setError(null); }} />
      <Button htmlType="submit" loading={busy} disabled={!code.trim()}>Tra cứu</Button>
    </form>
    {candidate && <Alert className="mt-3!" showIcon type={candidate.classId == null ? "success" : "warning"} message={`${candidate.fullName} · ${candidate.code}`}
      description={candidate.classId == null ? "Chưa thuộc lớp nào, có thể thêm vào lớp này." : candidate.classId === schoolClass.id ? "Học sinh đã thuộc lớp này." : isAdmin ? `Đang thuộc lớp ${candidate.classCode}. Xác nhận sẽ chuyển sang ${schoolClass.code}.` : "Học sinh đang thuộc lớp khác. Hãy liên hệ quản trị viên để chuyển lớp."} />}
  </>;

  return <Modal title={`Thêm học sinh vào ${schoolClass.code}`} open={open} onCancel={onClose} onOk={() => void submit()}
    okText={tab === "pick" && picked.length ? `Thêm ${picked.length} học sinh` : candidate?.classId && transferable && tab === "code" ? "Chuyển lớp" : "Thêm vào lớp"} cancelText="Hủy"
    okButtonProps={{ disabled: !ids.length }} confirmLoading={busy}>
    {isAdmin ? <Tabs activeKey={tab} onChange={(key) => { setTab(key); setError(null); }} items={[{ key: "pick", label: "Chưa xếp lớp", children: pickTab }, { key: "code", label: "Tìm bằng mã", children: codeTab }]} /> : codeTab}
    {error && <Alert className="mt-3!" type="error" showIcon message={error} />}
  </Modal>;
};

export default AddStudentsModal;
