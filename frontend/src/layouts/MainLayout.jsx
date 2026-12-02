import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Camera,
  Users,
  Play,
  History,
  Bell,
  LogOut,
  Menu,
  X,
  Activity,
  Server,
  Search,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useState } from "react";
import { cn } from "../lib/utils";
import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import logoImg from "../../logo/Logo.png";

const CloudStatusBadge = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["cloud-status"],
    queryFn: () => api.get("/system/cloud-status").then((res) => res.data),
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-line bg-subtle px-2.5 py-1.5 text-xs font-medium text-ink-3">
        <span className="h-2 w-2 rounded-full bg-ink-3 animate-pulse" />
        <span className="hidden sm:inline">Checking hub</span>
      </div>
    );
  }

  const isOnline = data?.online;

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors shrink-0",
        isOnline
          ? "border-status-ok-line bg-status-ok-bg text-status-ok"
          : "border-status-err-line bg-status-err-bg text-status-err"
      )}
      title={isOnline ? "AdaCurve Cloud Streaming Hub online" : "AdaCurve Cloud Streaming Hub unreachable"}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full shrink-0",
          isOnline ? "bg-status-ok" : "bg-status-err"
        )}
      />
      <span className="hidden sm:inline">
        {isOnline ? "Cloud hub active" : "Hub offline"}
      </span>
      <span className="sm:hidden">
        {isOnline ? "Online" : "Offline"}
      </span>
    </div>
  );
};

const NavSectionLabel = ({ children }) => (
  <div className="px-3 pt-5 pb-1.5 text-xs font-medium text-ink-3">
    {children}
  </div>
);

const NavItem = ({ to, icon: Icon, children, onClick, badge }) => {
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        "group flex min-h-11 lg:min-h-10 items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
        isActive
          ? "bg-surface text-ink border border-line"
          : "text-ink-2 hover:bg-muted/60 hover:text-ink border border-transparent"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            isActive ? "text-accent" : "text-ink-3 group-hover:text-ink"
          )}
          strokeWidth={1.5}
        />
        <span className="truncate">{children}</span>
      </div>
      {badge && (
        <span className="shrink-0 rounded-md bg-accent-soft px-1.5 py-0.5 text-xs font-medium text-accent">
          {badge}
        </span>
      )}
    </Link>
  );
};

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarPath, setSidebarPath] = useState(null);
  const [searchPath, setSearchPath] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const location = useLocation();

  const sidebarOpen = sidebarPath === location.pathname;
  const mobileSearchOpen = searchPath === location.pathname;
  const setSidebarOpen = (open) => setSidebarPath(open ? location.pathname : null);
  const setMobileSearchOpen = (openOrUpdater) => {
    const next = typeof openOrUpdater === "function" ? openOrUpdater(mobileSearchOpen) : openOrUpdater;
    setSearchPath(next ? location.pathname : null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const submitSearch = (value) => {
    const trimmed = value.trim();
    if (trimmed) {
      navigate("/search?q=" + encodeURIComponent(trimmed));
      setMobileSearchOpen(false);
      setSidebarOpen(false);
    }
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard")) return "Executive overview";
    if (path.startsWith("/live")) return "Live surveillance";
    if (path.startsWith("/sites")) return "Development sites";
    if (path.startsWith("/cameras")) return "Camera units";
    if (path.startsWith("/servers")) return "Edge hubs";
    if (path.startsWith("/troubleshooting")) return "System diagnostics";
    if (path.startsWith("/camera-history")) return "Relocation log";
    if (path.startsWith("/notifications")) return "Security notices";
    if (path.startsWith("/users")) return "Stakeholder access";
    if (path.startsWith("/search")) return "Portfolio search";
    return "Surveillance portal";
  };

  return (
    <div className="flex h-dvh bg-bg text-ink overflow-hidden safe-top">
      {/* Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] lg:w-64 flex-col border-r border-line bg-subtle transition-transform duration-200 lg:static lg:translate-x-0 safe-bottom",
          sidebarOpen ? "translate-x-0 shadow-float" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <Link to={user?.role === "admin" ? "/dashboard" : "/live"} className="flex items-center gap-2 min-w-0">
            <img
              src={logoImg}
              alt="AdaCurve logo"
              width={66}
              height={36}
              className="h-9 w-auto object-contain shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-base text-ink leading-tight">
                AdaCurve
              </span>
              <span className="text-xs text-ink-3 leading-tight truncate">
                Property oversight
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-lg text-ink-3 hover:bg-muted hover:text-ink"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <NavSectionLabel>Property oversight</NavSectionLabel>
          <NavItem to="/live" icon={Play} onClick={() => setSidebarOpen(false)} badge="Live">
            Live stream feeds
          </NavItem>
          {user?.role === "admin" && (
            <>
              <NavItem to="/sites" icon={Building2} onClick={() => setSidebarOpen(false)}>
                Development sites
              </NavItem>
              <NavItem to="/cameras" icon={Camera} onClick={() => setSidebarOpen(false)}>
                Camera units
              </NavItem>
            </>
          )}

          <NavSectionLabel>Governance &amp; audit</NavSectionLabel>
          {user?.role === "admin" && (
            <>
              <NavItem to="/dashboard" icon={LayoutDashboard} onClick={() => setSidebarOpen(false)}>
                Executive overview
              </NavItem>
              <NavItem to="/camera-history" icon={History} onClick={() => setSidebarOpen(false)}>
                Relocation log
              </NavItem>
              <NavItem to="/notifications" icon={Bell} onClick={() => setSidebarOpen(false)}>
                Security notices
              </NavItem>
            </>
          )}

          {user?.role === "admin" && (
            <>
              <NavSectionLabel>Infrastructure</NavSectionLabel>
              <NavItem to="/servers" icon={Server} onClick={() => setSidebarOpen(false)}>
                Edge hubs
              </NavItem>
              <NavItem to="/troubleshooting" icon={Activity} onClick={() => setSidebarOpen(false)}>
                Health &amp; telemetry
              </NavItem>
              <NavItem to="/users" icon={Users} onClick={() => setSidebarOpen(false)}>
                Stakeholder access
              </NavItem>
            </>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="flex items-center justify-between border-t border-line px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-xs font-medium text-accent">
              {user?.username?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="truncate">
              <p className="truncate text-sm font-medium text-ink">{user?.username}</p>
              <p className="text-xs text-ink-3">
                {user?.role === "admin" ? "Administrator" : "Client access"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-lg text-ink-3 hover:bg-muted hover:text-accent transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 h-dvh overflow-hidden">
        {/* Top Header */}
        <header className="shrink-0 border-b border-line bg-surface px-3 sm:px-4 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-2 hover:bg-subtle lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>

              <div className="flex items-center gap-2 min-w-0">
                <span className="hidden text-xs font-medium text-ink-3 sm:inline">
                  AdaCurve
                </span>
                <ChevronRight className="hidden h-3.5 w-3.5 text-ink-3 sm:inline" strokeWidth={1.5} />
                <span className="truncate text-sm font-medium text-ink">
                  {getPageTitle()}
                </span>
              </div>

              {/* Desktop Quick Search */}
              <div className="relative ml-4 hidden w-full max-w-xs md:block">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  aria-label="Search sites or cameras"
                  placeholder="Search sites or cameras..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="h-9 w-full rounded-lg border border-line bg-bg pl-9 pr-3 text-sm text-ink placeholder:text-ink-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      submitSearch(searchValue);
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                aria-label={mobileSearchOpen ? "Close search" : "Search sites or cameras"}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-2 hover:bg-subtle md:hidden"
              >
                {mobileSearchOpen ? (
                  <X className="h-5 w-5" strokeWidth={1.5} />
                ) : (
                  <Search className="h-5 w-5" strokeWidth={1.5} />
                )}
              </button>

              <CloudStatusBadge />

              <div className="hidden sm:flex items-center gap-2 border-l border-line pl-3">
                <span className="text-sm font-medium text-ink">{user?.username}</span>
              </div>
            </div>
          </div>

          {/* Expandable Mobile Search Strip */}
          {mobileSearchOpen && (
            <div className="border-t border-line py-3 md:hidden">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  aria-label="Search sites or cameras"
                  placeholder="Search sites or cameras..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  autoFocus
                  className="h-11 w-full rounded-lg border border-line bg-bg pl-9 pr-3 text-sm text-ink placeholder:text-ink-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      submitSearch(searchValue);
                    }
                  }}
                />
              </div>
            </div>
          )}
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 overflow-y-auto bg-bg px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 safe-bottom">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
