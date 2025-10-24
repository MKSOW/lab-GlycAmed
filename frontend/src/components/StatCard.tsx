import { ReactNode } from "react";
export default function StatCard({ icon, title, value, hint }:{
  icon?: ReactNode; title: string; value: string | number; hint?: string;
}){
  return (
    <div className="card p-4 flex items-center gap-3">
      {icon && <div className="text-primary">{icon}</div>}
      <div className="flex-1">
        <div className="text-sm text-muted">{title}</div>
        <div className="text-2xl font-semibold">{value}</div>
        {hint && <div className="text-xs text-muted">{hint}</div>}
      </div>
    </div>
  );
}
