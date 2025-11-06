import React from "react";
import { api } from "../../lib/api";

/**
 * Rapport simple : export CSV des consommations de l’utilisateur.
 * Utilise GET /api/conso/user
 */
export default function ReportPage() {
  const [items, setItems] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    api.listUserConsumptions()
      .then(setItems)
      .catch(() => setErr("Impossible de charger les données"))
      .finally(() => setLoading(false));
  }, []);

  const exportCSV = () => {
    const header = ["date", "produit", "lieu", "notes", "sucre_g", "cafeine_mg", "calories_kcal"];
    const rows = items.map(i => [
      new Date(i.createdAt).toISOString(),
      `"${(i.produit||"").replace(/"/g,'""')}"`,
      `"${(i.lieu||"").replace(/"/g,'""')}"`,
      `"${(i.notes||"").replace(/"/g,'""')}"`,
      i.sucre, i.cafeine, i.calories
    ]);
    const csv = [header.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "glycamed_report.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Rapport</h1>
        <button className="btn btn-primary" onClick={exportCSV} disabled={loading || items.length===0}>
          Télécharger CSV
        </button>
      </div>

      {loading && <div className="text-muted text-sm">Chargement…</div>}
      {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

      <div className="card p-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-2 pr-4">Date</th>
              <th className="py-2 pr-4">Produit</th>
              <th className="py-2 pr-4">Lieu</th>
              <th className="py-2 pr-4">Sucre (g)</th>
              <th className="py-2 pr-4">Caféine (mg)</th>
              <th className="py-2 pr-4">Calories</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i:any)=>(
              <tr key={i._id} className="border-t">
                <td className="py-2 pr-4">{new Date(i.createdAt).toLocaleString()}</td>
                <td className="py-2 pr-4">{i.produit}</td>
                <td className="py-2 pr-4">{i.lieu || "—"}</td>
                <td className="py-2 pr-4">{i.sucre}</td>
                <td className="py-2 pr-4">{i.cafeine}</td>
                <td className="py-2 pr-4">{i.calories}</td>
              </tr>
            ))}
            {(!loading && items.length===0) && (
              <tr><td className="py-3 text-muted" colSpan={6}>Aucune donnée.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
