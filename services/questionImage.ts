const MAX_SIDE = 1600;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export const IMAGE_ACCEPT = ACCEPTED.join(",");

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Không đọc được ảnh này. Hãy thử ảnh khác."));
    image.src = url;
  });

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Trình duyệt không tạo được ảnh."))), type, 0.88));

const draw = (image: HTMLImageElement, width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Trình duyệt không tạo được ảnh.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  return canvas;
};

/** Thu nhỏ ảnh chụp lớn trước khi tải lên; ảnh vừa đủ nhỏ được giữ nguyên. */
export const prepareImage = async (file: File): Promise<File> => {
  if (!ACCEPTED.includes(file.type)) throw new Error("Chỉ nhận ảnh PNG, JPG, WEBP hoặc GIF.");
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    if (file.type === "image/gif" || (scale === 1 && file.size <= MAX_BYTES / 5)) {
      if (file.size > MAX_BYTES) throw new Error("Ảnh vượt quá 5 MB.");
      return file;
    }
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await toBlob(draw(image, Math.round(image.naturalWidth * scale), Math.round(image.naturalHeight * scale)), type);
    const result = blob.size < file.size || scale < 1 ? blob : file;
    if (result.size > MAX_BYTES) throw new Error("Ảnh vượt quá 5 MB.");
    return new File([result], type === "image/png" ? "hinh.png" : "hinh.jpg", { type: result.type });
  } finally {
    URL.revokeObjectURL(url);
  }
};

export const svgToPngFile = async (svg: SVGSVGElement): Promise<File> => {
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = await loadImage(url);
    const { width, height } = svg.viewBox.baseVal;
    return new File([await toBlob(draw(image, width * 2, height * 2), "image/png")], "hinh-ve.png", { type: "image/png" });
  } finally {
    URL.revokeObjectURL(url);
  }
};

export const imageFromClipboard = (event: React.ClipboardEvent) =>
  Array.from(event.clipboardData.files).find((file) => file.type.startsWith("image/"));
