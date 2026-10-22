import React, { useState } from "react";
import { Alert, Button, Modal, Segmented, Upload } from "antd";
import { DownloadOutlined, FileExcelOutlined, FileWordOutlined, InboxOutlined } from "@ant-design/icons";
import apiService from "../../../services/api";

interface Props { isOpen: boolean; onClose: () => void; onImportSuccess: () => void; subjectName: string; }
const ImportQuestionsModal: React.FC<Props> = ({ isOpen, onClose, onImportSuccess, subjectName }) => {
  const [format, setFormat] = useState<"excel" | "word">("excel");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => { if (!file || !subjectName) return; setUploading(true); setError(null); try { await apiService.questions.importFromFile(file, subjectName, "CREATE"); onImportSuccess(); onClose(); setFile(null); } catch(e) { setError(e instanceof Error ? e.message : "Không thể import file."); } finally { setUploading(false); } };
  const accept = format === "excel" ? ".xlsx,.xls" : ".docx";
  return <Modal open={isOpen} onCancel={onClose} title="Nhập câu hỏi từ file mẫu" width={720} footer={[<Button key="cancel" onClick={onClose}>Hủy</Button>,<Button key="submit" type="primary" loading={uploading} disabled={!file} onClick={submit}>Nhập câu hỏi</Button>]}>
    <div className="import-wizard">
      <div className="import-wizard__intro"><span className="eyebrow">3 bước đơn giản</span><h3>Tải mẫu → điền câu hỏi → tải lên</h3><p>Dùng đúng file mẫu để hệ thống kiểm tra chính xác từng cột và công thức.</p></div>
      <Segmented block value={format} onChange={(v) => { setFormat(v as "excel"|"word"); setFile(null); }} options={[{label:"Excel (.xlsx)",value:"excel",icon:<FileExcelOutlined/>},{label:"Word (.docx)",value:"word",icon:<FileWordOutlined/>}]}/>
      <div className="import-wizard__download"><div><b>Bước 1. Tải file mẫu {format === "excel" ? "Excel" : "Word"}</b><p>{format === "excel" ? "Có sheet nhập liệu trống, hướng dẫn và ví dụ cho 9 môn học." : "Có hướng dẫn, ví dụ nhiều đáp án và công thức."}</p></div>{format === "excel" ? <Button icon={<DownloadOutlined/>} href="/templates/LEARNOVA_Mau_Import_Cau_Hoi.xlsx" download>Tải mẫu Excel</Button> : <Button icon={<DownloadOutlined/>} onClick={() => void apiService.questions.downloadWordTemplate()}>Tải mẫu Word</Button>}</div>
      <Alert showIcon type="info" message="Quy ước nhanh" description="Mức độ: Dễ / Trung bình / Khó. Đáp án đúng: 1 hoặc 1,3. Công thức viết giữa hai dấu $."/>
      {error && (
        <Alert showIcon type="error" message="Import chưa thành công" description={error} />
      )}
      <Upload.Dragger fileList={file ? [{uid:"1",name:file.name,status:"done"}] : []} beforeUpload={(f) => {setFile(f); setError(null); return false;}} onRemove={() => {setFile(null); return true;}} accept={accept} maxCount={1}><p className="ant-upload-drag-icon"><InboxOutlined/></p><p className="ant-upload-text">Bước 2. Kéo file vào đây hoặc bấm để chọn</p><p className="ant-upload-hint">Định dạng hỗ trợ: {accept}. Tối đa 10 MB.</p></Upload.Dragger>
    </div>
  </Modal>;
};
export default ImportQuestionsModal;
