// src/features/share/SharePage.tsx
import React from "react";
import QRCode from "qrcode";

export default function SharePage() {
  const [qr, setQr] = React.useState<string>("");
  const [copied, setCopied] = React.useState(false);

  const siteUrl = React.useMemo(() => {
    // lien vers le dashboard public
    return `${window.location.origin}/`;
  }, []);

  React.useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const dataUrl = await QRCode.toDataURL(siteUrl, {
          errorCorrectionLevel: "M",
          margin: 2,
          scale: 8,
        });
        if (isMounted) setQr(dataUrl);
      } catch {
        // ignore
      }
    })();
    return () => { isMounted = false; };
  }, [siteUrl]);

  async function handleShare() {
    // Web Share API (mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: "GlycAmed",
          text: "Rejoins-moi sur le dashboard GlycAmed",
          url: siteUrl,
        });
        return;
      } catch {
        // annulé par l'utilisateur → on tombe en fallback copie
      }
    }
    // Fallback: copier le lien
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert(siteUrl);
    }
  }

  return (
    <div className="grid md:grid-cols-[1fr,380px] gap-6 items-start">
      {/* Colonne gauche: explications + actions (mobile d'abord) */}
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Partager GlycAmed</h1>
        <p className="text-muted">
          Sur mobile, touche le bouton <b>Partager</b>. Sur ordinateur, affiche le QR pour que
          quelqu’un scanne et arrive directement sur le dashboard.
        </p>

        <div className="flex gap-3">
          <button className="btn" onClick={handleShare}>
            Partager
          </button>
          <button
            className="btn btn-secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(siteUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            Copier le lien
          </button>
        </div>

        {copied && (
          <div className="text-sm text-green-600">Lien copié ✅</div>
        )}

        <div className="text-sm text-muted break-all">
          {siteUrl}
        </div>
      </div>

      {/* Colonne droite: carte QR (plutôt desktop) */}
      <div className="card p-4">
        <div className="text-sm font-medium mb-2">QR à scanner</div>
        <div className="rounded-xl border bg-white p-4 flex items-center justify-center">
          {qr ? (
            // image QR générée en base64
            <img src={qr} alt="QR code" className="w-full h-auto max-w-[320px]" />
          ) : (
            <div className="text-muted text-sm">Génération du QR…</div>
          )}
        </div>
        <div className="text-xs text-muted mt-2">
          Scanne pour ouvrir <span className="font-mono">{siteUrl}</span>
        </div>
      </div>
    </div>
  );
}
