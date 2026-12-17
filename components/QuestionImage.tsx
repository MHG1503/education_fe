import React, { useEffect, useState } from "react";
import { Image } from "antd";
import { PictureOutlined } from "@ant-design/icons";

interface QuestionImageProps {
  src?: string | null;
  alt: string;
  /** "question" cho hình của câu, "option" cho hình nhỏ trong phương án. */
  size?: "question" | "option";
  /** Tắt phóng to khi hình nằm trong vùng bấm khác, ví dụ ô chọn đáp án. */
  zoomable?: boolean;
  className?: string;
}

/** Hình minh họa dùng chung cho soạn, làm bài và xem kết quả: giữ tỉ lệ, phóng to được, báo rõ khi không tải được. */
const QuestionImage: React.FC<QuestionImageProps> = ({ src, alt, size = "question", zoomable = true, className = "" }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src) return null;
  if (failed) {
    return (
      <span className={`flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-500 ${className}`}>
        <PictureOutlined /> Không tải được hình
      </span>
    );
  }
  return (
    <span className={`flex ${size === "question" ? "justify-center" : ""} ${className}`}>
      <Image
        src={src}
        alt={alt}
        preview={zoomable}
        onError={() => setFailed(true)}
        className={`rounded-lg bg-white object-contain ${size === "question" ? "max-h-80! w-auto! max-w-full!" : "max-h-32! w-auto! max-w-full!"}`}
      />
    </span>
  );
};

export default QuestionImage;
