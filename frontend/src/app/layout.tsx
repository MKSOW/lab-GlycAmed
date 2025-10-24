import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function AppLayout(){
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Outlet />
        </div>
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted">
        © {new Date().getFullYear()} GlycAmed — v0.1
      </footer>
    </div>
  );
}
