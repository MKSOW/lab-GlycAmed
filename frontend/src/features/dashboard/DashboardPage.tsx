// src/features/dashboard/DashboardPage.tsx
import React from "react";
import Gauge from "../../components/Gauge";
import StatCard from "../../components/StatCard";
import { api } from "../../lib/api";
import { Link } from "react-router-dom";


type TodaySummary = {
  totalSucre: number;
  totalCafeine: number;
  totalCalories: number;
  totalContributions: number;
  alerts?: { sugarExceeded: boolean; caffeineExceeded: boolean; bothExceeded: boolean };
  topProduct?: string;
  topPlace?: string;
  recent?: { id: string; text: string; when: string }[];
};

export default function DashboardPage() {
  const [data, setData] = React.useState<TodaySummary | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    api.getDashboardToday()
      .then(setData)
      .catch(() => setErr("Impossible de charger le dashboard"));
  }, []);

  const sugars   = data?.totalSucre ?? 0;
  const caffeine = data?.totalCafeine ?? 0;
  const calories = data?.totalCalories ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold">Bonjour Amed 👋</h1>
        <p className="text-muted">Aujourd’hui — {new Date().toLocaleDateString()}</p>
      </div>

      {err && (
        <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">
          {err}
        </div>
      )}

      {/* Gauges */}
      <div className="grid md:grid-cols-3 gap-4">
        <Gauge label="Sucre" value={sugars} max={50} unit="g" />
        <Gauge label="Caféine" value={caffeine} max={400} unit="mg" />
        <div className="card p-4">
          <div className="text-sm text-muted">Calories (indicatif)</div>
          <div className="text-3xl font-semibold">{calories} kcal</div>
          <div className="text-xs text-muted mt-1">Total estimé aujourd’hui</div>
        </div>
      </div>

      {/* Alerts */}
      {!!data?.alerts?.bothExceeded && (
        <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">
          🚨 Toutes les limites dépassées aujourd’hui
        </div>
      )}
      {!data?.alerts?.bothExceeded && data?.alerts?.sugarExceeded && (
        <div className="p-3 rounded-xl bg-yellow-50 text-warning text-sm">
          ⚠️ Limite de sucre dépassée aujourd’hui
        </div>
      )}

      {/* Stats secondaires */}
      <div className="grid md:grid-cols-3 gap-4">
        <StatCard title="Contributions (jour)" value={data?.totalContributions ?? 0} />
        <StatCard title="Produit le plus consommé" value={data?.topProduct ?? "—"} />
        <StatCard title="lieu récemment frequenté" value={data?.topPlace ?? "—"} />
      </div>

      {/* 🕒 Dernières contributions */}
<div className="card p-4">
  <div className="flex items-center justify-between mb-3">
    <h2 className="font-semibold">Dernières contributions</h2>
<Link to="/feed" className="text-primary text-sm">
  Tout voir
</Link>  </div>

  <ul className="space-y-3">
    {(data?.recent ?? []).slice(0, 5).map((it: any) => (
      <li key={it.id} className="flex items-center justify-between">
        {/* on affiche le texte construit côté back avec le nom */}
        <span className="text-sm">{it.text}</span>
        <span className="text-xs text-muted">
          {new Date(it.when).toLocaleTimeString()}
        </span>
      </li>
    ))}
    {(!data || (data.recent ?? []).length === 0) && (
      <div className="text-sm text-muted">Rien pour le moment.</div>
    )}
  </ul>
</div>
    </div>
  );
}
