import React from "react";

export default function SharePage() {
  const url = `${window.location.origin}/`; // dashboard
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(
    url
  )}`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Partager GlycAmed</h1>
      <p className="text-muted">
        Scanne ce QR pour ouvrir le tableau de bord sur mobile.
      </p>
      <div className="p-4 rounded-xl border inline-block bg-white">
        <img src={qr} alt="QR code" className="w-64 h-64" />
      </div>
      <div>
        <div className="text-sm text-muted mb-1">Lien direct</div>
        <code className="px-2 py-1 rounded bg-gray-100">{url}</code>
      </div>
    </div>
  );
}
