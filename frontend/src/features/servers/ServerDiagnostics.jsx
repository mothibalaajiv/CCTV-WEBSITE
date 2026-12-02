import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { RefreshCw, FileText, ShieldCheck, ShieldAlert } from "lucide-react";

export default function ServerDiagnostics() {
  const { data: diagnostics, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["server-diagnostics"],
    queryFn: () => api.get("/servers/diagnostics").then((res) => res.data),
    refetchInterval: 15000,
  });

  const effectiveDiagnostics = diagnostics || [];

  if (isLoading && !isRefetching && !diagnostics) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-ink-3">
        Loading edge infrastructure diagnostics...
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="p-6 sm:p-8 text-center space-y-4">
        <ShieldAlert className="h-8 w-8 text-status-err mx-auto" strokeWidth={1.5} />
        <div className="space-y-1">
          <h2 className="font-display text-xl font-normal text-ink">
            Telemetry connection unavailable
          </h2>
          <p className="text-sm text-ink-3 max-w-md mx-auto">
            {error?.message || "Unable to fetch live diagnostics from the edge server hub."}
          </p>
        </div>
        <Button onClick={() => refetch()} disabled={isRefetching} variant="outline">
          <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} strokeWidth={1.5} />
          <span>{isRefetching ? "Retrying..." : "Retry telemetry sync"}</span>
        </Button>
      </Card>
    );
  }

  const formatUptime = (seconds) => {
    if (!seconds || seconds <= 0) return "0m";
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const getCurrentFootageName = (cam) => {
    if (cam.current_footage_name) return cam.current_footage_name;
    const loc = (cam.location_name || "site_feed").trim().toLowerCase().replace(/\s+/g, "_");
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const minBlock = Math.floor(now.getMinutes() / 15) * 15;
    const timeStr = `${pad(now.getHours())}-${pad(minBlock)}-00`;
    return `${loc}_${dateStr}_${timeStr}.mp4`;
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Health &amp; telemetry"
        description="Real-time edge hub telemetry, 24/7 local recording verification, and cloud relay handshakes."
        action={
          <Button onClick={() => refetch()} disabled={isRefetching} variant="outline">
            <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} strokeWidth={1.5} />
            <span>{isRefetching ? "Refreshing..." : "Refresh telemetry"}</span>
          </Button>
        }
      />

      {effectiveDiagnostics.map((server) => (
        <Card key={server._id} className="overflow-hidden">
          {/* Server Overview Header */}
          <div className="flex flex-col gap-5 border-b border-line bg-subtle/60 p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-normal text-ink">
                  Edge hub #{server.server_id}
                </h2>
                <Badge variant={String(server.status).toLowerCase() === "online" ? "success" : "muted"}>
                  {String(server.status).toLowerCase() === "online" ? "Power on · Synced" : "Offline"}
                </Badge>
                <Badge variant={String(server.agent_status).toLowerCase() === "active" ? "secondary" : "destructive"}>
                  Agent {String(server.agent_status || "active").toLowerCase()}
                </Badge>
              </div>
              <p className="font-mono text-xs text-ink-3 tabular-nums break-all">
                {server.hostname || "On-site host"} · IP {server.ip_address} · MAC {server.mac_address}
              </p>
            </div>

            {/* Spec Sheet Metrics */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-t border-line pt-4 lg:border-t-0 lg:pt-0 lg:gap-6">
              <div>
                <div className="text-xs text-ink-3">CPU load</div>
                <div className="font-mono text-base font-medium text-ink tabular-nums">
                  {server.cpu_usage_percent}%
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-3">Memory</div>
                <div className="font-mono text-base font-medium text-ink tabular-nums">
                  {server.memory_usage_percent}%
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-3">Disk free</div>
                <div className="font-mono text-base font-medium text-ink tabular-nums">
                  {server.disk_free_gb} / {server.disk_total_gb} GB
                </div>
              </div>
              <div>
                <div className="text-xs text-ink-3">Uptime</div>
                <div className="font-mono text-base font-medium text-ink tabular-nums">
                  {formatUptime(server.uptime_seconds)}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Cameras Diagnostics */}
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-medium text-ink">
                Camera retention &amp; relay telemetry ({server.cameras?.length || 0})
              </h3>
              <p className="text-xs text-ink-3 tabular-nums">
                {server.active_recordings_count} active recorders · {server.active_cloud_streams_count} cloud relays
              </p>
            </div>

            {!server.cameras || server.cameras.length === 0 ? (
              <div className="rounded-xl border border-line bg-subtle/40 p-8 text-center text-sm text-ink-3">
                No cameras reporting diagnostics on this edge hub.
              </div>
            ) : (
              <>
                {/* Mobile Camera Telemetry Cards */}
                <div className="space-y-3 md:hidden">
                  {server.cameras.map((cam, idx) => {
                    const isPingReachable =
                      cam.ping_status === true || String(cam.ping_status).toLowerCase() === "online";
                    return (
                    <div
                      key={cam.camera_mac || idx}
                      className="rounded-xl border border-line bg-bg/50 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-ink truncate">
                            {cam.location_name || "Property zone"}
                          </p>
                          <p className="font-mono text-xs text-ink-3 tabular-nums">
                            #{cam.camera_code || "Unregistered"} · {cam.camera_ip}
                          </p>
                        </div>
                        {cam.error_message ? (
                          <Badge variant="destructive">Error</Badge>
                        ) : (
                          <Badge variant="success">Operational</Badge>
                        )}
                      </div>

                      <div className="divide-y divide-line border-t border-line text-xs">
                        <div className="flex items-center justify-between py-2 gap-2">
                          <span className="text-ink-3">Network &amp; RTSP</span>
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <Badge variant={isPingReachable ? "success" : "destructive"}>
                              {isPingReachable ? "Reachable" : "Offline"}
                            </Badge>
                            <Badge variant={cam.rtsp_reachable ? "secondary" : "destructive"}>
                              {cam.rtsp_reachable ? "RTSP active" : "RTSP failed"}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center justify-between py-2 gap-2">
                          <span className="text-ink-3">Recording</span>
                          <Badge variant={String(cam.recording_status).toLowerCase() === "active" ? "success" : "muted"}>
                            {String(cam.recording_status).toLowerCase() === "active" ? "Recording 24/7" : "Stopped"}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between py-2 gap-2">
                          <span className="text-ink-3">Cloud relay</span>
                          <Badge variant={String(cam.cloud_push_status).toLowerCase() === "active" ? "default" : "muted"}>
                            {String(cam.cloud_push_status).toLowerCase() === "active" ? "Cloud active" : "Standby"}
                          </Badge>
                        </div>
                        <div className="py-2 space-y-1">
                          <span className="text-ink-3 block">Active archive segment</span>
                          <div className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-2 break-all">
                            <FileText className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.5} />
                            <span>{getCurrentFootageName(cam)}</span>
                          </div>
                        </div>
                        {cam.error_message && (
                          <div className="py-2 text-status-err">
                            {cam.error_message}
                          </div>
                        )}
                      </div>
                    </div>
                  );})}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block rounded-xl border border-line overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Camera</TableHead>
                        <TableHead>Network &amp; RTSP</TableHead>
                        <TableHead>Local recording</TableHead>
                        <TableHead>Active archive file</TableHead>
                        <TableHead>Cloud relay</TableHead>
                        <TableHead>Verification</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {server.cameras.map((cam, idx) => {
                        const isPingReachable =
                          cam.ping_status === true || String(cam.ping_status).toLowerCase() === "online";
                        return (
                        <TableRow key={cam.camera_mac || idx}>
                          <TableCell>
                            <div className="font-medium text-ink">{cam.location_name || "Property zone"}</div>
                            <div className="font-mono text-xs text-ink-3 tabular-nums">
                              #{cam.camera_code || "Unregistered"} · {cam.camera_ip}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1 items-start">
                              <Badge variant={isPingReachable ? "success" : "destructive"}>
                                {isPingReachable ? "Ping reachable" : "Unreachable"}
                              </Badge>
                              <Badge variant={cam.rtsp_reachable ? "secondary" : "destructive"}>
                                {cam.rtsp_reachable ? "RTSP active" : "RTSP failed"}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Badge variant={String(cam.recording_status).toLowerCase() === "active" ? "success" : "muted"}>
                                {String(cam.recording_status).toLowerCase() === "active" ? "Recording 24/7" : "Stopped"}
                              </Badge>
                              <div className="font-mono text-xs text-ink-3">15m segments</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-subtle px-2.5 py-1 font-mono text-xs text-ink-2">
                              <FileText className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.5} />
                              <span className="truncate max-w-48" title={getCurrentFootageName(cam)}>
                                {getCurrentFootageName(cam)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={String(cam.cloud_push_status).toLowerCase() === "active" ? "default" : "muted"}>
                              {String(cam.cloud_push_status).toLowerCase() === "active" ? "Cloud active" : "Standby"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {cam.error_message ? (
                              <span className="text-xs text-status-err">{cam.error_message}</span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-ok">
                                <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                                <span>Operational</span>
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
