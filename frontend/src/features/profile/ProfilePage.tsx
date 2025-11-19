// src/features/profile/ProfilePage.tsx
import React from "react";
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
      <div className="max-w-2xl mx-auto p-6 text-center">
        <p className="text-muted">Connexion requise pour accéder au profil.</p>
      </div>
    );
  }

  const onChange = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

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
      if (password.trim()) {
        payload.password = password.trim();
      }
      await updateProfile(payload);
      setOk("Profil mis à jour avec succès.");
      if (payload.password) {
        setPassword("");
      }
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : "Mise à jour impossible";
      setErr(message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Profil</h1>
        <p className="text-muted">Consulte et mets à jour les informations de ton compte.</p>
      </header>

      <form onSubmit={onSubmit} className="card p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Prénom</label>
            <input
              className="input"
              value={form.firstName}
              onChange={onChange("firstName")}
              required
            />
          </div>
          <div>
            <label className="label">Nom</label>
            <input
              className="input"
              value={form.lastName}
              onChange={onChange("lastName")}
              required
            />
          </div>
        </div>

        <div>
          <label className="label">Email</label>
          <input
            type="email"
            className="input"
            value={form.email}
            onChange={onChange("email")}
            required
          />
        </div>

        <div>
          <label className="label">Mot de passe</label>
          <input
            type="password"
            className="input"
            placeholder="Laisser vide pour conserver"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-xs text-muted mt-1">
            Au moins 6 caractères si tu souhaites le modifier.
          </p>
        </div>

        {err && <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>}
        {ok && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">{ok}</div>}

        <div className="flex justify-end">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>

      <div className="card p-6">
        <h2 className="font-semibold mb-2">Informations générales</h2>
        <dl className="grid md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <dt className="text-muted">Identifiant</dt>
            <dd className="font-mono text-xs break-all">{user.id}</dd>
          </div>
          <div>
            <dt className="text-muted">Adresse email</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
