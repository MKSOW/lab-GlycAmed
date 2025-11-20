// src/features/profile/ProfilePage.tsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
};

export default function ProfilePage() {
  const { user, updateProfile, loading } = useAuth();
  const [form, setForm] = React.useState<FormState>({ firstName: "", lastName: "", email: "" });
  const [password, setPassword] = React.useState("");
  const [editing, setEditing] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [ok, setOk] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        email: user.email ?? "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center space-y-4">
        <p className="text-muted">Connexion requise pour accéder au profil.</p>
        <Link to="/auth?tab=login" className="btn btn-primary inline-flex">Se connecter</Link>
      </div>
    );
  }

  const onChange = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOk(null);
    try {
      const payload: Record<string, string> = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
      };
      if (password.trim()) payload.password = password.trim();

      await updateProfile(payload);
      setOk("Profil mis à jour avec succès.");
      setPassword("");
      setEditing(false);
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : "Mise à jour impossible";
      setErr(message);
    }
  };

  /* -------------------- VIEW MODE -------------------- */
  if (!editing) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Profil</h1>
            <p className="text-muted">Tes informations de compte.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setEditing(true)}>
            Modifier
          </button>
        </header>

        {ok && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">{ok}</div>}
        {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

        <div className="card p-6">
          <dl className="grid md:grid-cols-2 gap-x-8 gap-y-4">
            <div>
              <dt className="text-muted text-sm">Prénom</dt>
              <dd className="text-lg">{user.firstName}</dd>
            </div>
            <div>
              <dt className="text-muted text-sm">Nom</dt>
              <dd className="text-lg">{user.lastName}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="text-muted text-sm">Email</dt>
              <dd className="text-lg">{user.email}</dd>
            </div>
          </dl>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold mb-2">Informations techniques</h2>
          <dl className="grid md:grid-cols-2 gap-x-8 gap-y-2 text-sm">
            <div>
              <dt className="text-muted">Identifiant</dt>
              <dd className="font-mono text-xs break-all">{user.id}</dd>
            </div>
          </dl>
        </div>
      </div>
    );
  }

  /* -------------------- EDIT MODE -------------------- */
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Modifier le profil</h1>
          <p className="text-muted">Mets à jour tes informations.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn" type="button" onClick={() => { setEditing(false); setErr(null); setOk(null); setPassword(""); }}>
            Annuler
          </button>
          <button
            form="profile-edit-form"
            className="btn btn-primary"
            type="submit"
            disabled={loading}
          >
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </header>

      {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}

      <form id="profile-edit-form" onSubmit={onSubmit} className="card p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Prénom</label>
            <input className="input" value={form.firstName} onChange={onChange("firstName")} required />
          </div>
          <div>
            <label className="label">Nom</label>
            <input className="input" value={form.lastName} onChange={onChange("lastName")} required />
          </div>
        </div>

        <div>
          <label className="label">Email</label>
          <input type="email" className="input" value={form.email} onChange={onChange("email")} required />
        </div>

        <div>
          <label className="label">Nouveau mot de passe (optionnel)</label>
          <input
            type="password"
            className="input"
            placeholder="Laisser vide pour conserver"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-xs text-muted mt-1">Au moins 6 caractères si tu souhaites le modifier.</p>
        </div>
      </form>
    </div>
  );
}
