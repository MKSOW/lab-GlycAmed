import React from "react";
import { api } from "../../lib/api";

/**
 * Feed temps réel (simple) = on réutilise recent[] fourni par /api/conso/summary/today
 */
export default function FeedPage(){
  const [recent, setRecent] = React.useState<any[]>([]);
  const [err, setErr] = React.useState<string | null>(null);

  const load = () =>
    api.getDashboardToday()
      .then((d:any)=> setRecent(d.recent ?? []))
      .catch(()=> setErr("Impossible de charger le flux"));

  React.useEffect(()=> {
    load();
    const t = setInterval(load, 15000); // refresh léger
    return () => clearInterval(t);
  },[]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Feed</h1>
      {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

      <ul className="space-y-3">
        {recent.map((it:any)=>(
          <li key={it.id} className="card p-4 flex items-center justify-between">
            <div className="text-sm">{it.text}</div>
            <div className="text-xs text-muted">{new Date(it.when).toLocaleTimeString()}</div>
          </li>
        ))}
        {recent.length===0 && <div className="text-sm text-muted">Rien pour le moment.</div>}
      </ul>
    </div>
  );
}
