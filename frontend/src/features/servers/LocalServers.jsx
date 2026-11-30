import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { Server, Plus, Power, Trash2, ShieldCheck, Activity } from "lucide-react";

export default function LocalServers() {
  const queryClient = useQueryClient();
  const { data: servers, isLoading } = useQuery({
    queryKey: ["servers"],
    queryFn: () => api.get("/servers").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/servers/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["servers"] })
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => api.put(`/servers/${id}/status`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["servers"] })
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">INFRASTRUCTURE NODES</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono">ON-SITE RECORDING HUBS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Edge Recording Servers
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Manage local on-site servers running continuous 24/7 MP4 recording and on-demand cloud relay.
          </p>
        </div>

        <Link to="/servers/register">
          <Button variant="default" className="gap-2 text-xs font-semibold h-9 px-4">
            <Plus className="h-4 w-4" />
            Register Edge Server
          </Button>
        </Link>
      </div>

      {/* Servers Table Card */}
      <Card className="border-[#1E3347] bg-[#101D2B] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-[#0D1824] border-b border-[#1E3347]">
              <TableRow className="border-[#1E3347] hover:bg-transparent">
                <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3.5 pl-6">
                  Server ID
                </TableHead>
                <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3.5">
                  Host Machine & Network IP
                </TableHead>
                <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3.5">
                  Hardware MAC Address
                </TableHead>
                <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3.5">
                  Telemetry Link Status
                </TableHead>
                <TableHead className="text-xs font-semibold text-[#8FA2B5] uppercase tracking-wider py-3.5 pr-6 text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-sm text-[#8FA2B5]">
                    Loading edge servers...
                  </TableCell>
                </TableRow>
              ) : servers?.length ? (
                servers.map((server) => (
                  <TableRow 
                    key={server._id}
                    className="border-[#1E3347] hover:bg-[#162638]/50 transition-colors"
                  >
                    <TableCell className="pl-6 py-4">
                      <span className="font-mono font-semibold text-xs text-[#D4B982] px-2.5 py-1 rounded bg-[#C6A66B]/15 border border-[#C6A66B]/30">
                        Server {server.server_id}
                      </span>
                    </TableCell>
                    <TableCell className="font-semibold text-sm text-white py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded bg-[#162638] border border-[#1E3347] flex items-center justify-center text-[#C6A66B]">
                          <Server className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <span>{server.hostname || "On-Site Host"}</span>
                          <span className="text-xs text-[#8FA2B5] block font-mono font-normal">
                            {server.ip_address || "192.168.1.x"}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-[#8FA2B5] font-mono py-4">
                      {server.mac_address}
                    </TableCell>
                    <TableCell className="py-4">
                      {!server.is_active ? (
                        <Badge variant="muted">Deactivated</Badge>
                      ) : server.status === 'online' ? (
                        <Badge variant="gold">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C6A66B] animate-pulse mr-1" />
                          Heartbeat Active
                        </Badge>
                      ) : (
                        <Badge variant="muted">Offline (Standby)</Badge>
                      )}
                    </TableCell>
                    <TableCell className="pr-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 text-xs gap-1.5"
                          onClick={() => toggleStatusMutation.mutate({ id: server._id, is_active: !server.is_active })}
                        >
                          <Power className="h-3 w-3" />
                          {server.is_active ? "Deactivate" : "Activate"}
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          className="h-8 text-xs gap-1"
                          onClick={() => {
                            if (confirm(`Remove local server ${server.server_id}?`)) {
                              deleteMutation.mutate(server._id);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-sm text-[#8FA2B5]">
                    No local servers registered. Use the button above to register an edge server.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
