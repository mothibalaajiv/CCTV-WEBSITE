import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { PageHeader } from "../../components/ui/page-header";
import { Link } from "react-router-dom";
import {
  Building2,
  Camera,
  Play,
  Users,
  ArrowRight,
  Clock,
  CheckCircle2,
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
      <div className="flex h-80 items-center justify-center text-sm text-ink-3">
        Loading portfolio overview...
      </div>
    );
  }

  const activeStreams = stats?.active_streams || 0;
  const totalCameras = stats?.total_cameras || 0;
  const standbyCameras = Math.max(0, totalCameras - activeStreams);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Property surveillance overview"
        description="Real-time site oversight, continuous edge recording telemetry, and hardware audit logs across AdaCurve developments."
        action={
          <Link to="/live">
            <Button>
              <Play className="h-4 w-4" strokeWidth={1.5} />
              <span>View live feeds</span>
            </Button>
          </Link>
        }
      />

      {/* Key Metrics — Minimal Type-First Spec Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6 space-y-3 hover:border-line-strong">
          <div className="flex items-center justify-between text-ink-3">
            <span className="text-sm font-medium">Development sites</span>
            <Building2 className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div className="font-display text-4xl font-normal text-ink tabular-nums">
            {stats?.total_sites || 0}
          </div>
          <p className="text-xs text-ink-3">Registered estate perimeters</p>
        </Card>

        <Card className="p-6 space-y-3 hover:border-line-strong">
          <div className="flex items-center justify-between text-ink-3">
            <span className="text-sm font-medium">Camera units</span>
            <Camera className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div className="font-display text-4xl font-normal text-ink tabular-nums">
            {totalCameras}
          </div>
          <p className="text-xs text-ink-3">
            {standbyCameras} in standby, ready for lease
          </p>
        </Card>

        <Card className="p-6 space-y-3 hover:border-line-strong">
          <div className="flex items-center justify-between text-ink-3">
            <span className="text-sm font-medium">Active streams</span>
            <span className="h-2 w-2 rounded-full bg-accent" />
          </div>
          <div className="font-display text-4xl font-normal text-accent tabular-nums">
            {activeStreams}
          </div>
          <p className="text-xs text-ink-3">Currently streaming on demand</p>
        </Card>

        <Card className="p-6 space-y-3 hover:border-line-strong">
          <div className="flex items-center justify-between text-ink-3">
            <span className="text-sm font-medium">Authorized accounts</span>
            <Users className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div className="font-display text-4xl font-normal text-ink tabular-nums">
            {stats?.total_users || 0}
          </div>
          <p className="text-xs text-ink-3">Stakeholders and site managers</p>
        </Card>
      </div>

      {/* Portfolio & Audit Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Property Sites */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-normal text-ink">
              Active property sites
            </h2>
            <Link
              to="/sites"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4"
            >
              <span>Manage sites</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          <Card className="overflow-hidden">
            {sites?.length ? (
              <div className="divide-y divide-line">
                {sites.map((site) => (
                  <div
                    key={site._id}
                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-subtle/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-base font-medium text-ink">
                          {site.site_name}
                        </span>
                        <Badge variant={site.status === "active" ? "success" : "muted"}>
                          {site.status === "active" ? "Monitored" : "Standby"}
                        </Badge>
                      </div>
                      <p className="text-xs text-ink-3 font-mono tabular-nums">
                        Site #{site.site_id} · Edge hub {site.local_server_id || "Unassigned"}
                      </p>
                    </div>

                    <Link to="/live" className="shrink-0">
                      <Button variant="outline" size="sm">
                        Inspect feeds
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-ink-3">
                No property sites registered yet.
              </div>
            )}
          </Card>
        </section>

        {/* Recent Relocation Audit */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-normal text-ink">
              Recent relocations
            </h2>
            <Link
              to="/camera-history"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline underline-offset-4"
            >
              <span>Full audit log</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>

          <Card>
            <CardContent className="p-5">
              {stats?.recent_movements?.length ? (
                <div className="divide-y divide-line">
                  {stats.recent_movements.slice(0, 5).map((movement, i) => (
                    <div
                      key={movement._id || i}
                      className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium text-ink">
                            Cam #{movement.camera_code}
                          </span>
                          <span className="text-xs text-ink-3">reassigned</span>
                        </div>
                        <p className="text-xs text-ink-2">
                          {movement.old_site || "Unassigned"} &rarr;{" "}
                          <span className="font-medium text-ink">
                            {movement.new_site || "Site assignment"}
                          </span>
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-ink-3 tabular-nums flex items-center gap-1">
                        <Clock className="h-3 w-3" strokeWidth={1.5} />
                        {movement.moved_at
                          ? new Date(movement.moved_at).toLocaleDateString()
                          : "Recent"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                  <CheckCircle2 className="h-6 w-6 text-status-ok" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-ink">
                    All camera units stationary
                  </p>
                  <p className="text-xs text-ink-3">
                    No unscheduled camera relocations recorded.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
