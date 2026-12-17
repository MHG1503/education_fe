import { forwardRef } from "react";
import type { Drawing, Point } from "../services/figures";

const WIDTH = 480;
const HEIGHT = 360;
const PADDING_X = 68;
const PADDING_Y = 48;
const INK = "#0f172a";

interface FigureDrawingProps {
  drawing: Drawing;
  className?: string;
}

/** Vẽ hình ra SVG tự chứa (không phụ thuộc CSS ngoài) để xuất được thành ảnh. */
const FigureDrawing = forwardRef<SVGSVGElement, FigureDrawingProps>(({ drawing, className }, ref) => {
  const points = drawing.strokes.flatMap((stroke): Point[] => (stroke.kind === "path" ? stroke.points : [stroke.at]));
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const [left, right, bottom, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let scaleX = (WIDTH - PADDING_X * 2) / (right - left || 1);
  let scaleY = (HEIGHT - PADDING_Y * 2) / (top - bottom || 1);
  if (!drawing.stretch) scaleX = scaleY = Math.min(scaleX, scaleY);
  const project = ([x, y]: Point): Point => [
    WIDTH / 2 + (x - (left + right) / 2) * scaleX,
    HEIGHT / 2 - (y - (bottom + top) / 2) * scaleY,
  ];
  const round = (value: number) => Math.round(value * 100) / 100;

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT} className={className} role="img" aria-label="Hình vẽ">
      <defs>
        <marker id="figure-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={INK} />
        </marker>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="#ffffff" />
      {drawing.strokes.map((stroke, index) => {
        if (stroke.kind === "path") {
          const d = stroke.points.map((point, i) => `${i ? "L" : "M"}${project(point).map(round).join(" ")}`).join("") + (stroke.closed ? "Z" : "");
          return <path key={index} d={d} fill={stroke.fill ?? "none"} stroke={stroke.color ?? INK} strokeWidth={stroke.width ?? 2.2} strokeDasharray={stroke.dashed ? "7 6" : undefined} strokeLinecap="round" strokeLinejoin="round" markerEnd={stroke.arrow ? "url(#figure-arrow)" : undefined} />;
        }
        const [x, y] = project(stroke.at).map(round);
        if (stroke.kind === "dot") return <circle key={index} cx={x} cy={y} r={3.6} fill={stroke.color ?? INK} />;
        return (
          <text key={index} x={round(x + (stroke.dx ?? 0))} y={round(y + (stroke.dy ?? 0))} fill={stroke.color ?? INK} fontSize={stroke.size ?? 19} fontFamily="'Times New Roman', Times, serif" fontStyle={stroke.italic ? "italic" : undefined} textAnchor={stroke.anchor ?? "middle"} dominantBaseline="central" stroke="#ffffff" strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
            {stroke.text}
          </text>
        );
      })}
    </svg>
  );
});

export default FigureDrawing;
