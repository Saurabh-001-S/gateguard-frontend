import { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api";

interface NavItem { label: string; to: string; icon: ReactNode }

function NavEntry({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-4 py-2.5 text-sm rounded-lg transition-all
         ${isActive
           ? "bg-indigo-50 text-indigo-700 font-medium border-l-2 border-indigo-600 pl-3.5"
           : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"}`
      }
    >
      <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>
      {item.label}
    </NavLink>
  );
}

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard",   to: "/admin",            icon: <HomeIcon /> },
  { label: "Requests",    to: "/admin/requests",   icon: <InboxIcon /> },
  { label: "Students",    to: "/admin/students",   icon: <UsersIcon /> },
  { label: "Audit Logs",  to: "/admin/audit",      icon: <LogIcon /> },
  { label: "Suspicious",  to: "/admin/suspicious", icon: <AlertIcon /> },
];

const STUDENT_NAV: NavItem[] = [
  { label: "Gate Access", to: "/student",         icon: <DoorIcon /> },
  { label: "My History",  to: "/student/history", icon: <LogIcon /> },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      if (user?.role === "student") await authApi.studentLogout();
    } catch { /* ignore */ }
    logout();
    navigate("/login");
  };

  const nav = user?.role === "admin" ? ADMIN_NAV : STUDENT_NAV;
  const initials = user?.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() ?? "?";

  return (
    <aside className="w-52 flex-shrink-0 h-screen flex flex-col border-r border-gray-100 bg-white">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <h1 className="text-sm font-semibold text-gray-900">GateGuard</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          {user?.role === "admin" ? "Admin panel" : "Student portal"}
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 flex flex-col gap-0.5 overflow-y-auto">
        {nav.map(item => <NavEntry key={item.to} item={item} />)}
      </nav>

      {/* User footer */}
      <div className="px-4 py-3 border-t border-gray-100">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-medium text-indigo-700">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-800 truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left text-xs text-gray-400 hover:text-red-500 transition-colors py-1"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}

// ── Inline SVG icons (no library dependency) ──────────────────────────────────
function HomeIcon()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>; }
function InboxIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 12H16l-2 3H10L8 12H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 17 4H7a2 2 0 0 0-1.55.78z"/></svg>; }
function UsersIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function LogIcon()   { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>; }
function AlertIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>; }
function DoorIcon()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-7-5z"/><circle cx="15" cy="13" r="1" fill="currentColor"/></svg>; }
