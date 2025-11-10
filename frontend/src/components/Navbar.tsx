import React from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = React.useState(false);
  const { pathname } = useLocation();

  // Ne jamais rendre la navbar sur /auth
  if (pathname.startsWith("/auth")) return null;

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? "text-primary font-semibold" : "text-gray-700 hover:text-gray-900"
    }`;

  function handleLogout() {
    logout();
    nav("/auth?tab=login");
  }

  React.useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  return (
    <nav className="border-b bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4">
        <div className="h-14 flex items-center justify-between gap-2">
          {/* Left */}
          <Link to="/" className="text-lg font-semibold">GlycAmed</Link>

          {/* Center (desktop) */}
          <div className="hidden md:flex items-center gap-2">
            <NavLink to="/" end className={linkCls}>Dashboard</NavLink>

            {user ? (
              <>
                <NavLink to="/add" className={linkCls}>Ajouter</NavLink>
                <NavLink to="/history" className={linkCls}>Historique</NavLink>
                <NavLink to="/stats" className={linkCls}>Statistiques</NavLink>
                <NavLink to="/report" className={linkCls}>Rapport</NavLink>
                <NavLink to="/leaderboard" className={linkCls}>Classement</NavLink>
                <NavLink to="/feed" className={linkCls}>Feed</NavLink>
              </>
            ) : (
              <NavLink to="/share" className={linkCls}>Partager</NavLink>
            )}
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">
            {user ? (
              <button className="btn hidden md:inline-flex" onClick={handleLogout}>Déconnexion</button>
            ) : (
              <Link className="btn hidden md:inline-flex" to="/auth?tab=login">Connexion</Link>
            )}

            {/* Burger (mobile) */}
            <button
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md border hover:bg-gray-50"
              aria-label="Ouvrir le menu"
              aria-expanded={open}
              onClick={() => setOpen(o => !o)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {open && (
          <div className="md:hidden pb-3 border-t">
            <div className="flex flex-col py-2 items-start">
              <NavLink to="/" end className={linkCls} onClick={() => setOpen(false)}>Dashboard</NavLink>
              {user ? (
                <>
                  <NavLink to="/add" className={linkCls} onClick={() => setOpen(false)}>Ajouter</NavLink>
                  <NavLink to="/history" className={linkCls} onClick={() => setOpen(false)}>Historique</NavLink>
                  <NavLink to="/stats" className={linkCls} onClick={() => setOpen(false)}>Statistiques</NavLink>
                  <NavLink to="/report" className={linkCls} onClick={() => setOpen(false)}>Rapport</NavLink>
                  <NavLink to="/leaderboard" className={linkCls} onClick={() => setOpen(false)}>Classement</NavLink>
                  <NavLink to="/feed" className={linkCls} onClick={() => setOpen(false)}>Feed</NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/share" className={linkCls} onClick={() => setOpen(false)}>Partager</NavLink>
                  <NavLink to="/auth?tab=login" className={linkCls} onClick={() => setOpen(false)}>Connexion</NavLink>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
