import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, Checkbox, Input, Modal, Select } from "antd";
import { changeFigureValue, FIGURE_SHAPES, type Drawing, type FigureValues } from "../../../services/figures";
import { svgToPngFile } from "../../../services/questionImage";
import FigureDrawing from "../../FigureDrawing";

interface FigureBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Trả về true khi đã chèn xong để đóng cửa sổ. */
  onInsert: (file: File) => Promise<boolean>;
}

const GROUPS = [...new Set(FIGURE_SHAPES.map((shape) => shape.group))];

const FigureBuilderModal: React.FC<FigureBuilderModalProps> = ({ isOpen, onClose, onInsert }) => {
  const [shapeId, setShapeId] = useState(FIGURE_SHAPES[0].id);
  const [valuesByShape, setValuesByShape] = useState<Record<string, FigureValues>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const shape = FIGURE_SHAPES.find((item) => item.id === shapeId) ?? FIGURE_SHAPES[0];
  const values = valuesByShape[shape.id] ?? shape.defaults;

  const { drawing, error } = useMemo((): { drawing: Drawing | null; error: string | null } => {
    try {
      return { drawing: shape.draw(values), error: null };
    } catch (err) {
      return { drawing: null, error: err instanceof Error ? err.message : "Chưa vẽ được hình." };
    }
  }, [shape, values]);

  useEffect(() => setSaveError(null), [isOpen, shapeId, values]);

  const setValue = (key: string, value: string | boolean) =>
    setValuesByShape((current) => ({ ...current, [shape.id]: changeFigureValue(shape, values, key, value) }));

  const insert = async () => {
    if (!svgRef.current) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (await onInsert(await svgToPngFile(svgRef.current))) onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Không tạo được ảnh.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      title="Vẽ hình cho câu hỏi"
      width={980}
      style={{ top: 24 }}
      styles={{ body: { maxHeight: "calc(100dvh - 11.5rem)", overflowY: "auto" } }}
      footer={[
        <Button key="reset" onClick={() => setValuesByShape((current) => ({ ...current, [shape.id]: shape.defaults }))}>Đặt lại</Button>,
        <Button key="insert" type="primary" loading={saving} disabled={!drawing} onClick={() => void insert()}>Chèn hình</Button>,
      ]}
    >
      <div className="space-y-3">
        {GROUPS.map((group) => (
          <div key={group} className="flex flex-wrap items-center gap-2">
            <span className="w-full text-xs font-bold text-slate-500 sm:w-32">{group}</span>
            {FIGURE_SHAPES.filter((item) => item.group === group).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === shape.id}
                onClick={() => setShapeId(item.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${item.id === shape.id ? "border-sky-500 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-600 hover:border-sky-300 hover:text-sky-700"}`}
              >
                {item.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="order-2 grid content-start gap-3 sm:grid-cols-2 md:order-1">
          {shape.fields.filter((field) => field.visible?.(values) ?? true).map((field) => {
            const id = `figure-${shape.id}-${field.key}`;
            if (field.type === "check") {
              return (
                <Checkbox key={id} checked={Boolean(values[field.key])} onChange={(event) => setValue(field.key, event.target.checked)} className="self-center">
                  {field.label}
                </Checkbox>
              );
            }
            return (
              <div key={id} className={`min-w-0 ${field.wide ? "sm:col-span-2" : ""}`}>
                <label htmlFor={id} className="mb-1 block text-sm font-semibold text-slate-700">{field.label}</label>
                {field.type === "select" ? (
                  <Select id={id} className="w-full" value={String(values[field.key])} options={field.options} onChange={(value) => setValue(field.key, value)} />
                ) : (
                  <Input id={id} inputMode={field.type === "number" ? "decimal" : undefined} value={String(values[field.key] ?? "")} onChange={(event) => setValue(field.key, event.target.value)} />
                )}
                {field.hint && <p className="mt-1 text-xs text-slate-500">{field.hint}</p>}
              </div>
            );
          })}
        </div>
        <div className="order-1 md:order-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {drawing ? <FigureDrawing ref={svgRef} drawing={drawing} className="block h-auto w-full" /> : <div className="grid aspect-4/3 place-items-center p-6 text-center text-sm text-slate-500">Sửa thông số để xem lại hình.</div>}
          </div>
          {(error || saveError) && <Alert className="mt-3!" showIcon type={error ? "warning" : "error"} message={error ?? saveError} />}
        </div>
      </div>
    </Modal>
  );
};

export default FigureBuilderModal;
