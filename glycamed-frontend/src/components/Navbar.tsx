import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

const link = "text-gray-600 hover:text-gray-900";
const active = "text-primary font-semibold";

export default function Navbar(){
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <header className="bg-white border-b">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="font-semibold text-lg">GlycAmed</Link>
        {user && (
          <nav className="hidden md:flex gap-6">
            <NavLink to="/" end className={({isActive})=> isActive?active:link}>Dashboard</NavLink>
            <NavLink to="/add" className={({isActive})=> isActive?active:link}>Ajouter</NavLink>
            <NavLink to="/history" className={({isActive})=> isActive?active:link}>Historique</NavLink>
            <NavLink to="/stats" className={({isActive})=> isActive?active:link}>Statistiques</NavLink>
            <NavLink to="/report" className={({isActive})=> isActive?active:link}>Rapport</NavLink>
            <NavLink to="/leaderboard" className={({isActive})=> isActive?active:link}>Classement</NavLink>
            <NavLink to="/feed" className={({isActive})=> isActive?active:link}>Feed</NavLink>
          </nav>
        )}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-muted hidden sm:block">
                {user.firstName} {user.lastName}
              </span>
              <button className="btn btn-outline" onClick={()=>{ logout(); nav("/auth?tab=login"); }}>
                Déconnexion
              </button>
            </>
          ) : (
            <Link to="/auth?tab=login" className="btn btn-primary">Se connecter</Link>
          )}
        </div>
      </div>
    </header>
  );
}
