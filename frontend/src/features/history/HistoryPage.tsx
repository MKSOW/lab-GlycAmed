import React from "react";
import { api } from "../../lib/api";

/**
 * Historique des consommations de l’utilisateur connecté.
 * GET /api/conso/user (JWT) -> liste triée desc.
 */
export default function HistoryPage() {
  const [items, setItems] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    api.listUserConsumptions()
      .then(setItems)
      .catch(() => setErr("Impossible de charger l’historique"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Historique</h1>

      {loading && <div className="text-muted text-sm">Chargement…</div>}
      {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

      {!loading && items.length === 0 && (
        <div className="text-sm text-muted">Aucune consommation pour l’instant.</div>
      )}

      <ul className="space-y-3">
        {items.map((c:any) => (
          <li key={c._id} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{c.produit}</div>
                <div className="text-xs text-muted">
                  {new Date(c.createdAt).toLocaleString()}
                  {c.lieu ? ` • ${c.lieu}` : ""}{c.notes ? ` • ${c.notes}` : ""}
                </div>
              </div>
              <div className="text-right text-sm">
                <div>{c.sucre} g sucre</div>
                <div>{c.cafeine} mg caféine</div>
                <div>{c.calories} kcal</div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
