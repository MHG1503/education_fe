import type { ReactNode } from "react";
import Card from "./Card";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint: string;
  icon: ReactNode;
  accent: string;
  tone: string;
  loading?: boolean;
}

const StatCard = ({ label, value, hint, icon, accent, tone, loading = false }: StatCardProps) => (
  <Card className="report-kpi-card overflow-hidden">
    <div className={`h-1.5 bg-gradient-to-r ${accent}`} />
    <div className="flex min-h-[112px] items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        {loading ? <div className="mt-2 h-9 w-20 animate-pulse rounded-lg bg-slate-200" /> : <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{value}</p>}
        <p className="mt-1 truncate text-xs text-slate-400">{hint}</p>
      </div>
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${tone}`}>{icon}</div>
    </div>
  </Card>
);

export default StatCard;
