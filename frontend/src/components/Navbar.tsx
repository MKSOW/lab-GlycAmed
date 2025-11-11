// src/components/Navbar.tsx
import React from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

export default function Navbar() {
  const { user, token, logout } = useAuth();
  const isAuthed = Boolean(user || token);
  const nav = useNavigate();
  const location = useLocation();
  const [open, setOpen] = React.useState(false);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? "text-primary font-semibold"
        : "text-gray-700 hover:text-gray-900"
    }`;

  function handleLogout() {
    logout();
    nav("/auth?tab=login");
  }

  // Fermer le menu mobile à chaque changement d’URL
  React.useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  return (
    <nav className="border-b bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4">
        <div className="h-14 flex items-center justify-between gap-2">
          {/* LEFT — Logo */}
          <Link to="/" className="text-lg font-semibold">
            GlycAmed
          </Link>

          {/* CENTER — Liens (desktop) */}
          <div className="hidden md:flex items-center gap-2">
            <NavLink to="/" end className={linkCls}>
              Dashboard
            </NavLink>
            <NavLink to="/share" className={linkCls}>
              Partager
            </NavLink>

            {isAuthed && (
              <>
                <NavLink to="/add" className={linkCls}>
                  Ajouter
                </NavLink>
                <NavLink to="/history" className={linkCls}>
                  Historique
                </NavLink>
                <NavLink to="/stats" className={linkCls}>
                  Statistiques
                </NavLink>
                <NavLink to="/report" className={linkCls}>
                  Rapport
                </NavLink>
                <NavLink to="/leaderboard" className={linkCls}>
                  Classement
                </NavLink>
                <NavLink to="/feed" className={linkCls}>
                  Feed
                </NavLink>
              </>
            )}
          </div>

          {/* RIGHT — actions desktop + burger mobile (aligné à droite) */}
          <div className="flex items-center gap-2">
            {/* Connexion / Déconnexion (desktop) */}
            {isAuthed ? (
              <button
                className="btn hidden md:inline-flex"
                onClick={handleLogout}
              >
                Déconnexion
              </button>
            ) : (
              <Link
                to="/auth?tab=login"
                className="btn hidden md:inline-flex"
              >
                Connexion
              </Link>
            )}

            {/* Burger (mobile) */}
            <button
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md border hover:bg-gray-50"
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>

        {/* MENU MOBILE */}
        {open && (
          <div className="md:hidden pb-3 border-t">
            <div className="flex flex-col py-2 items-start">
              <NavLink to="/" end className={linkCls}>
                Dashboard
              </NavLink>
              <NavLink to="/share" className={linkCls}>
                Partager
              </NavLink>

              {isAuthed ? (
                <>
                  <NavLink to="/add" className={linkCls}>
                    Ajouter
                  </NavLink>
                  <NavLink to="/history" className={linkCls}>
                    Historique
                  </NavLink>
                  <NavLink to="/stats" className={linkCls}>
                    Statistiques
                  </NavLink>
                  <NavLink to="/report" className={linkCls}>
                    Rapport
                  </NavLink>
                  <NavLink to="/leaderboard" className={linkCls}>
                    Classement
                  </NavLink>
                  <NavLink to="/feed" className={linkCls}>
                    Feed
                  </NavLink>

                  <button className="btn mt-2" onClick={handleLogout}>
                    Déconnexion
                  </button>
                </>
              ) : (
                <Link to="/auth?tab=login" className="btn mt-2">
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
