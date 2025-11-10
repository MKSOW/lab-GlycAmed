import React from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

export default function Navbar() {
  const { token, logout } = useAuth();
  const isAuthenticated = Boolean(token);
  const nav = useNavigate();
  const location = useLocation();
  const [open, setOpen] = React.useState(false);

  // Ferme le menu mobile à chaque changement de route
  React.useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition ${
      isActive ? "text-primary font-semibold" : "text-gray-700 hover:text-gray-900"
    }`;

  function handleLogout() {
    logout();
    nav("/"); // retour au dashboard public
  }

  return (
    <nav className="border-b bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4">
        <div className="h-14 flex items-center justify-between gap-4">
          {/* LEFT — Logo */}
          <Link to="/" className="text-lg font-semibold select-none">
            GlycAmed
          </Link>

          {/* CENTER — Liens visibles uniquement si connecté (desktop) */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-2">
              <NavLink to="/" end className={linkCls}>Dashboard</NavLink>
              <NavLink to="/add" className={linkCls}>Ajouter</NavLink>
              <NavLink to="/history" className={linkCls}>Historique</NavLink>
              <NavLink to="/stats" className={linkCls}>Statistiques</NavLink>
              <NavLink to="/report" className={linkCls}>Rapport</NavLink>
              <NavLink to="/leaderboard" className={linkCls}>Classement</NavLink>
              <NavLink to="/feed" className={linkCls}>Feed</NavLink>
            </div>
          )}

          {/* RIGHT — Actions (connexion ou déconnexion) + burger */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <button className="btn hidden md:inline-flex" onClick={handleLogout}>
                Déconnexion
              </button>
            ) : (
              <Link to="/auth?tab=login" className="btn hidden md:inline-flex">
                Connexion
              </Link>
            )}

            {/* Burger (mobile seulement) */}
            <button
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md border hover:bg-gray-50"
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>

        {/* MENU MOBILE */}
        {open && (
          <div className="md:hidden pb-3 border-t">
            <div className="flex flex-col py-2">
              {isAuthenticated ? (
                <>
                  <NavLink to="/" end className={linkCls}>Dashboard</NavLink>
                  <NavLink to="/add" className={linkCls}>Ajouter</NavLink>
                  <NavLink to="/history" className={linkCls}>Historique</NavLink>
                  <NavLink to="/stats" className={linkCls}>Statistiques</NavLink>
                  <NavLink to="/report" className={linkCls}>Rapport</NavLink>
                  <NavLink to="/leaderboard" className={linkCls}>Classement</NavLink>
                  <NavLink to="/feed" className={linkCls}>Feed</NavLink>

                  <div className="mt-2 pt-2 border-t">
                    <button className="btn w-full" onClick={handleLogout}>
                      Déconnexion
                    </button>
                  </div>
                </>
              ) : (
                <Link to="/auth?tab=login" className="btn w-full mt-3">
                  Connexion
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
