import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BrainCircuit, LogOut, Moon, Sun } from "lucide-react";
import { cn } from "../../lib/utils";

export function AppShell({ children }) {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    const syncAuthState = () => setIsLoggedIn(Boolean(localStorage.getItem("token")));
    syncAuthState();

    window.addEventListener("storage", syncAuthState);
    window.addEventListener("auth-changed", syncAuthState);

    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("auth-changed", syncAuthState);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  const links = useMemo(() => {
    const base = [{ to: "/", label: "Home" }];
    if (!isLoggedIn) {
      base.push({ to: "/signin", label: "Sign In" }, { to: "/signup", label: "Sign Up" });
    }
    return base;
  }, [isLoggedIn]);

  const toggleTheme = () => setTheme((current) => (current === "dark" ? "light" : "dark"));
  const isHome = location.pathname === "/";

  const logout = () => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-changed"));
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#e2e8f0_0%,_#f8fafc_45%,_#f1f5f9_100%)] text-slate-900 dark:bg-[radial-gradient(circle_at_top,_#0f172a_0%,_#020617_45%,_#000_100%)] dark:text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <div className="rounded-lg bg-slate-900 p-2 text-white dark:bg-slate-100 dark:text-slate-900">
              <BrainCircuit className="h-4 w-4" />
            </div>
            AlgoVerse
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <nav className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors dark:text-slate-300",
                    isActive && "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            {isLoggedIn && (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            )}
            </nav>
          </div>
        </div>
      </header>
      <main className={cn(isHome ? "min-h-[calc(100vh-65px)]" : "mx-auto max-w-6xl px-4 py-8")}>{children}</main>
    </div>
  );
}
