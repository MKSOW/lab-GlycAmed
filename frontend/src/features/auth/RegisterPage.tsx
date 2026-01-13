// src/features/auth/RegisterPage.tsx
import React from "react";
import { useAuth } from "./useAuth";
import { useNavigate, Link } from "react-router-dom";

export default function RegisterPage(){
  const nav = useNavigate();
  const { register, loading } = useAuth();
  type Form = { firstName: string; lastName: string; email: string; password: string };
  const [form, setForm] = React.useState<Form>({ firstName:"", lastName:"", email:"", password:"" });
  const [err,setErr] = React.useState<string | null>(null);

  const onSubmit = async (e:React.FormEvent)=> {
    e.preventDefault(); setErr(null);
    try {
      await register(form);
      nav("/");
    } catch {
      setErr("Erreur d\u2019inscription");
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <h1 className="text-2xl font-semibold mb-6">Créer un compte</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        {err && (
          <div data-testid="register-error" className="p-3 rounded-xl bg-red-50 text-danger text-sm">{err}</div>
        )}
        {( ["firstName","lastName","email","password"] as const).map((k)=>(
          <div key={k}>
            <label className="label">
              {k==="firstName"?"Prénom":k==="lastName"?"Nom":k==="email"?"Email":"Mot de passe"}
            </label>
              <input
                data-testid={`register-${k.toString().toLowerCase()}`}
                className="input"
                type={k==="password"?"password":k==="email"?"email":"text"}
                value={form[k as keyof Form]}
                onChange={e=>setForm(f=>({...f,[k]: e.target.value} as Form))}
                required
              />
          </div>
        ))}
          <button data-testid="register-button" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Création..." : "Créer mon compte"}
          </button>
      </form>
      <p className="text-sm text-muted mt-4">
        Déjà inscrit ? <Link to="/login" className="text-primary">Se connecter</Link>
      </p>
    </div>
  );
}
