import {
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Code2,
  History,
  Settings,
  TerminalSquare
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useActiveReview } from "../app/queries";

const links = [
  { to: "/", label: "Dashboard", icon: BarChart3, end: true },
  { to: "/challenges", label: "Challenges", icon: BookOpenCheck },
  { to: "/guide", label: "Issue Guide", icon: BookOpen },
  { to: "/review", label: "Review Lab", icon: Code2 },
  { to: "/history", label: "Review History", icon: History }
];

export function AppShell() {
  const { data: activeReview } = useActiveReview();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-panel lg:flex lg:flex-col">
        <div className="flex items-center gap-3 border-b border-line p-6">
          <div className="rounded-lg bg-primary-strong p-2 text-canvas">
            <TerminalSquare size={24} />
          </div>
          <div>
            <div className="text-xl font-bold">PR Practice</div>
            <div className="text-xs font-mono uppercase tracking-widest text-muted">
              Review deliberately
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-2 p-4">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-success text-canvas"
                    : "text-muted hover:bg-raised hover:text-ink"
                }`
              }
            >
              <Icon size={18} />
              {label}
              {label === "Review Lab" && activeReview ? (
                <span className="ml-auto h-2 w-2 rounded-full bg-warning" />
              ) : null}
            </NavLink>
          ))}
        </nav>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `m-4 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold ${
              isActive ? "bg-raised text-primary" : "text-muted hover:bg-raised hover:text-ink"
            }`
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>
      </aside>
      <main className="min-h-screen lg:ml-64">
        <div className="border-b border-line bg-panel px-5 py-3 lg:hidden">
          <NavLink to="/" className="font-bold text-primary">
            PR Practice
          </NavLink>
          <span className="ml-4 text-xs text-muted">Review Lab requires desktop width</span>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
