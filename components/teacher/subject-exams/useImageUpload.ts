import { useCallback, useState } from "react";
import apiService from "../../../services/api";
import { prepareImage } from "../../../services/questionImage";

/** Chuẩn bị và tải một ảnh lên; trả về URL hoặc null khi lỗi (đã gọi onError). */
export const useImageUpload = (onError: (message: string) => void) => {
  const [uploading, setUploading] = useState(false);
  const upload = useCallback(async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      return await apiService.questions.uploadImage(await prepareImage(file));
    } catch (err) {
      onError(err instanceof Error ? err.message : "Không tải được ảnh lên.");
      return null;
    } finally {
      setUploading(false);
    }
  }, [onError]);
  return { uploading, upload };
};
