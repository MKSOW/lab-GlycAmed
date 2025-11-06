import React from "react";
import { api } from "../../lib/api";

/**
 * Ajouter une consommation via code-barres.
 * Envoie { barcode, lieu, notes } -> POST /api/conso (JWT)
 * Le backend appelle OpenFoodFacts, calcule (sucre/caféine/kcal) et persiste.
 */
export default function AddPage() {
  const [barcode, setBarcode] = React.useState("");
  const [lieu, setLieu] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [ok, setOk] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOk(null); setErr(null); setLoading(true);
    try {
      await api.createConsumption({ barcode, lieu, notes });
      setOk("✅ Consommation ajoutée !");
      setBarcode(""); setLieu(""); setNotes("");
    } catch (e:any) {
      setErr(e?.message || "❌ Échec de l’ajout (produit introuvable ?)");
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-semibold mb-4">Ajouter</h1>
      <p className="text-sm text-muted mb-6">Saisis un code-barres (OpenFoodFacts) + infos optionnelles.</p>

      <form onSubmit={onSubmit} className="space-y-4">
        {ok && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">{ok}</div>}
        {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

        <div>
          <label className="label">Code-barres (EAN)</label>
          <input className="input" value={barcode} onChange={e=>setBarcode(e.target.value)} required placeholder="9002490100070" />
        </div>

        <div>
          <label className="label">Lieu (optionnel)</label>
          <input className="input" value={lieu} onChange={e=>setLieu(e.target.value)} placeholder="BU, Distributeur…" />
        </div>

        <div>
          <label className="label">Notes (optionnel)</label>
          <textarea className="input min-h-[90px]" value={notes} onChange={e=>setNotes(e.target.value)} />
        </div>

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Ajout..." : "Ajouter la consommation"}
        </button>
      </form>

      <div className="text-xs text-muted mt-6">
        Astuce : teste avec Red Bull 250ml <code>9002490100070</code>, Monster 500ml <code>0070847811329</code>, Coca 330ml <code>5449000000996</code>.
      </div>
    </div>
  );
}
