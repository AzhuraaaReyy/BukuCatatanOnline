import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { authService } from "../services/apiServices";
import type { User } from "../types";

/* ─── Icons ─────────────────────────────────────── */
const icons = {
  dashboard: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  ),
  subjects: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
  notes: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  flashcard: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
      />
    </svg>
  ),
  review: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  ),
  tags: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
      />
    </svg>
  ),
  stats: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  ),
  menu: (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  ),
  x: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  ),
  logout: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
      />
    </svg>
  ),
  bell: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  ),
  planner: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  ),
  reminder: (
    <svg
      className="w-5 h-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  ),
  book: (
    <svg
      className="w-6 h-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  ),
};

/* ─── Nav Items ──────────────────────────────────── */
const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: icons.dashboard },
  { path: "/subjects", label: "Mata Pelajaran", icon: icons.subjects },
  { path: "/notes", label: "Catatan", icon: icons.notes },
  { path: "/flashcards", label: "Flashcard", icon: icons.flashcard },
  { path: "/review", label: "Review", icon: icons.review },
  { path: "/tags", label: "Tag", icon: icons.tags },
  { path: "/progress", label: "Statistik", icon: icons.stats },
  { path: "/planner", label: "Study Planner", icon: icons.planner },
  { path: "/reminders", label: "Reminder", icon: icons.reminder },
];

/* ─── Bottom Mobile Nav Items ─────────────────────── */
const mobileBottomNav = [
  { path: "/dashboard", label: "Dashboard", icon: icons.dashboard },
  { path: "/notes", label: "Catatan", icon: icons.notes },
  { path: "/planner", label: "Planner", icon: icons.planner },
  { path: "/reminders", label: "Reminder", icon: icons.reminder },
  { path: "/progress", label: "Statistik", icon: icons.stats },
];

/* ─── Logo ───────────────────────────────────────── */
function Logo() {
  return (
    <div className="flex items-center gap-3 px-2 py-1">
      <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-white">
        {icons.book}
      </div>
      <div>
        <p className="font-bold text-white text-sm leading-tight">
          Buku Catatan
        </p>
        <p className="text-blue-200 text-[11px] leading-tight">
          Smart Study Partner
        </p>
      </div>
    </div>
  );
}

/* ─── Sidebar Content ────────────────────────────── */
function SidebarContent({
  currentPath,
  user,
  onLogout,
  onClose,
}: {
  currentPath: string;
  user: User | null;
  onLogout: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 pt-6 pb-8 flex items-center justify-between">
        <Logo />
        {onClose && (
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            {icons.x}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, icon }) => {
          const isActive =
            currentPath === path ||
            (path !== "/" && currentPath.startsWith(path));
          return (
            <Link
              key={path}
              to={path}
              onClick={onClose}
              className={`sidebar-nav-item ${isActive ? "active" : ""}`}
            >
              <span className={isActive ? "text-navy-700" : "text-blue-200"}>
                {icon}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="px-3 pb-6 pt-4 border-t border-white/10 mt-4">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/8 mb-3">
          <div
            className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500
                          flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
          >
            {user?.name?.charAt(0)?.toUpperCase() ?? "P"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white font-semibold text-sm truncate leading-tight">
              {user?.name ?? "Pelajar"}
            </p>
            <p className="text-blue-200 text-[11px] truncate leading-tight">
              {user?.email ?? ""}
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="sidebar-nav-item text-red-300 hover:bg-red-500/20 hover:text-red-200 w-full"
        >
          {icons.logout}
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );
}

/* ─── Main Layout ────────────────────────────────── */
export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const cachedUser = await authService.getCurrentUser();
      if (cachedUser) {
        setUser(cachedUser);
      }

      try {
        const u = await authService.getMe();
        setUser(u);
      } catch (error: any) {
        if (error?.response?.status === 401) {
          await authService.logout();
          navigate("/login");
        }
      }
    };
    fetchUser();
  }, [navigate]);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await authService.logout();
    navigate("/login");
  };

  /* Active page title */
  const activeNav = navItems.find(
    (n) =>
      location.pathname === n.path ||
      (n.path !== "/" && location.pathname.startsWith(n.path)),
  );

  return (
    <div className="flex h-screen bg-study-bg overflow-hidden font-poppins">
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 sidebar shadow-sidebar">
        <SidebarContent
          currentPath={location.pathname}
          user={user}
          onLogout={handleLogout}
        />
      </aside>

      {/* ── Mobile Overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile Drawer ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 sidebar shadow-float transition-transform duration-300 lg:hidden
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <SidebarContent
          currentPath={location.pathname}
          user={user}
          onLogout={handleLogout}
          onClose={() => setMobileOpen(false)}
        />
      </aside>

      {/* ── Main Content Area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Bar */}
        <header className="bg-white border-b border-blue-50 shadow-sm px-4 sm:px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-blue-50 text-slate-600 transition-colors"
              aria-label="Open menu"
            >
              {icons.menu}
            </button>
            <div>
              <h1 className="font-bold text-navy-900 text-base sm:text-lg leading-tight">
                {activeNav?.label ?? "Dashboard"}
              </h1>
              <p className="text-slate-400 text-xs hidden sm:block">
                Buku Catatan Online
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-blue-50 text-slate-500 transition-colors">
              {icons.bell}
              <span className="notif-dot" />
            </button>
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600
                              flex items-center justify-center text-white font-bold text-sm shadow-sm"
              >
                {user?.name?.charAt(0)?.toUpperCase() ?? "P"}
              </div>
              <div className="hidden md:block text-left">
                <p className="font-semibold text-xs text-navy-900 leading-tight">
                  {user?.name ?? "Pelajar"}
                </p>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Pelajar
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Main Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 lg:pb-6">
          <Outlet />
        </main>

        {/* ── Mobile Sticky Bottom Bar ── */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-blue-100 shadow-float z-30 px-2 py-1.5 flex justify-around items-center">
          {mobileBottomNav.map(({ path, label, icon }) => {
            const isActive =
              location.pathname === path ||
              (path !== "/" && location.pathname.startsWith(path));
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                  isActive
                    ? "text-navy-700 font-bold scale-105"
                    : "text-slate-400 font-medium hover:text-navy-600"
                }`}
              >
                <span
                  className={`text-xl ${isActive ? "text-navy-700" : "text-slate-400"}`}
                >
                  {icon}
                </span>
                <span className="text-[10px] mt-0.5 leading-none">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
