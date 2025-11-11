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
      isActive ? "text-primary font-semibold" : "text-gray-700 hover:text-gray-900"
    }`;

  function handleLogout() {
    logout();
    setOpen(false);
    nav("/auth?tab=login");
  }

  // Fermer le menu mobile à chaque navigation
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

            {/* Partager: uniquement dans le menu burger (mobile), donc pas ici */}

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

          {/* RIGHT — actions desktop + burger aligné à droite */}
          <div className="flex items-center gap-2">
            {/* Connexion / Déconnexion (desktop seulement) */}
            {isAuthed ? (
              <button
                className="hidden md:inline-flex px-3 py-1.5 rounded-md text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 transition"
                onClick={handleLogout}
              >
                Déconnexion
              </button>
            ) : (
              <Link
                to="/auth?tab=login"
                className="hidden md:inline-flex px-3 py-1.5 rounded-md text-sm font-medium text-primary border border-primary/20 hover:bg-primary/5 transition"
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

        {/* MENU MOBILE (dropdown) */}
        {open && (
          <div className="md:hidden border-t">
            <div className="flex flex-col py-2 items-start">
              <NavLink to="/" end className={linkCls}>
                Dashboard
              </NavLink>

              {/* Partager: visible uniquement dans le menu burger */}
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

            {/* Bouton Déconnexion en bas du menu burger (rouge) quand connecté */}
            {isAuthed && (
              <div className="px-3 pb-3">
                <button
                  className="w-full px-3 py-2 rounded-md text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 transition"
                  onClick={handleLogout}
                >
                  Déconnexion
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
