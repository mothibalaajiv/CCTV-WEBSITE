import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { Plus, Power, Trash2 } from "lucide-react";

export default function LocalServers() {
  const queryClient = useQueryClient();
  const { data: servers, isLoading } = useQuery({
    queryKey: ["servers"],
    queryFn: () => api.get("/servers").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/servers/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["servers"] }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => api.put(`/servers/${id}/status`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["servers"] }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edge recording hubs"
        description="Manage on-site recording servers responsible for local MP4 retention and cloud streaming relay."
        action={
          <Link to="/servers/register">
            <Button>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Register edge hub</span>
            </Button>
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Server ID</TableHead>
              <TableHead>Host &amp; IP address</TableHead>
              <TableHead>Hardware MAC</TableHead>
              <TableHead>Telemetry link</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-ink-3">
                  Loading edge recording hubs...
                </TableCell>
              </TableRow>
            ) : servers?.length ? (
              servers.map((server) => (
                <TableRow key={server._id}>
                  <TableCell className="font-mono text-xs text-ink tabular-nums">
                    #{server.server_id}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-ink">{server.hostname || "On-site host"}</div>
                    <div className="font-mono text-xs text-ink-3 tabular-nums">
                      {server.ip_address || "Pending IP"}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-ink-3 tabular-nums">
                    {server.mac_address}
                  </TableCell>
                  <TableCell>
                    {!server.is_active ? (
                      <Badge variant="muted">Deactivated</Badge>
                    ) : server.status === "online" ? (
                      <Badge variant="success">
                        <span className="h-1.5 w-1.5 rounded-full bg-status-ok" />
                        <span>Heartbeat active</span>
                      </Badge>
                    ) : (
                      <Badge variant="muted">Standby</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          toggleStatusMutation.mutate({
                            id: server._id,
                            is_active: !server.is_active,
                          })
                        }
                      >
                        <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>{server.is_active ? "Deactivate" : "Activate"}</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove server ${server.server_id}`}
                        className="text-status-err hover:bg-status-err-bg"
                        onClick={() => {
                          if (confirm(`Remove local server ${server.server_id}?`)) {
                            deleteMutation.mutate(server._id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-ink-3">
                  No edge recording hubs registered yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
