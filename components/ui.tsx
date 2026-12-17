import type { ReactNode } from "react";
import { Empty } from "antd";
import Card from "./Card";

interface PanelProps {
  title?: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}

/** Thẻ nội dung có tiêu đề và nút thao tác, cùng kiểu với các thẻ danh sách của hệ thống. */
export const Panel = ({ title, description, extra, children }: PanelProps) => (
  <Card>
    {(title || extra) && <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0"><h3 className="text-xl font-bold text-slate-800">{title}</h3>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
      {extra && <div className="flex flex-wrap items-center gap-2">{extra}</div>}
    </div>}
    {children}
  </Card>
);

export const EmptyState = ({ title, hint }: { title: string; hint?: string }) => (
  <Empty className="py-6" image={Empty.PRESENTED_IMAGE_SIMPLE} description={<><span className="block font-semibold text-slate-700">{title}</span>{hint && <span className="mt-1 block text-sm text-slate-500">{hint}</span>}</>} />
);

interface PillOption {
  value: string;
  label: string;
  count?: number;
}

/** Hàng nút lọc dạng viên, dùng để đi dần từ cấp học đến khối rồi đến lớp. */
export const PillFilter = ({ label, options, value, onChange }: { label: string; options: PillOption[]; value: string; onChange: (value: string) => void }) => (
  <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto p-1 sm:flex-wrap">
    {options.map((option) => <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}
      className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${option.value === value ? "bg-slate-900 text-white!" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-blue-300"}`}>
      {option.label}{option.count != null && <span className="ml-1.5 font-normal opacity-70">{option.count}</span>}
    </button>)}
  </div>
);
