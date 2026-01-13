type Props = { value: number; max: number; label: string; unit?: string; };
export default function Gauge({ value, max, label, unit }: Props){
  const pct = Math.min(100, Math.round((value / max) * 100));
  const radius = 48, stroke = 10, c = 2 * Math.PI * radius;
  const dash = (pct/100) * c;
  const color = pct < 60 ? "text-success" : pct <= 100 ? "text-warning" : "text-danger";
  const id = `gauge-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

  return (
  <div data-testid={id} className="card p-4 flex items-center gap-4">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} stroke="#E5E7EB" strokeWidth={stroke} fill="none"/>
        <circle
          cx="60" cy="60" r={radius}
          stroke="currentColor" strokeWidth={stroke} fill="none"
          strokeDasharray={`${dash} ${c - dash}`} strokeLinecap="round"
          className={color} transform="rotate(-90 60 60)"
        />
        <text x="60" y="64" textAnchor="middle" className="fill-gray-900 font-semibold">{pct}%</text>
      </svg>
      <div>
        <div className="text-sm text-muted">{label}</div>
        <div className="text-2xl font-semibold">{value}{unit && <span className="text-muted text-base ml-1">{unit}</span>}</div>
        <div className="text-xs text-muted">Objectif {max}{unit ?? ""} / jour</div>
      </div>
    </div>
  );
}
