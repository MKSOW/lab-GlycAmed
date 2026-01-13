// src/features/dashboard/DashboardPage.tsx
import React from "react";
import { Link } from "react-router-dom";
import Gauge from "../../components/Gauge";
import { CONFIG } from "../../lib/config";
import StatCard from "../../components/StatCard";
import { api } from "../../lib/api";
import { useAuth } from "../auth/useAuth";

type TodaySummary = {
  totalSucre: number;
  totalCafeine: number;
  totalCalories: number;
  totalContributions: number;
  alerts?: { sugarExceeded: boolean; caffeineExceeded: boolean; bothExceeded: boolean };
  topProduct?: string | null;
  topPlace?: string | null;
  recent?: { id: string; text: string; when: string }[];
};

export default function DashboardPage() {
  const { user, token } = useAuth();
  const isAuthed = Boolean(user || token);

  const [data, setData] = React.useState<TodaySummary | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    api
      .getDashboardToday()
      .then((d) => mounted && setData(d))
      .catch(() => mounted && setErr("Impossible de charger les données du jour."));
    return () => { mounted = false; };
  }, []);

  const sugars = data?.totalSucre ?? 0;
  const caffeine = data?.totalCafeine ?? 0;
  const calories = data?.totalCalories ?? 0;

  // URL du site à encoder dans le QR (version publique)
  const siteUrl =
    typeof window !== "undefined" ? window.location.origin : "https://glycamed.onrender.com";
  const qrPngUrl =
    `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(siteUrl)}`;

  // Lien “Tout voir” : /feed si connecté, sinon /auth?tab=login
  const feedHref = isAuthed ? "/feed" : "/auth?tab=login";

  return (
    <div className="space-y-6">
      {/* En-tête + QR (visible seulement en ≥ lg) */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted">Aujourd’hui — {new Date().toLocaleDateString()}</p>
        </div>

        {/* QR desktop */}
        <div className="hidden lg:flex items-center gap-4 p-4 rounded-2xl border bg-white">
          <div>
            <div className="text-sm font-medium">Ouvrir sur mobile</div>
            <p className="text-xs text-muted max-w-[22ch]">
              Scanne ce QR pour accéder rapidement au tableau de bord sur ton téléphone.
            </p>
          </div>
          <img
            src={qrPngUrl}
            alt="QR code pour ouvrir le site sur mobile"
            className="w-[180px] h-[180px] rounded"
          />
        </div>
      </div>

      {err && (
        <div data-testid="dashboard-error" className="p-3 rounded-xl bg-yellow-50 text-yellow-800 text-sm">
          {err}
          <br />
          <span className="text-xs">
            (Certaines cartes nécessitent d’être connecté.)
          </span>
        </div>
      )}

      {/* Jauges principales */}
      <div className="grid md:grid-cols-3 gap-4">
        <Gauge label="Sucre" value={sugars} max={CONFIG.HEALTH_LIMITS.SUGAR_MAX} unit="g" />
        <Gauge label="Caféine" value={caffeine} max={CONFIG.HEALTH_LIMITS.CAFFEINE_MAX} unit="mg" />
        <div className="card p-4">
          <div className="text-sm text-muted">Calories (indicatif)</div>
          <div className="text-3xl font-semibold">{calories} kcal</div>
          <div className="text-xs text-muted mt-1">Total estimé aujourd’hui</div>
        </div>
      </div>

      {/* Alertes */}
      {!!data?.alerts?.bothExceeded && (
        <div data-testid="health-status" className="p-3 rounded-xl bg-red-50 text-danger text-sm">
          🚨 Toutes les limites dépassées aujourd’hui
        </div>
      )}
      {!data?.alerts?.bothExceeded && data?.alerts?.sugarExceeded && (
        <div data-testid="health-status" className="p-3 rounded-xl bg-yellow-50 text-warning text-sm">
          ⚠️ Limite de sucre dépassée aujourd’hui
        </div>
      )}
      {!data?.alerts?.bothExceeded && !data?.alerts?.sugarExceeded && data?.alerts?.caffeineExceeded && (
        <div data-testid="health-status" className="p-3 rounded-xl bg-yellow-50 text-warning text-sm">
          ⚠️ Limite de caféine dépassée aujourd’hui
        </div>
      )}

      {/* Statistiques secondaires */}
      <div className="grid md:grid-cols-3 gap-4">
        <StatCard title="Contributions (jour)" value={data?.totalContributions ?? 0} />
        <StatCard title="Produit le plus consommé" value={data?.topProduct ?? "—"} />
        <StatCard title="Lieu le plus fréquent" value={data?.topPlace ?? "—"} />
      </div>

      {/* Dernières contributions */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Dernières contributions</h2>
          <Link to={feedHref} className="text-primary text-sm">
            Tout voir
          </Link>
        </div>

        <ul className="space-y-3">
          {(data?.recent ?? []).slice(0, 5).map((it) => (
            <li key={it.id} className="flex items-center justify-between">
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
