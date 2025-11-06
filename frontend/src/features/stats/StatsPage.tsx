import React from "react";
import { api } from "../../lib/api";

/**
 * Statistiques synthétiques : Jour (depuis Dashboard endpoint), Semaine, Mois.
 * Back: GET /api/conso/summary/today | /week | /month
 */
type Summary = {
  totalSucre: number;
  totalCafeine: number;
  totalCalories: number;
  totalContributions: number;
};

function Block({ title, s }: { title:string; s: Summary | null }) {
  return (
    <div className="card p-4">
      <div className="font-semibold mb-2">{title}</div>
      {s ? (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>Sucre</div><div className="text-right">{s.totalSucre} g</div>
          <div>Caféine</div><div className="text-right">{s.totalCafeine} mg</div>
          <div>Calories</div><div className="text-right">{s.totalCalories} kcal</div>
          <div>Contributions</div><div className="text-right">{s.totalContributions}</div>
        </div>
      ) : (
        <div className="text-sm text-muted">—</div>
      )}
    </div>
  );
}

export default function StatsPage() {
  const [today, setToday] = React.useState<Summary | null>(null);
  const [week, setWeek]   = React.useState<Summary | null>(null);
  const [month, setMonth] = React.useState<Summary | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    Promise.all([
      api.getDashboardToday() as Promise<any>,
      api.getWeeklyStats() as Promise<Summary>,
      api.getMonthlyStats() as Promise<Summary>,
    ])
      .then(([t, w, m]) => {
        setToday({
          totalSucre: t.totalSucre ?? 0,
          totalCafeine: t.totalCafeine ?? 0,
          totalCalories: t.totalCalories ?? 0,
          totalContributions: t.totalContributions ?? 0,
        });
        setWeek(w); setMonth(m);
      })
      .catch(() => setErr("Impossible de charger les statistiques"));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Statistiques</h1>
      {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

      <div className="grid md:grid-cols-3 gap-4">
        <Block title="Aujourd’hui" s={today}/>
        <Block title="Cette semaine" s={week}/>
        <Block title="Ce mois-ci" s={month}/>
      </div>
    </div>
  );
}
