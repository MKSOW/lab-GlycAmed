// src/features/auth/LoginPage.tsx
import React from "react";
import { useAuth } from "./useAuth";
import { Link, useNavigate } from "react-router-dom";

export default function LoginPage(){
  const nav = useNavigate();
  const { login, loading } = useAuth();
  const [email,setEmail] = React.useState(""); const [password,setPassword]=React.useState("");
  const [err,setErr] = React.useState<string | null>(null);

  const onSubmit = async (e:React.FormEvent)=> {
    e.preventDefault(); setErr(null);
    try {
      await login(email, password);
      nav("/");
    } catch {
      setErr("Identifiants invalides");
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <h1 className="text-2xl font-semibold mb-6">Se connecter</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        {err && (
          <div data-testid="login-error" className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>
        )}
        <div>
          <label className="label">Email</label>
          <input data-testid="login-email" className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
        </div>
        <div>
          <label className="label">Mot de passe</label>
          <input data-testid="login-password" className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
        </div>
        <button data-testid="login-button" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
      <p className="text-sm text-muted mt-4">
        Pas de compte ? <Link to="/register" className="text-primary">Créer un compte</Link>
      </p>
    </div>
  );
}
