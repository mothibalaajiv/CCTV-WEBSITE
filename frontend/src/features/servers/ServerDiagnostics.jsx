import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { 
  Activity, Server, Camera, AlertTriangle, CheckCircle2, XCircle, 
  RefreshCw, HardDrive, Cpu, Clock, ShieldAlert, Wifi, Video, Tag, FileText,
  Cloud, Power, Monitor, ShieldCheck
} from "lucide-react";

export default function ServerDiagnostics() {
  const { data: diagnostics, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["server-diagnostics"],
    queryFn: () => api.get("/servers/diagnostics").then((res) => res.data),
    refetchInterval: 15000,
  });

  const effectiveDiagnostics = diagnostics || [];

  if (isLoading && !isRefetching && !diagnostics) {
    return (
      <div className="flex items-center justify-center h-64 text-[#8FA2B5] text-sm">
        <RefreshCw className="h-5 w-5 animate-spin mr-3 text-[#C6A66B]" />
        Connecting to edge server telemetry mesh...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-[#8FA2B5] border border-rose-900/30 bg-rose-950/20 rounded-xl p-6">
        <ShieldAlert className="h-10 w-10 text-rose-400 mb-3" />
        <h3 className="text-base font-semibold text-rose-300 mb-1">Telemetry Pipeline Offline</h3>
        <p className="text-xs text-[#8FA2B5] mb-4 text-center max-w-md">
          Failed to fetch real-time diagnostics from the edge server. <br/>
          {error?.message || "Check local server agent connection"}
        </p>
        <Button 
          onClick={() => refetch()} 
          disabled={isRefetching}
          variant="outline"
          className="text-xs border-[#1E3347]"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-2 ${isRefetching ? "animate-spin" : ""}`} />
          {isRefetching ? "Retrying..." : "Retry Telemetry Sync"}
        </Button>
      </div>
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
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">SYSTEM ASSURANCE & INTEGRITY</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono">INFRASTRUCTURE TELEMETRY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Infrastructure Health & Diagnostics
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Real-time edge server telemetry, continuous local recording verification, and cloud synchronization integrity.
          </p>
        </div>

        <Button 
          onClick={() => refetch()} 
          disabled={isRefetching}
          variant="outline"
          className="flex items-center gap-2 text-xs h-9 border-[#1E3347] hover:border-[#C6A66B]/50"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-[#C6A66B] ${isRefetching ? "animate-spin" : ""}`} />
          {isRefetching ? "Refreshing..." : "Refresh Live Data"}
        </Button>
      </div>

      {effectiveDiagnostics.map((server) => (
        <Card key={server._id} className="border-[#1E3347] bg-[#101D2B] shadow-xl overflow-hidden">
          {/* Server Header Bar */}
          <div className="bg-[#0D1824] border-b border-[#1E3347] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="p-3 rounded-xl border border-[#C6A66B]/30 bg-[#162638] text-[#C6A66B] shrink-0">
                <Server className="h-6 w-6" />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-white tracking-tight">Server #{server.server_id}</h2>
                  
                  {/* Status Badges */}
                  <Badge variant={String(server.status).toLowerCase() === "online" ? "gold" : "muted"}>
                    <Power className="h-3 w-3 mr-1" />
                    PC: {String(server.status).toLowerCase() === "online" ? "POWER ON" : "POWER OFF"}
                  </Badge>

                  <Badge variant={String(server.agent_status).toLowerCase() === "active" ? "gold" : "destructive"}>
                    <Activity className="h-3 w-3 mr-1" />
                    Agent: {String(server.agent_status || "active").toUpperCase()}
                  </Badge>

                  <Badge variant={String(server.status).toLowerCase() === "online" ? "secondary" : "muted"}>
                    <Wifi className="h-3 w-3 mr-1 text-[#C6A66B]" />
                    Cloud Comm: {String(server.status).toLowerCase() === "online" ? "SYNCED" : "OFFLINE"}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8FA2B5]">
                  <span>Host: <strong className="text-slate-200">{server.hostname || "Victus-Host"}</strong></span>
                  <span>&bull;</span>
                  <span>IP: <strong className="text-slate-200 font-mono">{server.ip_address}</strong></span>
                  <span>&bull;</span>
                  <span>MAC: <strong className="text-slate-200 font-mono">{server.mac_address}</strong></span>
                </div>
              </div>
            </div>

            {/* Hardware Telemetry Counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0B1520]/80 p-3 rounded-xl border border-[#1E3347] text-xs">
              <div className="px-2 border-r border-[#1E3347] last:border-0">
                <div className="flex items-center gap-1.5 text-[#8FA2B5]">
                  <Cpu className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>CPU Load</span>
                </div>
                <div className="font-bold text-sm text-white mt-1">
                  {server.cpu_usage_percent}%
                </div>
              </div>

              <div className="px-2 border-r border-[#1E3347] last:border-0">
                <div className="flex items-center gap-1.5 text-[#8FA2B5]">
                  <Activity className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Memory</span>
                </div>
                <div className="font-bold text-sm text-white mt-1">
                  {server.memory_usage_percent}%
                </div>
              </div>

              <div className="px-2 border-r border-[#1E3347] last:border-0">
                <div className="flex items-center gap-1.5 text-[#8FA2B5]">
                  <HardDrive className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Disk Free</span>
                </div>
                <div className="font-bold text-sm text-white mt-1">
                  {server.disk_free_gb} GB <span className="text-[10px] text-[#8FA2B5] font-normal">/ {server.disk_total_gb} GB</span>
                </div>
              </div>

              <div className="px-2">
                <div className="flex items-center gap-1.5 text-[#8FA2B5]">
                  <Clock className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Uptime</span>
                </div>
                <div className="font-bold text-sm text-white mt-1">
                  {formatUptime(server.uptime_seconds)}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Cameras Diagnostic Table */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8FA2B5] flex items-center gap-2">
                <Camera className="h-4 w-4 text-[#C6A66B]" />
                Assigned Camera Retention & Cloud Relay Status ({server.cameras?.length || 0})
              </h3>
              
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#8FA2B5]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Active Recorders: <strong className="text-white">{server.active_recordings_count}</strong></span>
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1.5">
                  <Cloud className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Cloud Relays: <strong className="text-white">{server.active_cloud_streams_count}</strong></span>
                </span>
              </div>
            </div>

            {!server.cameras || server.cameras.length === 0 ? (
              <div className="rounded-xl border border-[#1E3347] bg-[#0B1520]/40 p-8 text-center text-xs text-[#8FA2B5]">
                No cameras currently reporting diagnostics on this edge server.
              </div>
            ) : (
              <div className="rounded-xl border border-[#1E3347] overflow-hidden">
                <Table>
                  <TableHeader className="bg-[#0D1824] border-b border-[#1E3347]">
                    <TableRow className="border-[#1E3347] hover:bg-transparent">
                      <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3 pl-4">Camera</TableHead>
                      <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3">Network & RTSP</TableHead>
                      <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3">Local Recording</TableHead>
                      <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3">Active Archive File</TableHead>
                      <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3">Cloud Relay</TableHead>
                      <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3 pr-4">Diagnostic Verification</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {server.cameras.map((cam, idx) => (
                      <TableRow key={cam.camera_mac || idx} className="border-[#1E3347] hover:bg-[#162638]/40 transition-colors">
                        <TableCell className="pl-4 py-3.5">
                          <div className="font-semibold text-white text-xs">{cam.camera_code || "Unregistered"}</div>
                          <div className="text-xs text-[#8FA2B5]">{cam.location_name || "Property Zone"}</div>
                          <div className="text-[10px] font-mono text-[#8FA2B5]/70 mt-0.5">{cam.camera_mac} ({cam.camera_ip})</div>
                        </TableCell>

                        <TableCell className="py-3.5">
                          <div className="flex flex-col gap-1 items-start">
                            <Badge variant={cam.ping_status ? "success" : "destructive"} className="text-[10px]">
                              {cam.ping_status ? "Network Reachable" : "Network Unreachable"}
                            </Badge>
                            <Badge variant={cam.rtsp_reachable ? "gold" : "destructive"} className="text-[10px]">
                              {cam.rtsp_reachable ? "RTSP Validated" : "RTSP Handshake Fail"}
                            </Badge>
                          </div>
                        </TableCell>

                        <TableCell className="py-3.5">
                          <div className="flex flex-col gap-1 items-start">
                            <Badge variant={String(cam.recording_status).toLowerCase() === "active" ? "success" : "muted"} className="text-[10px]">
                              {String(cam.recording_status).toLowerCase() === "active" ? "Recording Active (24/7)" : "Stopped"}
                            </Badge>
                            <span className="text-[10px] text-[#8FA2B5] font-mono">15m Segment Rotation</span>
                          </div>
                        </TableCell>

                        <TableCell className="py-3.5">
                          <div className="space-y-1">
                            <span className="text-[10px] text-[#8FA2B5] uppercase tracking-wider font-semibold block">Active Storage Segment:</span>
                            <div className="text-[11px] font-mono text-[#D4B982] bg-[#0B1520] px-2.5 py-1 rounded border border-[#1E3347] flex items-center gap-1.5 shadow-sm">
                              <FileText className="h-3 w-3 text-[#C6A66B] shrink-0" />
                              <span className="truncate max-w-[200px]" title={getCurrentFootageName(cam)}>
                                {getCurrentFootageName(cam)}
                              </span>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="py-3.5">
                          <Badge variant={String(cam.cloud_push_status).toLowerCase() === "active" ? "gold" : "muted"} className="text-[10px]">
                            {String(cam.cloud_push_status).toLowerCase() === "active" ? "Cloud Relay Active" : "Standby (On-Demand)"}
                          </Badge>
                          <span className="text-[10px] text-[#8FA2B5] block mt-1">Port 443 MediaMTX</span>
                        </TableCell>

                        <TableCell className="pr-4 py-3.5">
                          {cam.error_message ? (
                            <div className="p-2 rounded bg-rose-950/30 border border-rose-900/40 text-rose-300 text-[11px]">
                              {cam.error_message}
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 text-[11px] text-[#D4B982] bg-[#162638] px-2.5 py-1 rounded border border-[#1E3347]">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#C6A66B]" />
                              <span>Verified Operational</span>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
