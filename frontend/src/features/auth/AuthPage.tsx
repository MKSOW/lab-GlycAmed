// src/features/auth/AuthPage.tsx
import React from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "./useAuth";

type TabKey = "login" | "register";

export default function AuthPage() {
  const [params, setParams] = useSearchParams();
  const initialTab = (params.get("tab") as TabKey) || "login";
  const [tab, setTab] = React.useState<TabKey>(initialTab);

  const onTab = (key: TabKey) => {
    setTab(key);
    setParams({ tab: key });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-start sm:items-center justify-center px-4 py-10 relative">
      {/* 🔙 Bouton retour Dashboard */}
      <Link
        to="/"
        className="absolute top-4 left-4 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
      >
        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Retour au Dashboard
      </Link>

      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
            GlycAmed
          </h1>
        </div>

        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="flex gap-1 p-2 bg-gray-100">
            <button
              onClick={() => onTab("login")}
              className={`flex-1 h-10 rounded-xl text-sm font-medium transition
                ${tab === "login"
                  ? "bg-white shadow-sm text-gray-900"
                  : "text-gray-600 hover:text-gray-900"}`}
            >
              Connexion
            </button>
            <button
              onClick={() => onTab("register")}
              className={`flex-1 h-10 rounded-xl text-sm font-medium transition
                ${tab === "register"
                  ? "bg-white shadow-sm text-gray-900"
                  : "text-gray-600 hover:text-gray-900"}`}
            >
              Inscription
            </button>
          </div>

          <div className="p-6">
                {tab === "login" ? (
                  <LoginForm switchToRegister={() => onTab("register")} />
                ) : (
                  <RegisterForm switchToLogin={() => onTab("login")} />
                )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------- LOGIN FORM --------- */
function LoginForm({ switchToRegister }: { switchToRegister: () => void }) {
  const nav = useNavigate();
  const { login, loading } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await login(email, password);
      nav("/"); // redirige au dashboard après connexion réussie
    } catch (error) {
      const message =
        error instanceof Error && error.message ? error.message : "Identifiants invalides";
      setErr(message);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-xl font-semibold">Se connecter</h2>
      {err && (
        <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">
          {err}
        </div>
      )}

      <div>
        <label className="label">Email</label>
        <input
          data-testid="login-email"
          className="input"
          type="email"
          placeholder="exemple@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="label">Mot de passe</label>
        <input
          data-testid="login-password"
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <button data-testid="login-button" className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Connexion..." : "Se connecter"}
      </button>

      <p className="text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <button
          type="button"
          onClick={switchToRegister}
          className="text-primary underline underline-offset-2"
        >
          Créez-en un.
        </button>
      </p>
    </form>
  );
}

/* --------- REGISTER FORM --------- */
function RegisterForm({ switchToLogin }: { switchToLogin: () => void }) {
  const { register, loading } = useAuth();
  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [err, setErr] = React.useState<string | null>(null);
  const [ok, setOk] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setOk(false);
    try {
      await register(form);
      setOk(true);
      switchToLogin();
    } catch (error) {
      const message =
        error instanceof Error && error.message ? error.message : "Erreur d’inscription";
      setErr(message);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-xl font-semibold">Créer un compte</h2>

      {ok && (
        <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
          ✅ Compte créé avec succès ! Connectez-vous pour continuer.
        </div>
      )}

      {err && (
        <div className="p-3 rounded-xl bg-red-50 text-danger text-sm">
          {err}
        </div>
      )}

      <div>
        <label className="label">Prénom</label>
        <input
          data-testid="register-firstname"
          className="input"
          value={form.firstName}
          onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
          required
        />
      </div>

      <div>
        <label className="label">Nom</label>
        <input
          data-testid="register-lastname"
          className="input"
          value={form.lastName}
          onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
          required
        />
      </div>

      <div>
        <label className="label">Email</label>
        <input
          data-testid="register-email"
          className="input"
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          required
        />
      </div>

      <div>
        <label className="label">Mot de passe</label>
        <input
          data-testid="register-password"
          className="input"
          type="password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          required
        />
      </div>

      <button data-testid="register-button" className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Création..." : "Créer mon compte"}
      </button>

      <p className="text-center text-sm text-muted">
        Déjà inscrit ?{" "}
        <button
          type="button"
          onClick={switchToLogin}
          className="text-primary underline underline-offset-2"
        >
          Se connecter
        </button>
      </p>
    </form>
  );
}
