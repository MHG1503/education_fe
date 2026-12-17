import { useState } from "react";

export interface BarDatum {
  label: string;
  value: number;
  /** Nội dung đầy đủ khi trỏ hoặc chạm vào cột. */
  detail: string;
  color?: string;
}

/** Biểu đồ cột một chuỗi số liệu. Giá trị ghi sẵn trên cột, chi tiết hiện khi trỏ, chạm hoặc dùng bàn phím. */
export const BarChart = ({ data, label, formatValue = String, max }: { data: BarDatum[]; label: string; formatValue?: (value: number) => string; max?: number }) => {
  const [active, setActive] = useState<number | null>(null);
  const top = max ?? Math.max(1, ...data.map((item) => item.value));
  return <figure aria-label={label}>
    <div className="bar-chart">
      {data.map((item, index) => <div key={`${item.label}-${index}`} tabIndex={0} role="img" aria-label={item.detail} className="bar-chart__col" onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}>
        {active === index && <span className={`bar-chart__tip ${index === 0 ? "left-0" : index === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>{item.detail}</span>}
        <span className="bar-chart__value">{item.value ? formatValue(item.value) : ""}</span>
        {item.value > 0 && <span className="bar-chart__bar" style={{ height: `${(item.value / top) * 82}%`, background: item.color, opacity: active === null || active === index ? 1 : .45 }} />}
      </div>)}
    </div>
    <div aria-hidden className="mt-2 flex gap-1 sm:gap-2">{data.map((item, index) => <span key={`${item.label}-${index}`} className="min-w-0 flex-1 text-center text-xs text-slate-500">{item.label}</span>)}</div>
  </figure>;
};
