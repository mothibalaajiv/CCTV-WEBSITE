import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Link } from "react-router-dom";
import { 
  Building2, 
  Camera, 
  PlayCircle, 
  Users, 
  ShieldCheck, 
  ArrowRight, 
  Activity, 
  Clock, 
  Server,
  CheckCircle2,
  Lock,
  Eye,
  Radio
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => api.get("/system/dashboard").then((res) => res.data),
  });

  const { data: sites } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then((res) => res.data),
  });

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center text-[#8FA2B5] text-sm font-medium">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-[#C6A66B] border-t-transparent rounded-full animate-spin" />
          <span>Loading Executive Governance Dashboard...</span>
        </div>
      </div>
    );
  }

  const activeStreams = stats?.active_streams || 0;
  const totalCameras = stats?.total_cameras || 0;
  const offlineCameras = Math.max(0, totalCameras - activeStreams);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Executive Welcome & Corporate Statement */}
      <div className="relative rounded-2xl border border-[#1E3347] bg-gradient-to-r from-[#101D2B] via-[#132537] to-[#101D2B] p-6 sm:p-8 overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-64 w-64 rounded-full bg-[#C6A66B]/5 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge variant="gold">EXECUTIVE GOVERNANCE</Badge>
              <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">ADACURVE PROMOTERS</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Property Surveillance & Asset Integrity
            </h1>
            
            <p className="text-sm text-[#8FA2B5] leading-relaxed">
              Real-time accountability, physical perimeter security metrics, and live streaming transparency across active AdaCurve real estate developments.
            </p>
            
            <div className="border-l-2 border-[#C6A66B] pl-3 py-0.5 text-xs text-[#D4B982] italic">
              "AdaCurve doesn't just provide properties; it builds trust through transparency and accountability."
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/live">
              <Button variant="default" className="gap-2 h-10 px-5 shadow-sm">
                <PlayCircle className="h-4 w-4" />
                Live Stream Feeds
              </Button>
            </Link>
            <Link to="/sites">
              <Button variant="outline" className="gap-2 h-10 px-5">
                <Building2 className="h-4 w-4 text-[#C6A66B]" />
                Explore Sites
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Trust & Assurance Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-[#1E3347] bg-[#101D2B]/90 flex items-start gap-3 shadow-sm">
          <div className="p-2 rounded-lg bg-[#162638] text-[#C6A66B] shrink-0 border border-[#1E3347]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-white">24/7 Redundant Retention</p>
            <p className="text-[11px] text-[#8FA2B5] leading-snug">Local MP4 continuous storage active across all property hubs.</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#1E3347] bg-[#101D2B]/90 flex items-start gap-3 shadow-sm">
          <div className="p-2 rounded-lg bg-[#162638] text-[#C6A66B] shrink-0 border border-[#1E3347]">
            <Radio className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-white">On-Demand Cloud Streaming</p>
            <p className="text-[11px] text-[#8FA2B5] leading-snug">Active lease polling triggers instant RTSP-to-HLS on client access.</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#1E3347] bg-[#101D2B]/90 flex items-start gap-3 shadow-sm">
          <div className="p-2 rounded-lg bg-[#162638] text-[#C6A66B] shrink-0 border border-[#1E3347]">
            <Eye className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-white">Zero Blindspot Policy</p>
            <p className="text-[11px] text-[#8FA2B5] leading-snug">Every active perimeter verified with automated heartbeat probes.</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#1E3347] bg-[#101D2B]/90 flex items-start gap-3 shadow-sm">
          <div className="p-2 rounded-lg bg-[#162638] text-[#C6A66B] shrink-0 border border-[#1E3347]">
            <Lock className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-white">Audited Access Control</p>
            <p className="text-[11px] text-[#8FA2B5] leading-snug">Role-based token isolation for clients, investors, and operators.</p>
          </div>
        </div>
      </div>

      {/* Key Operational & Portfolio Metrics */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Card className="hover:border-[#C6A66B]/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-[#8FA2B5] uppercase tracking-wider">
              Project Sites
            </CardTitle>
            <Building2 className="h-4 w-4 text-[#C6A66B]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white tracking-tight">{stats?.total_sites || 0}</div>
            <p className="text-[11px] text-[#8FA2B5] mt-1 flex items-center gap-1">
              <span className="text-[#C6A66B] font-semibold">Active Locations</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:border-[#C6A66B]/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-[#8FA2B5] uppercase tracking-wider">
              Camera Units
            </CardTitle>
            <Camera className="h-4 w-4 text-[#C6A66B]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white tracking-tight">{totalCameras}</div>
            <p className="text-[11px] text-[#8FA2B5] mt-1 flex items-center gap-1">
              <span>Monitored perimeters</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:border-[#C6A66B]/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-[#8FA2B5] uppercase tracking-wider">
              Live Feeds
            </CardTitle>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C6A66B] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C6A66B]" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#D4B982] tracking-tight">{activeStreams}</div>
            <p className="text-[11px] text-[#8FA2B5] mt-1 flex items-center gap-1">
              <span className="text-[#D4B982] font-semibold">On-Demand Streams</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:border-[#C6A66B]/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-[#8FA2B5] uppercase tracking-wider">
              Standby Units
            </CardTitle>
            <Activity className="h-4 w-4 text-[#8FA2B5]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-300 tracking-tight">{offlineCameras}</div>
            <p className="text-[11px] text-[#8FA2B5] mt-1 flex items-center gap-1">
              <span>Ready for on-demand lease</span>
            </p>
          </CardContent>
        </Card>

        <Card className="hover:border-[#C6A66B]/40 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-[#8FA2B5] uppercase tracking-wider">
              Authorized Users
            </CardTitle>
            <Users className="h-4 w-4 text-[#C6A66B]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white tracking-tight">{stats?.total_users || 0}</div>
            <p className="text-[11px] text-[#8FA2B5] mt-1 flex items-center gap-1">
              <span>Clients & Administrators</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Split: Property Sites Summary & Activity Audit Log */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-12">
        {/* Active Property Sites (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#C6A66B]" />
              Active Development Projects
            </h2>
            <Link to="/sites" className="text-xs font-medium text-[#C6A66B] hover:text-[#D4B982] flex items-center gap-1 transition-colors">
              Manage Portfolio <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {sites?.length ? (
              sites.map((site) => (
                <div 
                  key={site._id}
                  className="p-4 rounded-xl border border-[#1E3347] bg-[#101D2B]/90 hover:border-[#C6A66B]/40 transition-all flex items-center justify-between shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-sm text-white">{site.site_name}</span>
                      <Badge variant="secondary" className="font-mono text-[10px]">Site #{site.site_id}</Badge>
                      <Badge variant={site.status === "active" ? "success" : "muted"}>
                        {site.status === "active" ? "Monitored" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#8FA2B5]">
                      Local Hub: <span className="font-mono text-slate-300">{site.local_server_id || "Server 200001"}</span>
                    </p>
                  </div>

                  <Link to="/live">
                    <Button variant="outline" size="sm" className="h-8 text-xs font-medium">
                      Inspect Feeds
                    </Button>
                  </Link>
                </div>
              ))
            ) : (
              <div className="p-8 text-center border border-dashed border-[#1E3347] rounded-xl text-xs text-[#8FA2B5]">
                No property sites currently registered.
              </div>
            )}
          </div>
        </div>

        {/* Recent Audit / Movement Trail (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#C6A66B]" />
              Recent Camera Relocations
            </h2>
            <Link to="/camera-history" className="text-xs font-medium text-[#C6A66B] hover:text-[#D4B982] flex items-center gap-1 transition-colors">
              Full History <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <Card className="border-[#1E3347]">
            <CardContent className="p-4 space-y-4">
              {stats?.recent_movements?.length ? (
                stats.recent_movements.slice(0, 5).map((movement, i) => (
                  <div key={movement._id || i} className="flex items-start justify-between border-b border-[#1E3347]/60 pb-3 last:border-b-0 last:pb-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="gold" className="text-[10px] font-mono">
                          Cam #{movement.camera_code}
                        </Badge>
                        <span className="text-xs font-medium text-white">Relocated</span>
                      </div>
                      <p className="text-xs text-[#8FA2B5]">
                        From <span className="text-slate-300 font-medium">{movement.old_site || "Unassigned"}</span> &rarr;{" "}
                        <span className="text-[#D4B982] font-medium">{movement.new_site || "Site Assignment"}</span>
                      </p>
                    </div>
                    <span className="text-[11px] text-[#8FA2B5] font-mono">
                      {movement.moved_at ? new Date(movement.moved_at).toLocaleDateString() : "Recent"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 space-y-2">
                  <CheckCircle2 className="h-8 w-8 text-[#C6A66B]/50 mx-auto" />
                  <p className="text-xs font-medium text-white">All Cameras Fixed in Position</p>
                  <p className="text-[11px] text-[#8FA2B5]">Zero unscheduled relocations detected across all property sites.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
