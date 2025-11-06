import React from "react";
import { api } from "../../lib/api";

/**
 * Classement simple (local) sur les 30 derniers jours :
 * - Top produits (par occurrences)
 * - Top lieux (par occurrences)
 * Si plus tard tu exposes un vrai endpoint, on pluggera directement.
 */
export default function LeaderboardPage(){
  const [items, setItems] = React.useState<any[]>([]);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(()=> {
    api.listUserConsumptions()
      .then((all)=> {
        const d30 = Date.now() - 30*24*3600*1000;
        setItems(all.filter((x:any)=> new Date(x.createdAt).getTime() >= d30));
      })
      .catch(()=> setErr("Impossible de charger le classement"));
  },[]);

  const tally = (arr:any[], key:'produit'|'lieu') => {
    const map = new Map<string, number>();
    for (const it of arr) {
      const k = (it[key] || "—") as string;
      map.set(k, (map.get(k)||0)+1);
    }
    return [...map.entries()].sort((a,b)=> b[1]-a[1]).slice(0,10);
  };

  const topProducts = tally(items, 'produit');
  const topPlaces   = tally(items, 'lieu');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Classement</h1>
      {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="font-semibold mb-2">Top produits (30 jours)</div>
          <ol className="list-decimal pl-5 space-y-1 text-sm">
            {topProducts.map(([name,count])=>(
              <li key={name} className="flex justify-between">
                <span>{name}</span><span className="text-muted">{count}</span>
              </li>
            ))}
            {topProducts.length===0 && <div className="text-muted text-sm">Aucune donnée.</div>}
          </ol>
        </div>

        <div className="card p-4">
          <div className="font-semibold mb-2">Top lieux (30 jours)</div>
          <ol className="list-decimal pl-5 space-y-1 text-sm">
            {topPlaces.map(([name,count])=>(
              <li key={name} className="flex justify-between">
                <span>{name}</span><span className="text-muted">{count}</span>
              </li>
            ))}
            {topPlaces.length===0 && <div className="text-muted text-sm">Aucune donnée.</div>}
          </ol>
        </div>
      </div>
    </div>
  );
}
