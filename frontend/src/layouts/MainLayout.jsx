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
  Activity, 
  Cloud, 
  CloudOff, 
  ShieldCheck, 
  Server, 
  Search,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { cn } from "../lib/utils";
import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { Badge } from "../components/ui/badge";

const CloudStatusBadge = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["cloud-status"],
    queryFn: () => api.get("/system/cloud-status").then((res) => res.data),
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#162638] text-[#8FA2B5] border border-[#1E3347]">
        <Cloud className="h-3.5 w-3.5 animate-pulse text-[#C6A66B]" />
        <span className="hidden sm:inline">Checking Hub...</span>
      </div>
    );
  }

  const isOnline = data?.online;

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-default shadow-sm",
        isOnline 
          ? "bg-[#C6A66B]/10 text-[#D4B982] border-[#C6A66B]/30" 
          : "bg-rose-950/30 text-rose-300 border-rose-900/40"
      )}
      title={isOnline ? "AdaCurve Cloud Streaming Hub Online" : "AdaCurve Cloud Streaming Hub Unreachable"}
    >
      <span className={cn(
        "h-1.5 w-1.5 rounded-full animate-pulse",
        isOnline ? "bg-[#C6A66B]" : "bg-rose-400"
      )} />
      <span className="hidden sm:inline tracking-wider uppercase text-[11px] font-semibold">
        {isOnline ? "Cloud Hub Active" : "Hub Offline"}
      </span>
    </div>
  );
};

const NavSectionLabel = ({ children }) => (
  <div className="px-3 pt-4 pb-1 text-[10px] font-bold tracking-widest text-[#8FA2B5]/70 uppercase">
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
        "group flex items-center justify-between rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all duration-150",
        isActive 
          ? "bg-[#162638] text-white border-l-2 border-[#C6A66B] shadow-sm font-semibold pl-2.5" 
          : "text-[#8FA2B5] hover:bg-[#162638]/60 hover:text-[#F4F5F3]"
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className={cn(
          "h-4 w-4 transition-colors",
          isActive ? "text-[#C6A66B]" : "text-[#8FA2B5] group-hover:text-[#F4F5F3]"
        )} />
        <span>{children}</span>
      </div>
      {badge && (
        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#C6A66B]/20 text-[#D4B982] border border-[#C6A66B]/30">
          {badge}
        </span>
      )}
    </Link>
  );
};

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith("/dashboard")) return "Executive Overview";
    if (path.startsWith("/live")) return "Live Property Surveillance";
    if (path.startsWith("/sites")) return "Development Sites";
    if (path.startsWith("/cameras")) return "Camera Units";
    if (path.startsWith("/servers")) return "Edge Infrastructure";
    if (path.startsWith("/troubleshooting")) return "System Diagnostics";
    if (path.startsWith("/camera-history")) return "Activity Audit Log";
    if (path.startsWith("/notifications")) return "Security Notices";
    if (path.startsWith("/users")) return "Stakeholder Access";
    return "Surveillance Portal";
  };

  return (
    <div className="flex h-screen bg-[#0B1520] text-[#F4F5F3] overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 transform border-r border-[#1E3347] bg-[#101D2B] transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col shadow-2xl",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#1E3347] px-5 bg-[#0D1824]">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            {/* Architectural Monogram Emblem */}
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#1A2D40] to-[#0D1824] border border-[#C6A66B]/40 flex items-center justify-center shadow-inner group-hover:border-[#C6A66B] transition-colors">
              <Building2 className="h-5 w-5 text-[#C6A66B]" />
            </div>
            
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white leading-tight flex items-center gap-1.5">
                AdaCurve
                <span className="text-[10px] uppercase font-semibold text-[#C6A66B] px-1.5 py-0.2 rounded bg-[#C6A66B]/15 border border-[#C6A66B]/30 tracking-widest">
                  VMS
                </span>
              </span>
              <span className="text-[10px] text-[#8FA2B5] tracking-wider uppercase font-medium">
                Promoters & Governance
              </span>
            </div>
          </Link>

          <button 
            onClick={() => setSidebarOpen(false)} 
            className="lg:hidden p-1.5 rounded-md hover:bg-[#162638] text-[#8FA2B5] hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Corporate Trust Statement Pill */}
        <div className="px-4 pt-3.5 pb-1">
          <div className="p-2.5 rounded-lg bg-[#0B1520]/80 border border-[#1E3347] text-[11px] text-[#8FA2B5] flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-[#C6A66B] shrink-0 mt-0.5" />
            <div className="leading-tight">
              <p className="font-semibold text-[#D4B982]">Verified Transparency</p>
              <p className="text-[10px] text-[#8FA2B5] mt-0.5">24/7 Redundant Site Oversight</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <NavSectionLabel>Property Oversight</NavSectionLabel>
          <NavItem to="/live" icon={Play} onClick={() => setSidebarOpen(false)} badge="LIVE">
            Live Stream Feeds
          </NavItem>
          {user?.role === "admin" && (
            <>
              <NavItem to="/sites" icon={Building2} onClick={() => setSidebarOpen(false)}>
                Development Sites
              </NavItem>
              <NavItem to="/cameras" icon={Camera} onClick={() => setSidebarOpen(false)}>
                Camera Units
              </NavItem>
            </>
          )}

          <NavSectionLabel>Governance & Analytics</NavSectionLabel>
          {user?.role === "admin" && (
            <NavItem to="/dashboard" icon={LayoutDashboard} onClick={() => setSidebarOpen(false)}>
              Executive Dashboard
            </NavItem>
          )}
          {user?.role === "admin" && (
            <>
              <NavItem to="/camera-history" icon={History} onClick={() => setSidebarOpen(false)}>
                Activity Audit Log
              </NavItem>
              <NavItem to="/notifications" icon={Bell} onClick={() => setSidebarOpen(false)}>
                Security Notices
              </NavItem>
            </>
          )}

          {user?.role === "admin" && (
            <>
              <NavSectionLabel>System Infrastructure</NavSectionLabel>
              <NavItem to="/servers" icon={Server} onClick={() => setSidebarOpen(false)}>
                Edge Servers
              </NavItem>
              <NavItem to="/troubleshooting" icon={Activity} onClick={() => setSidebarOpen(false)}>
                Health & Telemetry
              </NavItem>
              <NavItem to="/users" icon={Users} onClick={() => setSidebarOpen(false)}>
                User Management
              </NavItem>
            </>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#1E3347] bg-[#0D1824] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-[#162638] border border-[#C6A66B]/30 flex items-center justify-center text-xs font-bold text-[#D4B982]">
              {user?.username?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">{user?.username}</p>
              <p className="text-[10px] text-[#C6A66B] uppercase tracking-wider font-mono">
                {user?.role === "admin" ? "Administrator" : "Client Access"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md hover:bg-[#162638] text-[#8FA2B5] hover:text-rose-400 transition-colors"
            title="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#1E3347] bg-[#101D2B]/80 backdrop-blur-md px-4 lg:px-8 z-10">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="p-2 lg:hidden rounded-md hover:bg-[#162638] text-[#8FA2B5]"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb / Title Context */}
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-semibold tracking-wider text-[#8FA2B5] hidden sm:inline">
                AdaCurve
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[#8FA2B5]/50 hidden sm:inline" />
              <h2 className="text-sm sm:text-base font-semibold text-white tracking-tight">
                {getPageTitle()}
              </h2>
            </div>

            {/* Quick Search */}
            <div className="relative w-full max-w-xs hidden md:block ml-4">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8FA2B5]/60" />
              <input 
                type="text" 
                placeholder="Search project sites or cameras..." 
                className="w-full pl-9 pr-3 py-1.5 border border-[#1E3347] bg-[#0B1520]/80 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-[#C6A66B] focus:border-[#C6A66B] text-[#F4F5F3] placeholder:text-[#8FA2B5]/50 transition-colors"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate('/search?q=' + encodeURIComponent(e.target.value));
                  }
                }}
              />
            </div>
          </div>

          {/* Right Header Status & Actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            <CloudStatusBadge />
            
            <div className="hidden sm:flex flex-col items-end text-right border-l border-[#1E3347] pl-3">
              <span className="text-xs font-semibold text-white">{user?.username}</span>
              <span className="text-[10px] text-[#C6A66B] tracking-wider uppercase font-medium">
                {user?.role === "admin" ? "Site Admin" : "Verified Client"}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg p-2 hover:bg-[#162638] text-[#8FA2B5] hover:text-white transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        
        {/* Dynamic Route Viewport */}
        <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 relative bg-[#0B1520]">
          <Outlet />
        </div>
      </main>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
