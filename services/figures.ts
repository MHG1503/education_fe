/** Hình vẽ tham số cho câu hỏi: mỗi hình khai báo các ô nhập và trả về nét vẽ theo tọa độ toán học (trục y hướng lên). */
export type Point = [number, number];

type PathStroke = { kind: "path"; points: Point[]; closed?: boolean; dashed?: boolean; color?: string; width?: number; fill?: string; arrow?: boolean };
type TextStroke = { kind: "text"; at: Point; text: string; dx?: number; dy?: number; size?: number; color?: string; italic?: boolean; anchor?: "start" | "middle" | "end" };
export type Stroke = PathStroke | { kind: "dot"; at: Point; color?: string } | TextStroke;

export interface Drawing {
  strokes: Stroke[];
  /** Cho phép trục x và y co giãn khác nhau (đồ thị, biểu đồ). */
  stretch?: boolean;
}

export type FigureValues = Record<string, string | boolean>;

export interface FigureField {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "check";
  options?: { value: string; label: string }[];
  hint?: string;
  wide?: boolean;
  visible?: (values: FigureValues) => boolean;
}

export interface FigureShape {
  id: string;
  name: string;
  group: "Hình phẳng" | "Hình khối" | "Đồ thị và số liệu";
  fields: FigureField[];
  defaults: FigureValues;
  /** Giá trị gợi ý theo lựa chọn của ô đầu tiên, để nhãn mẫu không mâu thuẫn với loại hình mới chọn. */
  presets?: Record<string, FigureValues>;
  draw: (values: FigureValues) => Drawing;
}

const ACCENT = "#0369a1";
const MUTED = "#64748b";
const GRID = "#e2e8f0";

const num = (values: FigureValues, key: string, label: string, min = -Infinity) => {
  const raw = String(values[key] ?? "").trim().replace("−", "-").replace(",", ".");
  const value = Number(raw);
  if (raw === "" || !Number.isFinite(value)) throw new Error(`Hãy nhập số cho "${label}".`);
  if (value < min) throw new Error(min < 1 ? `"${label}" phải lớn hơn 0.` : `"${label}" phải từ ${min} trở lên.`);
  return value;
};
const str = (values: FigureValues, key: string) => String(values[key] ?? "").trim();
const names = (values: FigureValues, key: string, count: number) => {
  const list = str(values, key).split(/[\s,;]+/).filter(Boolean);
  return Array.from({ length: count }, (_, index) => list[index] ?? "");
};
const is = (key: string, ...allowed: string[]) => (values: FigureValues) => allowed.includes(String(values[key]));

// ---- Hình học cơ bản ----

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const along = (a: Point, b: Point, ratio: number): Point => [a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio];
const midpoint = (a: Point, b: Point) => along(a, b, 0.5);
const centroid = (points: Point[]): Point => [
  points.reduce((sum, p) => sum + p[0], 0) / points.length,
  points.reduce((sum, p) => sum + p[1], 0) / points.length,
];
const path = (points: Point[], extra: Partial<PathStroke> = {}): PathStroke => ({ kind: "path", points, ...extra });
const dashed = (...points: Point[]) => path(points, { dashed: true });
const dot = (at: Point, color?: string): Stroke => ({ kind: "dot", at, color });
const text = (at: Point, value: string, extra: Partial<TextStroke> = {}): Stroke => ({ kind: "text", at, text: value, ...extra });

/** Nhãn đẩy ra xa tâm hình để không đè lên nét vẽ. */
const outward = (at: Point, center: Point, value: string, push = 18, extra: Partial<TextStroke> = {}): Stroke => {
  const length = distance(at, center) || 1;
  return text(at, value, { dx: ((at[0] - center[0]) / length) * push, dy: (-(at[1] - center[1]) / length) * push, ...extra });
};
const vertexLabels = (points: Point[], labels: string[], center = centroid(points)) =>
  points.map((point, index) => outward(point, center, labels[index]));
const sideLabel = (a: Point, b: Point, center: Point, value: string): Stroke[] => {
  if (!value) return [];
  const middle = midpoint(a, b);
  let normal: Point = [a[1] - b[1], b[0] - a[0]];
  if (normal[0] * (middle[0] - center[0]) + normal[1] * (middle[1] - center[1]) < 0) normal = [-normal[0], -normal[1]];
  const length = Math.hypot(...normal) || 1;
  const push = 16 + Math.abs(normal[0] / length) * value.length * 4;
  return [text(middle, value, { dx: (normal[0] / length) * push, dy: (-normal[1] / length) * push, italic: true, color: ACCENT })];
};
const arc = (center: Point, radius: number, from: number, to: number, radiusY = radius): Point[] => {
  const steps = Math.max(8, Math.ceil(Math.abs(to - from) / 4));
  return Array.from({ length: steps + 1 }, (_, i) => polar(center, radius, from + ((to - from) * i) / steps, radiusY));
};
const polar = (center: Point, radius: number, degree: number, radiusY = radius): Point => [
  center[0] + radius * Math.cos((degree * Math.PI) / 180),
  center[1] + radiusY * Math.sin((degree * Math.PI) / 180),
];
const rightAngle = (vertex: Point, a: Point, b: Point, size: number): Stroke => {
  const pa = along(vertex, a, size / distance(vertex, a));
  const pb = along(vertex, b, size / distance(vertex, b));
  return path([pa, [pa[0] + pb[0] - vertex[0], pa[1] + pb[1] - vertex[1]], pb], { width: 1.5 });
};

// ---- Biểu thức hàm số ----

const FUNCTIONS: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp,
};

/** Phân tích biểu thức theo x, ví dụ "x^2 - 2x + 1"; không dùng eval. */
export const compileExpression = (source: string): ((x: number) => number) => {
  type Fn = (x: number) => number;
  const tokens = source.toLowerCase().replace(/^\s*(y|f\(x\))\s*=/, "").replace(/−/g, "-").replace(/²/g, "^2").replace(/³/g, "^3")
    .replace(/(\d),(\d)/g, "$1.$2").match(/\d+(?:\.\d+)?|x|[a-z]+|\S/g) ?? [];
  let position = 0;
  const fail = (): never => {
    throw new Error(`Chưa hiểu hàm số "${source}". Ví dụ đúng: x^2 - 2x + 1, (x+1)/(x-2), sin(x).`);
  };
  const expression = (): Fn => {
    let left = term();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const sign = tokens[position++] === "+" ? 1 : -1;
      const a = left;
      const b = term();
      left = (x) => a(x) + sign * b(x);
    }
    return left;
  };
  const term = (): Fn => {
    let left = unary();
    for (;;) {
      const token = tokens[position];
      const a = left;
      if (token === "*" || token === "/") {
        position++;
        const b = unary();
        left = token === "*" ? (x) => a(x) * b(x) : (x) => a(x) / b(x);
      } else if (token !== undefined && /^[\da-z(]/.test(token)) {
        const b = power();
        left = (x) => a(x) * b(x);
      } else {
        return left;
      }
    }
  };
  const unary = (): Fn => {
    if (tokens[position] === "-") {
      position++;
      const value = unary();
      return (x) => -value(x);
    }
    if (tokens[position] === "+") position++;
    return power();
  };
  const power = (): Fn => {
    const base = atom();
    if (tokens[position] !== "^") return base;
    position++;
    const exponent = unary();
    return (x) => base(x) ** exponent(x);
  };
  const atom = (): Fn => {
    const token = tokens[position++];
    if (token === undefined) return fail();
    if (/^\d/.test(token)) return () => Number(token);
    if (token === "x") return (x) => x;
    if (token === "pi") return () => Math.PI;
    if (token === "e") return () => Math.E;
    if (token === "(" || token === "|") {
      const inner = expression();
      if (tokens[position++] !== (token === "(" ? ")" : "|")) return fail();
      return token === "(" ? inner : (x) => Math.abs(inner(x));
    }
    const call = FUNCTIONS[token];
    if (!call) return fail();
    const argument = atom();
    return (x) => call(argument(x));
  };
  const result = expression();
  if (position !== tokens.length) fail();
  return result;
};

const tickStep = (range: number) => {
  const raw = range / 10;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((factor) => factor * magnitude).find((step) => step >= raw * 0.999) ?? raw;
};
const ticks = (from: number, to: number, step: number) => {
  const first = Math.ceil(from / step - 1e-9);
  return Array.from({ length: Math.floor(to / step + 1e-9) - first + 1 }, (_, i) => (first + i) * step);
};
const formatNumber = (value: number) => String(Number(value.toFixed(6))).replace(".", ",").replace("-", "−");

/** Lấy mẫu đồ thị, ngắt tại tiệm cận và cắt đúng mép khung. */
const curve = (fn: (x: number) => number, from: number, to: number, low: number, high: number): Point[][] => {
  const parts: Point[][] = [];
  let part: Point[] = [];
  let previous: Point | null = null;
  const inside = (p: Point) => p[1] >= low && p[1] <= high;
  const close = () => {
    if (part.length > 1) parts.push(part);
    part = [];
  };
  for (let i = 0; i <= 600; i++) {
    const x = from + ((to - from) * i) / 600;
    const point: Point = [x, fn(x)];
    if (!Number.isFinite(point[1])) {
      close();
      previous = null;
      continue;
    }
    const jump = previous !== null && Math.abs(point[1] - previous[1]) > high - low;
    if (jump) close();
    else if (previous && inside(previous) !== inside(point)) {
      const edge = (inside(previous) ? point : previous)[1] > high ? high : low;
      part.push(along(previous, point, (edge - previous[1]) / (point[1] - previous[1])));
    }
    if (inside(point)) part.push(point);
    else close();
    previous = point;
  }
  close();
  return parts;
};

const parseNumber = (value: string) => Number(value.replace("−", "-").replace(",", "."));
const parsePoints = (source: string) => {
  const points = [...source.matchAll(/([A-Za-z]'?\d*)?\s*\(\s*([-−]?\d+(?:[.,]\d+)?)\s*;\s*([-−]?\d+(?:[.,]\d+)?)\s*\)/g)]
    .map((match) => ({ name: match[1] ?? "", at: [parseNumber(match[2]), parseNumber(match[3])] as Point }));
  if (source && !points.length) throw new Error("Điểm đánh dấu viết dạng A(1;2), B(-1;0).");
  return points;
};
const parseData = (source: string) => {
  const data = source.split(/[\n;]+/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const match = /^(.+?)\s*[:=]\s*(\d+(?:[.,]\d+)?)\s*%?$/.exec(line);
    if (!match) throw new Error(`Chưa hiểu số liệu "${line}". Ví dụ đúng: Lúa: 42,5`);
    return { name: match[1], value: parseNumber(match[2]) };
  });
  if (!data.length) throw new Error("Hãy nhập số liệu cho biểu đồ.");
  return data;
};

// ---- Danh sách hình ----

const triangle: FigureShape = {
  id: "triangle", name: "Tam giác", group: "Hình phẳng",
  defaults: { kind: "right", a: "5", b: "4", c: "3", vertices: "A B C", labelAB: "3 cm", labelBC: "", labelCA: "4 cm", extra: "none", foot: "H" },
  presets: {
    isosceles: { a: "4", c: "5", labelAB: "", labelCA: "" },
    equilateral: { labelAB: "", labelCA: "" },
    free: { a: "7", b: "6", c: "5", labelAB: "", labelCA: "" },
  },
  fields: [
    { key: "kind", label: "Loại tam giác", type: "select", options: [{ value: "right", label: "Vuông tại đỉnh A" }, { value: "isosceles", label: "Cân tại đỉnh A" }, { value: "equilateral", label: "Đều" }, { value: "free", label: "Thường (nhập 3 cạnh)" }] },
    { key: "vertices", label: "Tên ba đỉnh", type: "text", hint: "Cách nhau bằng dấu cách" },
    { key: "c", label: "Độ dài AB", type: "number", visible: is("kind", "right", "isosceles", "free") },
    { key: "b", label: "Độ dài AC", type: "number", visible: is("kind", "right", "free") },
    { key: "a", label: "Độ dài BC", type: "number", visible: is("kind", "isosceles", "free") },
    { key: "labelAB", label: "Chữ ghi trên AB", type: "text" },
    { key: "labelCA", label: "Chữ ghi trên AC", type: "text" },
    { key: "labelBC", label: "Chữ ghi trên BC", type: "text" },
    { key: "extra", label: "Vẽ thêm", type: "select", options: [{ value: "none", label: "Không" }, { value: "altitude", label: "Đường cao từ A" }, { value: "median", label: "Trung tuyến từ A" }, { value: "bisector", label: "Phân giác từ A" }, { value: "incircle", label: "Đường tròn nội tiếp" }, { value: "circumcircle", label: "Đường tròn ngoại tiếp" }] },
    { key: "foot", label: "Tên điểm vẽ thêm", type: "text", visible: (v) => v.extra !== "none" },
  ],
  draw: (v) => {
    const c = v.kind === "equilateral" ? 4 : num(v, "c", "Độ dài AB", 0.01);
    const b = v.kind === "right" || v.kind === "free" ? num(v, "b", "Độ dài AC", 0.01) : c;
    const a = v.kind === "right" ? Math.hypot(b, c) : v.kind === "equilateral" ? 4 : num(v, "a", "Độ dài BC", 0.01);
    if (a >= b + c || b >= a + c || c >= a + b) throw new Error("Ba cạnh này không tạo thành tam giác.");
    let points: [Point, Point, Point] = [[0, 0], [0, c], [b, 0]];
    if (v.kind !== "right") {
      const x = (a * a + c * c - b * b) / (2 * a);
      points = [[x, Math.sqrt(Math.max(0, c * c - x * x))], [0, 0], [a, 0]];
    }
    const [A, B, C] = points;
    const center = centroid(points);
    const size = Math.min(a, b, c) * 0.12;
    const foot = str(v, "foot");
    const strokes: Stroke[] = [path(points, { closed: true }), ...vertexLabels(points, names(v, "vertices", 3)),
      ...sideLabel(A, B, center, str(v, "labelAB")), ...sideLabel(B, C, center, str(v, "labelBC")), ...sideLabel(C, A, center, str(v, "labelCA"))];
    if (v.kind === "right") strokes.push(rightAngle(A, B, C, size));
    if (v.extra === "altitude" || v.extra === "median" || v.extra === "bisector") {
      const projection = ((A[0] - B[0]) * (C[0] - B[0]) + (A[1] - B[1]) * (C[1] - B[1])) / (a * a);
      const ratio = v.extra === "median" ? 0.5 : v.extra === "bisector" ? c / (b + c) : projection;
      const F = along(B, C, ratio);
      strokes.push(path([A, F]), outward(F, A, foot));
      if (ratio < 0 || ratio > 1) strokes.push(dashed(ratio < 0 ? B : C, F));
      if (v.extra === "altitude" && distance(A, F) > size) strokes.push(rightAngle(F, A, ratio > 0.5 ? B : C, size));
    } else if (v.extra === "incircle") {
      const s = (a + b + c) / 2;
      const I: Point = [(a * A[0] + b * B[0] + c * C[0]) / (2 * s), (a * A[1] + b * B[1] + c * C[1]) / (2 * s)];
      strokes.push(path(arc(I, Math.sqrt(((s - a) * (s - b) * (s - c)) / s), 0, 360), { color: ACCENT }), dot(I), text(I, foot, { dx: 12, dy: -8 }));
    } else if (v.extra === "circumcircle") {
      const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
      const [a2, b2, c2] = points.map((p) => p[0] ** 2 + p[1] ** 2);
      const O: Point = [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d];
      strokes.push(path(arc(O, distance(O, A), 0, 360), { color: ACCENT }), dot(O), text(O, foot, { dx: 12, dy: -10 }));
    }
    return { strokes };
  },
};

const quadrilateral: FigureShape = {
  id: "quad", name: "Tứ giác", group: "Hình phẳng",
  defaults: { kind: "rectangle", w: "6", h: "4", top: "4", vertices: "A B C D", labelAB: "", labelBC: "", labelCD: "6 cm", labelDA: "4 cm", diagonals: false, height: false },
  presets: {
    square: { w: "4", labelCD: "4 cm", labelDA: "" },
    parallelogram: { labelDA: "" },
    rhombus: { w: "5", labelCD: "5 cm", labelDA: "" },
    trapezoid: { labelDA: "" },
  },
  fields: [
    { key: "kind", label: "Loại tứ giác", type: "select", options: [{ value: "rectangle", label: "Hình chữ nhật" }, { value: "square", label: "Hình vuông" }, { value: "parallelogram", label: "Hình bình hành" }, { value: "rhombus", label: "Hình thoi" }, { value: "trapezoid", label: "Hình thang cân" }, { value: "rightTrapezoid", label: "Hình thang vuông" }] },
    { key: "vertices", label: "Tên bốn đỉnh", type: "text", hint: "Cách nhau bằng dấu cách" },
    { key: "w", label: "Cạnh đáy DC", type: "number" },
    { key: "h", label: "Chiều cao", type: "number", visible: (v) => v.kind !== "square" },
    { key: "top", label: "Đáy nhỏ AB", type: "number", visible: is("kind", "trapezoid", "rightTrapezoid") },
    { key: "labelAB", label: "Chữ ghi trên AB", type: "text" },
    { key: "labelBC", label: "Chữ ghi trên BC", type: "text" },
    { key: "labelCD", label: "Chữ ghi trên CD", type: "text" },
    { key: "labelDA", label: "Chữ ghi trên DA", type: "text" },
    { key: "diagonals", label: "Vẽ hai đường chéo", type: "check" },
    { key: "height", label: "Vẽ đường cao AH", type: "check", visible: is("kind", "parallelogram", "trapezoid", "rhombus") },
  ],
  draw: (v) => {
    const w = num(v, "w", "Cạnh đáy DC", 0.01);
    const h = v.kind === "square" ? w : num(v, "h", "Chiều cao", 0.01);
    const isTrapezoid = v.kind === "trapezoid" || v.kind === "rightTrapezoid";
    const top = isTrapezoid ? num(v, "top", "Đáy nhỏ AB", 0.01) : w;
    if (isTrapezoid && top >= w) throw new Error("Đáy nhỏ AB phải ngắn hơn cạnh đáy DC.");
    if (v.kind === "rhombus" && h >= w) throw new Error("Chiều cao hình thoi phải nhỏ hơn cạnh.");
    const shift = v.kind === "parallelogram" ? h * 0.45 : v.kind === "rhombus" ? Math.sqrt(w * w - h * h) : v.kind === "trapezoid" ? (w - top) / 2 : 0;
    const points: [Point, Point, Point, Point] = [[shift, h], [shift + top, h], [w, 0], [0, 0]];
    const [A, B, C, D] = points;
    const center = centroid(points);
    const size = Math.min(w, h) * 0.1;
    const strokes: Stroke[] = [path(points, { closed: true }), ...vertexLabels(points, names(v, "vertices", 4)),
      ...sideLabel(A, B, center, str(v, "labelAB")), ...sideLabel(B, C, center, str(v, "labelBC")), ...sideLabel(C, D, center, str(v, "labelCD")), ...sideLabel(D, A, center, str(v, "labelDA"))];
    if (shift === 0) strokes.push(rightAngle(D, A, C, size), rightAngle(A, D, B, size));
    if (v.diagonals) strokes.push(path([A, C], { width: 1.8 }), path([B, D], { width: 1.8 }));
    if (v.height && shift > 0) {
      const H: Point = [shift, 0];
      strokes.push(dashed(A, H), rightAngle(H, A, C, size), text(H, "H", { dy: 18 }));
    }
    return { strokes };
  },
};

const circle: FigureShape = {
  id: "circle", name: "Đường tròn", group: "Hình phẳng",
  defaults: { part: "radius", center: "O", first: "A", second: "B", apex: "M", degree: "100", note: "5 cm" },
  presets: { diameter: { note: "" }, chord: { note: "" }, central: { note: "100°" }, inscribed: { note: "50°" }, tangent: { note: "" } },
  fields: [
    { key: "part", label: "Thành phần", type: "select", options: [{ value: "radius", label: "Bán kính" }, { value: "diameter", label: "Đường kính" }, { value: "chord", label: "Dây cung" }, { value: "central", label: "Góc ở tâm" }, { value: "inscribed", label: "Góc nội tiếp" }, { value: "tangent", label: "Tiếp tuyến" }] },
    { key: "center", label: "Tên tâm", type: "text" },
    { key: "first", label: "Tên điểm thứ nhất", type: "text" },
    { key: "second", label: "Tên điểm thứ hai", type: "text", visible: (v) => v.part !== "radius" },
    { key: "apex", label: "Tên đỉnh góc", type: "text", visible: is("part", "inscribed") },
    { key: "degree", label: "Số đo cung (độ)", type: "number", visible: is("part", "chord", "central", "inscribed") },
    { key: "note", label: "Chữ ghi trên hình", type: "text", hint: "Ví dụ 5 cm, R, 60°" },
  ],
  draw: (v) => {
    const O: Point = [0, 0];
    const r = 5;
    const note = (at: Point, dx: number, dy: number): Stroke[] => (str(v, "note") ? [text(at, str(v, "note"), { dx, dy, italic: true, color: ACCENT })] : []);
    const named = (at: Point, key: string): Stroke[] => [dot(at), outward(at, O, str(v, key))];
    const centerAbove = v.part === "central" || v.part === "inscribed" || v.part === "chord";
    const strokes: Stroke[] = [path(arc(O, r, 0, 360), { closed: true }), dot(O), text(O, str(v, "center"), { dx: centerAbove ? 0 : -12, dy: centerAbove ? -15 : 16 })];
    if (v.part === "radius") {
      const A = polar(O, r, 25);
      return { strokes: [...strokes, path([O, A]), ...named(A, "first"), ...note(midpoint(O, A), -6, -15)] };
    }
    if (v.part === "diameter") return { strokes: [...strokes, path([[-r, 0], [r, 0]]), ...named([-r, 0], "first"), ...named([r, 0], "second"), ...note([r / 2, 0], 0, -13)] };
    if (v.part === "tangent") {
      const A: Point = [0, r];
      const B: Point = [7, r];
      return { strokes: [...strokes, path([O, A]), path([[-4, r], [8, r]]), rightAngle(A, O, B, 0.6), ...named(A, "first"), dot(B), text(B, str(v, "second"), { dy: -16 }), ...note(midpoint(O, A), 26, 0)] };
    }
    const half = num(v, "degree", "Số đo cung", 1) / 2;
    if (half >= 180) throw new Error("Số đo cung phải nhỏ hơn 360 độ.");
    const A = polar(O, r, 270 - half);
    const B = polar(O, r, 270 + half);
    strokes.push(...named(A, "first"), ...named(B, "second"));
    if (v.part === "chord") return { strokes: [...strokes, path([A, B]), dashed(A, O, B), ...note(midpoint(A, B), 0, half > 90 ? -14 : 18)] };
    const apex: Point = v.part === "central" ? O : [0, r];
    const spread = v.part === "central" ? half : half / 2;
    strokes.push(path([A, apex, B]), path(arc(apex, 1, 270 - spread, 270 + spread), { color: ACCENT, width: 1.8 }), ...note([apex[0], apex[1] - 1], 0, 18));
    if (v.part === "inscribed") strokes.push(dot(apex), text(apex, str(v, "apex"), { dy: -16 }));
    return { strokes };
  },
};

const angle: FigureShape = {
  id: "angle", name: "Góc", group: "Hình phẳng",
  defaults: { degree: "60", names: "x O y", note: "60°", bisector: false },
  fields: [
    { key: "degree", label: "Số đo góc (độ)", type: "number" },
    { key: "names", label: "Tên góc (3 chữ)", type: "text", hint: "Cách nhau bằng dấu cách" },
    { key: "note", label: "Chữ ghi trong góc", type: "text" },
    { key: "bisector", label: "Vẽ tia phân giác", type: "check" },
  ],
  draw: (v) => {
    const degree = num(v, "degree", "Số đo góc", 1);
    if (degree > 180) throw new Error("Số đo góc từ 1 đến 180 độ.");
    const O: Point = [0, 0];
    const X: Point = [6, 0];
    const Y = polar(O, 6, degree);
    const [x, o, y] = names(v, "names", 3);
    const strokes: Stroke[] = [path([X, O, Y]), dot(O), text(O, o, { dx: degree > 120 ? 0 : -12, dy: 16 }), text(X, x, { dy: 18 }), outward(Y, O, y, 16),
      degree === 90 ? rightAngle(O, X, Y, 0.6) : path(arc(O, 1.2, 0, degree), { color: ACCENT, width: 1.8 })];
    if (str(v, "note")) strokes.push(outward(polar(O, 1.2, degree / 2), O, str(v, "note"), 24, { color: ACCENT, italic: true }));
    if (v.bisector) strokes.push(dashed(O, polar(O, 5.6, degree / 2)));
    return { strokes };
  },
};

const parallelLines: FigureShape = {
  id: "parallel", name: "Đường thẳng song song", group: "Hình phẳng",
  defaults: { degree: "60", lines: "a b c", points: "A B", first: "60°", second: "x" },
  fields: [
    { key: "degree", label: "Góc của cát tuyến (độ)", type: "number" },
    { key: "lines", label: "Tên ba đường thẳng", type: "text", hint: "Cát tuyến ghi cuối" },
    { key: "points", label: "Tên hai giao điểm", type: "text" },
    { key: "first", label: "Chữ ghi ở góc trên", type: "text" },
    { key: "second", label: "Chữ ghi ở góc dưới", type: "text" },
  ],
  draw: (v) => {
    const degree = num(v, "degree", "Góc của cát tuyến", 20);
    if (degree > 160) throw new Error("Góc của cát tuyến từ 20 đến 160 độ.");
    const cot = 1 / Math.tan((degree * Math.PI) / 180);
    const at = (y: number): Point => [y * cot, y];
    const [a, b, c] = names(v, "lines", 3);
    const labels = names(v, "points", 2);
    const reach = 5 + Math.abs(cot) * 2;
    const strokes: Stroke[] = [path([[-reach, 1.5], [reach, 1.5]]), path([[-reach, -1.5], [reach, -1.5]]), path([at(3.3), at(-3.3)]),
      text([-reach, 1.5], a, { dx: -12 }), text([-reach, -1.5], b, { dx: -12 }), text(at(3.3), c, { dx: 12 })];
    [[at(1.5), str(v, "first")] as const, [at(-1.5), str(v, "second")] as const].forEach(([vertex, note], index) => {
      strokes.push(dot(vertex), outward(polar(vertex, 0.01, (degree + 180) / 2), vertex, labels[index], 20));
      if (note) strokes.push(path(arc(vertex, 0.7, 0, degree), { color: ACCENT, width: 1.8 }), outward(polar(vertex, 0.7, degree / 2), vertex, note, 20, { color: ACCENT, italic: true }));
    });
    return { strokes };
  },
};

const prism: FigureShape = {
  id: "prism", name: "Hình hộp, lăng trụ", group: "Hình khối",
  defaults: { kind: "cuboid", w: "5", d: "3", h: "3", vertices: "A B C D A' B' C' D'", triangleVertices: "A B C A' B' C'", labelW: "", labelH: "" },
  fields: [
    { key: "kind", label: "Loại hình", type: "select", options: [{ value: "cuboid", label: "Hình hộp chữ nhật" }, { value: "cube", label: "Hình lập phương" }, { value: "triangular", label: "Lăng trụ tam giác" }] },
    { key: "w", label: "Chiều dài", type: "number" },
    { key: "d", label: "Chiều rộng", type: "number", visible: is("kind", "cuboid") },
    { key: "h", label: "Chiều cao", type: "number", visible: is("kind", "cuboid", "triangular") },
    { key: "vertices", label: "Tên đỉnh (đáy dưới rồi đáy trên)", type: "text", wide: true, visible: is("kind", "cuboid", "cube") },
    { key: "triangleVertices", label: "Tên đỉnh (đáy dưới rồi đáy trên)", type: "text", wide: true, visible: is("kind", "triangular") },
    { key: "labelW", label: "Chữ ghi ở chiều dài", type: "text" },
    { key: "labelH", label: "Chữ ghi ở chiều cao", type: "text" },
  ],
  draw: (v) => {
    const isTriangle = v.kind === "triangular";
    const w = num(v, "w", "Chiều dài", 0.01);
    const h = v.kind === "cube" ? w : num(v, "h", "Chiều cao", 0.01);
    const d = v.kind === "cuboid" ? num(v, "d", "Chiều rộng", 0.01) : w;
    const [sx, sy] = [d * 0.42, d * 0.36];
    // Đỉnh đầu của hình hộp nằm khuất phía sau; lăng trụ tam giác chỉ khuất cạnh đáy sau.
    const base: Point[] = isTriangle ? [[0, 0], [w * 0.4, -w * 0.3], [w, 0]] : [[sx, sy], [0, 0], [w, 0], [w + sx, sy]];
    const top = base.map(([x, y]): Point => [x, y + h]);
    const count = base.length;
    const strokes: Stroke[] = [path(top, { closed: true })];
    base.forEach((point, i) => {
      const next = (i + 1) % count;
      strokes.push(path([point, base[next]], { dashed: isTriangle ? next === 0 : i === 0 || next === 0 }), path([point, top[i]], { dashed: !isTriangle && i === 0 }));
    });
    const all = [...base, ...top];
    const center = centroid(all);
    const right = count - 1;
    // Đỉnh nằm phía trong hình chiếu cần nhãn đặt riêng để không đè lên cạnh.
    const offsets: Point[] = isTriangle ? [[-15, 4], [0, 18], [15, 4], [-12, -12], [14, 14], [12, -12]]
      : [[13, -13], [-13, 14], [8, 17], [15, 6], [-10, -14], [-17, -4], [-15, 15], [14, -10]];
    const labels = names(v, isTriangle ? "triangleVertices" : "vertices", count * 2);
    strokes.push(...all.map((point, i) => text(point, labels[i], { dx: offsets[i][0], dy: offsets[i][1] })),
      ...(isTriangle ? sideLabel(base[0], base[1], center, str(v, "labelW")) : sideLabel(base[1], base[2], center, str(v, "labelW"))),
      ...sideLabel(base[right], top[right], center, str(v, "labelH")));
    return { strokes };
  },
};

const pyramid: FigureShape = {
  id: "pyramid", name: "Hình chóp, tứ diện", group: "Hình khối",
  defaults: { kind: "square", vertices: "S A B C D", triangleVertices: "S A B C", height: true, foot: "O", labelH: "" },
  fields: [
    { key: "kind", label: "Đáy", type: "select", options: [{ value: "square", label: "Tứ giác" }, { value: "triangle", label: "Tam giác" }] },
    { key: "vertices", label: "Tên đỉnh (đỉnh chóp trước)", type: "text", visible: is("kind", "square") },
    { key: "triangleVertices", label: "Tên đỉnh (đỉnh chóp trước)", type: "text", visible: is("kind", "triangle") },
    { key: "foot", label: "Tên chân đường cao", type: "text", visible: (v) => Boolean(v.height) },
    { key: "labelH", label: "Chữ ghi ở đường cao", type: "text", visible: (v) => Boolean(v.height) },
    { key: "height", label: "Vẽ đường cao", type: "check" },
  ],
  draw: (v) => {
    const isSquare = v.kind === "square";
    const base: Point[] = isSquare ? [[2, 1.6], [0, 0], [5, 0], [7, 1.6]] : [[0, 0.8], [2.6, -1], [6.4, 0.8]];
    const foot = centroid(base);
    const S: Point = [foot[0], foot[1] + 5];
    const labels = names(v, isSquare ? "vertices" : "triangleVertices", base.length + 1);
    const strokes: Stroke[] = [text(S, labels[0], { dy: -16 }), ...vertexLabels(base, labels.slice(1), [foot[0], foot[1] + 0.8])];
    base.forEach((point, i) => {
      const next = (i + 1) % base.length;
      strokes.push(path([point, base[next]], { dashed: next === 0 || (isSquare && i === 0) }), path([S, point], { dashed: isSquare && i === 0 }));
    });
    if (v.height) {
      const note = str(v, "labelH");
      if (isSquare) strokes.push(path([base[0], base[2]], { dashed: true, width: 1.3 }), path([base[1], base[3]], { dashed: true, width: 1.3 }));
      strokes.push(dashed(S, foot), rightAngle(foot, S, base[2], 0.35), text(foot, str(v, "foot"), { dx: -4, dy: 17 }));
      if (note) strokes.push(text(midpoint(S, foot), note, { dx: 12 + note.length * 4, italic: true, color: ACCENT }));
    }
    return { strokes };
  },
};

const roundSolid: FigureShape = {
  id: "round", name: "Trụ, nón, cầu", group: "Hình khối",
  defaults: { kind: "cylinder", r: "3", h: "6", labelR: "r", labelH: "h" },
  fields: [
    { key: "kind", label: "Loại hình", type: "select", options: [{ value: "cylinder", label: "Hình trụ" }, { value: "cone", label: "Hình nón" }, { value: "sphere", label: "Hình cầu" }] },
    { key: "r", label: "Bán kính", type: "number" },
    { key: "h", label: "Chiều cao", type: "number", visible: (v) => v.kind !== "sphere" },
    { key: "labelR", label: "Chữ ghi ở bán kính", type: "text" },
    { key: "labelH", label: "Chữ ghi ở chiều cao", type: "text", visible: (v) => v.kind !== "sphere" },
  ],
  draw: (v) => {
    const r = num(v, "r", "Bán kính", 0.01);
    const flat = r * 0.3;
    const O: Point = [0, 0];
    const strokes: Stroke[] = [path(arc(O, r, 180, 360, flat)), path(arc(O, r, 0, 180, flat), { dashed: true }), dashed(O, [r, 0]), dot(O), text(O, "O", { dx: -12, dy: 11 })];
    if (str(v, "labelR")) strokes.push(text([r / 2, 0], str(v, "labelR"), { dy: -11, italic: true, color: ACCENT }));
    if (v.kind === "sphere") return { strokes: [path(arc(O, r, 0, 360), { closed: true }), ...strokes] };
    const h = num(v, "h", "Chiều cao", 0.01);
    const top: Point = [0, h];
    strokes.push(dashed(O, top));
    if (v.kind === "cylinder") strokes.push(path(arc(top, r, 0, 360, flat), { closed: true }), path([[-r, 0], [-r, h]]), path([[r, 0], [r, h]]), dot(top));
    else strokes.push(path([[-r, 0], top, [r, 0]]), text(top, "S", { dy: -16 }));
    if (str(v, "labelH")) strokes.push(text([0, h / 2], str(v, "labelH"), { dx: -14, italic: true, color: ACCENT }));
    return { strokes };
  },
};

const graph: FigureShape = {
  id: "graph", name: "Đồ thị hàm số", group: "Đồ thị và số liệu",
  defaults: { first: "x^2 - 2x - 1", second: "", from: "-3", to: "5", low: "-3", high: "5", points: "I(1;-2)", grid: true },
  fields: [
    { key: "first", label: "Hàm số thứ nhất, y =", type: "text", hint: "x^2 - 2x, (x+1)/(x-2), sin(x)" },
    { key: "second", label: "Hàm số thứ hai, y =", type: "text", hint: "Để trống nếu chỉ vẽ một" },
    { key: "from", label: "x từ", type: "number" },
    { key: "to", label: "x đến", type: "number" },
    { key: "low", label: "y từ", type: "number" },
    { key: "high", label: "y đến", type: "number" },
    { key: "points", label: "Điểm đánh dấu", type: "text", hint: "A(1;2), B(-1;0)" },
    { key: "grid", label: "Hiện lưới ô vuông", type: "check" },
  ],
  draw: (v) => {
    const [from, to, low, high] = [num(v, "from", "x từ"), num(v, "to", "x đến"), num(v, "low", "y từ"), num(v, "high", "y đến")];
    if (from >= to || low >= high) throw new Error("Giá trị đầu của trục phải nhỏ hơn giá trị cuối.");
    const axisX = Math.min(Math.max(0, from), to);
    const axisY = Math.min(Math.max(0, low), high);
    const strokes: Stroke[] = [];
    ticks(from, to, tickStep(to - from)).forEach((x) => {
      if (v.grid) strokes.push(path([[x, low], [x, high]], { color: GRID, width: 1 }));
      if (x !== axisX && x < to) strokes.push(text([x, axisY], formatNumber(x), { dy: 13, size: 13, color: MUTED }));
    });
    ticks(low, high, tickStep(high - low)).forEach((y) => {
      if (v.grid) strokes.push(path([[from, y], [to, y]], { color: GRID, width: 1 }));
      if (y !== axisY && y < high) strokes.push(text([axisX, y], formatNumber(y), { dx: -7, size: 13, color: MUTED, anchor: "end" }));
    });
    strokes.push(path([[from, axisY], [to, axisY]], { arrow: true, width: 1.8 }), path([[axisX, low], [axisX, high]], { arrow: true, width: 1.8 }),
      text([to, axisY], "x", { dx: 14, dy: 4, italic: true }), text([axisX, high], "y", { dx: 0, dy: -16, italic: true }));
    if (axisX === 0 && axisY === 0) strokes.push(text([0, 0], "O", { dx: -11, dy: 13, size: 15 }));
    ([["first", ACCENT], ["second", "#b91c1c"]] as const).forEach(([key, color]) => {
      if (str(v, key)) curve(compileExpression(str(v, key)), from, to, low, high).forEach((points) => strokes.push(path(points, { color, width: 2.6 })));
    });
    parsePoints(str(v, "points")).forEach(({ name, at }) => strokes.push(dot(at), text(at, name, { dx: 12, dy: -12 })));
    return { strokes, stretch: true };
  },
};

const numberLine: FigureShape = {
  id: "numberLine", name: "Trục số", group: "Đồ thị và số liệu",
  defaults: { from: "-5", to: "5", start: "-2", end: "3", startClosed: true, endClosed: false },
  fields: [
    { key: "from", label: "Trục từ", type: "number" },
    { key: "to", label: "Trục đến", type: "number" },
    { key: "start", label: "Khoảng bắt đầu", type: "text", hint: "Để trống nếu là −∞" },
    { key: "end", label: "Khoảng kết thúc", type: "text", hint: "Để trống nếu là +∞" },
    { key: "startClosed", label: "Lấy cả điểm đầu", type: "check" },
    { key: "endClosed", label: "Lấy cả điểm cuối", type: "check" },
  ],
  draw: (v) => {
    const from = num(v, "from", "Trục từ");
    const to = num(v, "to", "Trục đến");
    if (from >= to) throw new Error("Điểm đầu của trục phải nhỏ hơn điểm cuối.");
    const start = str(v, "start") ? num(v, "start", "Khoảng bắt đầu") : null;
    const end = str(v, "end") ? num(v, "end", "Khoảng kết thúc") : null;
    if (start !== null && end !== null && start > end) throw new Error("Điểm đầu của khoảng phải nhỏ hơn điểm cuối.");
    const margin = (to - from) * 0.06;
    const unit = (to - from) * 0.02;
    const strokes: Stroke[] = [path([[from - margin, 0], [to + margin, 0]], { arrow: true })];
    ticks(from, to, tickStep(to - from)).forEach((x) => strokes.push(path([[x, -unit / 2], [x, unit / 2]], { width: 1.5 }), text([x, 0], formatNumber(x), { dy: 24, size: 15 })));
    if (start !== null || end !== null) {
      strokes.push(path([[start ?? from - margin, 0], [end ?? to + margin * 0.6, 0]], { color: ACCENT, width: 5 }));
      ([[start, v.startClosed], [end, v.endClosed]] as const).forEach(([value, closed]) => {
        if (value !== null) strokes.push(path(arc([value, 0], unit * 0.6, 0, 360), { closed: true, color: ACCENT, fill: closed ? ACCENT : "#ffffff" }));
      });
    }
    return { strokes };
  },
};

const CHART_COLORS = ["#0284c7", "#d97706", "#059669", "#dc2626", "#7c3aed", "#475569", "#0f766e", "#db2777"];

const chart: FigureShape = {
  id: "chart", name: "Biểu đồ", group: "Đồ thị và số liệu",
  defaults: { kind: "bar", unit: "Triệu tấn", data: "2000: 32,5; 2010: 40; 2020: 42,8", title: "" },
  fields: [
    { key: "kind", label: "Loại biểu đồ", type: "select", options: [{ value: "bar", label: "Cột" }, { value: "line", label: "Đường" }, { value: "pie", label: "Tròn" }] },
    { key: "unit", label: "Đơn vị", type: "text", visible: (v) => v.kind !== "pie" },
    { key: "data", label: "Số liệu", type: "text", wide: true, hint: "Tên: giá trị; Tên: giá trị" },
    { key: "title", label: "Tiêu đề", type: "text", wide: true },
  ],
  draw: (v) => {
    const data = parseData(str(v, "data"));
    const title = str(v, "title");
    if (v.kind === "pie") {
      const total = data.reduce((sum, item) => sum + item.value, 0);
      if (total <= 0) throw new Error("Tổng số liệu phải lớn hơn 0.");
      let from = 90;
      const strokes: Stroke[] = data.flatMap((item, i) => {
        const to = from - (item.value / total) * 360;
        const color = CHART_COLORS[i % CHART_COLORS.length];
        const y = 4.4 - i * 1.15;
        const parts: Stroke[] = [path([[0, 0], ...arc([0, 0], 5, from, to)], { closed: true, fill: color, color: "#ffffff", width: 2 }),
          text(polar([0, 0], 3.3, (from + to) / 2), `${formatNumber(Number(((item.value / total) * 100).toFixed(1)))}%`, { color: "#ffffff", size: 15 }),
          path([[6.4, y - 0.3], [7, y - 0.3], [7, y + 0.3], [6.4, y + 0.3]], { closed: true, fill: color, color }),
          text([7.4, y], item.name, { anchor: "start", size: 15 })];
        from = to;
        return parts;
      });
      // Nét ẩn giữ chỗ cho chú giải nằm ngoài hình tròn.
      strokes.push(path([[7, 0], [8 + Math.max(...data.map((item) => item.name.length)) * 0.27, 0]], { color: "none" }));
      if (title) strokes.push(text([2.5, 5], title, { dy: -24 }));
      return { strokes };
    }
    const max = Math.max(...data.map((item) => item.value)) || 1;
    const step = tickStep(max * 1.6);
    const top = Math.ceil((max * 1.08) / step) * step;
    const strokes: Stroke[] = ticks(0, top, step).flatMap((y): Stroke[] => [path([[0, y], [data.length, y]], { color: GRID, width: 1 }), text([0, y], formatNumber(y), { dx: -8, anchor: "end", size: 13, color: MUTED })]);
    if (v.kind === "line") strokes.push(path(data.map((item, i): Point => [i + 0.5, item.value]), { color: CHART_COLORS[0], width: 2.6 }));
    data.forEach((item, i) => {
      if (v.kind === "bar") strokes.push(path([[i + 0.25, 0], [i + 0.25, item.value], [i + 0.75, item.value], [i + 0.75, 0]], { closed: true, fill: CHART_COLORS[0], color: CHART_COLORS[0] }));
      else strokes.push(dot([i + 0.5, item.value], CHART_COLORS[0]));
      strokes.push(text([i + 0.5, item.value], formatNumber(item.value), { dy: -13, size: 14 }), text([i + 0.5, 0], item.name, { dy: 18, size: 14 }));
    });
    strokes.push(path([[0, top], [0, 0], [data.length, 0]], { width: 1.8 }));
    if (str(v, "unit")) strokes.push(text([0, top], str(v, "unit"), { dx: -24, dy: -16, anchor: "start", size: 13, color: MUTED }));
    if (title) strokes.push(text([data.length / 2, top], title, { dy: -34 }));
    return { strokes, stretch: true };
  },
};

/** Đổi một ô; khi đổi loại hình thì các ô người dùng chưa sửa nhận giá trị gợi ý của loại mới. */
export const changeFigureValue = (shape: FigureShape, values: FigureValues, key: string, value: string | boolean): FigureValues => {
  const next = { ...values, [key]: value };
  if (!shape.presets || key !== shape.fields[0].key) return next;
  const suggested = (kind: string | boolean) => ({ ...shape.defaults, ...shape.presets?.[String(kind)] });
  const before = suggested(values[key]);
  const after = suggested(value);
  Object.keys(shape.defaults).forEach((name) => {
    if (name !== key && values[name] === before[name]) next[name] = after[name];
  });
  return next;
};

export const FIGURE_SHAPES: FigureShape[] = [triangle, quadrilateral, circle, angle, parallelLines, prism, pyramid, roundSolid, graph, numberLine, chart];
