import React from "react";

export default function SharePage() {
  const siteUrl = `${window.location.origin}/`;

  const [copied, setCopied] = React.useState(false);

  async function handleShare() {
    // ✅ Partage natif sur mobile
    if (navigator.share) {
      try {
        await navigator.share({
          title: "GlycAmed",
          text: "Découvre ton suivi GlycAmed !",
          url: siteUrl,
        });
        return;
      } catch {
        /* annulé ou non supporté */
      }
    }

    // ✅ fallback — copier le lien
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Voici le lien : " + siteUrl);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Partager GlycAmed</h1>
      <p className="text-muted">
        Partage le tableau de bord GlycAmed avec ton entourage.  
        Sur mobile, utilise le bouton ci-dessous ; sur ordinateur, copie le lien directement.
      </p>

      {/* ✅ Boutons d’action */}
      <div className="flex flex-wrap gap-3">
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

      {/* ✅ Lien affiché (toujours visible) */}
      <div className="text-sm text-muted break-all">{siteUrl}</div>

      {/* ✅ QR uniquement sur mobile */}
      <div className="md:hidden pt-6">
        <div className="text-sm font-medium mb-2">Ou scanne le QR :</div>
        <div className="rounded-xl border bg-white p-4 flex items-center justify-center">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(
              siteUrl
            )}`}
            alt="QR code"
            className="w-48 h-48"
          />
        </div>
      </div>
    </div>
  );
}
