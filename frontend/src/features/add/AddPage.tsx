import React from "react";
import { api } from "../../lib/api";

type ProductHit = {
  id: string;
  name: string;
  brand: string;
  imageUrl: string;
  barcode: string;
  nutrientsPer100g: { sugars?: number; caffeine?: number; energy_kcal?: number };
  suggestedServing?: { value: number; unit: "ml" | "g" }; // 👈 utilisé pour auto-remplir
};

export default function AddPage() {
  const [modeNoBarcode, setModeNoBarcode] = React.useState(false);

  const [barcode, setBarcode] = React.useState("");
  const [lieu, setLieu] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [qty, setQty] = React.useState<number>(250);
  const [unit, setUnit] = React.useState<"ml" | "g">("ml");

  // Recherche par nom
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<ProductHit[]>([]);
  const [loadingSearch, setLoadingSearch] = React.useState(false);
  const [selected, setSelected] = React.useState<ProductHit | null>(null);

  const [message, setMessage] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  // Déclenche la recherche après 300ms de pause
  React.useEffect(() => {
    if (!modeNoBarcode) return;
    setSelected(null);
    setErr(null);

    if (!query || query.trim().length < 2) {
      setResults([]);
      return;
    }

    const t = setTimeout(async () => {
      try {
        setLoadingSearch(true);
        const list = (await api.searchProducts(query)) as unknown as ProductHit[];
        setResults(list);
      } catch {
        setErr("Erreur de recherche produits");
      } finally {
        setLoadingSearch(false);
      }
    }, 300);

    return () => clearTimeout(t);
  }, [query, modeNoBarcode]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMessage(null);

    try {
      if (!modeNoBarcode) {
        if (!barcode.trim()) throw new Error("Saisis un code-barres.");
        await api.createConsumption({ barcode: barcode.trim(), lieu, notes, qty, unit });
      } else {
        if (!selected) throw new Error("Sélectionne un produit.");
        await api.createConsumption({ barcode: selected.barcode, lieu, notes, qty, unit });
      }

      setMessage("✅ Contribution enregistrée !");
      // reset light
      setBarcode("");
      setQuery("");
      setResults([]);
      setSelected(null);
      setNotes("");
    } catch (e: any) {
      setErr(e?.message || "Erreur d’enregistrement");
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Ajouter une consommation</h1>
        <p className="text-muted">Scanne le code-barres ou recherche par nom.</p>
      </header>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="rounded"
            checked={modeNoBarcode}
            onChange={(e) => setModeNoBarcode(e.target.checked)}
          />
          Je n’ai pas le code-barres
        </label>
      </div>

      <form onSubmit={submit} className="card p-4 space-y-4">
        {/* --- Mode code-barres --- */}
        {!modeNoBarcode ? (
          <div>
            <label className="label">Code-barres</label>
            <input
              className="input"
              placeholder="Ex. 5449000000996"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
            />
          </div>
        ) : (
          /* --- Mode recherche par nom --- */
          <>
            <div>
              <label className="label">Nom de la boisson</label>
              <input
                className="input"
                placeholder="Ex. Red Bull 250ml"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <p className="text-xs text-muted mt-1">
                Tape au moins 2 caractères, puis sélectionne le bon produit.
              </p>
            </div>

            {loadingSearch && <div className="text-sm text-muted">Recherche…</div>}

            {results.length > 0 && (
              <ul className="divide-y rounded-xl border">
                {results.map((p) => (
                  <li
                    key={p.id}
                    className={`p-3 flex items-center gap-3 cursor-pointer hover:bg-gray-50 ${
                      selected?.id === p.id ? "bg-gray-50" : ""
                    }`}
                    onClick={() => {
                      setSelected(p);
                      // 👇 Auto-remplissage quantité/unité si OFF nous a donné une portion
                      if (p.suggestedServing?.value && p.suggestedServing?.unit) {
                        setQty(p.suggestedServing.value);
                        setUnit(p.suggestedServing.unit);
                      }
                    }}
                  >
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt="" className="w-12 h-12 rounded object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded bg-gray-200" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted">
                        {p.brand || "—"} • {p.barcode}
                        {p.suggestedServing
                          ? ` • ~${p.suggestedServing.value} ${p.suggestedServing.unit}`
                          : ""}
                      </div>
                    </div>
                    {selected?.id === p.id && (
                      <span className="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-700">
                        sélectionné
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="label">Quantité</label>
            <input
              type="number"
              className="input"
              value={qty}
              min={10}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label">Unité</label>
            <select
              className="input"
              value={unit}
              onChange={(e) => setUnit(e.target.value as "ml" | "g")}
            >
              <option value="ml">ml</option>
              <option value="g">g</option>
            </select>
          </div>
          <div>
            <label className="label">Lieu (optionnel)</label>
            <input className="input" value={lieu} onChange={(e) => setLieu(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="label">Notes (optionnel)</label>
          <textarea
            className="input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}
        {message && (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">{message}</div>
        )}

        <div className="flex justify-end">
          <button className="btn btn-primary" type="submit">
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
}
