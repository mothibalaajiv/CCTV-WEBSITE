import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { Link } from "react-router-dom";
import { Plus, Trash2, Power } from "lucide-react";

export default function Cameras() {
  const queryClient = useQueryClient();

  const { data: cameras, isLoading } = useQuery({
    queryKey: ["cameras"],
    queryFn: () => api.get("/cameras").then((res) => res.data),
  });

  const { data: streams } = useQuery({
    queryKey: ["streams"],
    queryFn: () => api.get("/streams").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/cameras/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cameras"] }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => api.put(`/cameras/${id}/status`, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cameras"] });
      queryClient.invalidateQueries({ queryKey: ["streams"] });
    },
  });

  const handleDelete = (camera) => {
    if (confirm(`Remove camera unit #${camera.camera_code}?`)) {
      deleteMutation.mutate(camera._id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Camera units"
        description="Manage physical perimeter cameras, hardware MAC registry, and continuous recording status across estates."
        action={
          <Link to="/cameras/register">
            <Button>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Register camera unit</span>
            </Button>
          </Link>
        }
      />

      {/* Mobile Spec Sheet Cards */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <Card className="p-8 text-center text-sm text-ink-3">
            Loading camera registry...
          </Card>
        ) : cameras?.length ? (
          cameras.map((camera) => {
            const isOnline = streams?.some((s) => s.camera_code === camera.camera_code);
            return (
              <Card key={camera._id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-ink-3 tabular-nums">
                      Unit #{camera.camera_code}
                    </p>
                    <h2 className="text-base font-medium text-ink truncate">
                      {camera.location_name || `Zone ${camera.camera_code}`}
                    </h2>
                  </div>
                  <Badge variant={camera.is_active ? "success" : "muted"}>
                    {camera.is_active ? "24/7 local MP4" : "Disabled"}
                  </Badge>
                </div>

                <div className="divide-y divide-line border-t border-line text-sm">
                  <div className="flex items-center justify-between py-2 gap-4">
                    <span className="text-xs text-ink-3">MAC address</span>
                    <span className="font-mono text-xs text-ink-2 tabular-nums">
                      {camera.mac_address || "Unassigned"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 gap-4">
                    <span className="text-xs text-ink-3">Stream lease</span>
                    <Badge variant={isOnline ? "default" : "muted"}>
                      {isOnline ? "Ready on demand" : "Standby"}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() =>
                      toggleStatusMutation.mutate({
                        id: camera._id,
                        is_active: !camera.is_active,
                      })
                    }
                  >
                    <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{camera.is_active ? "Deactivate" : "Activate"}</span>
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    aria-label={`Remove camera #${camera.camera_code}`}
                    onClick={() => handleDelete(camera)}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="p-8 text-center text-sm text-ink-3">
            No camera units registered yet.
          </Card>
        )}
      </div>

      {/* Desktop Table */}
      <Card className="hidden md:block overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Unit code</TableHead>
              <TableHead>Property zone</TableHead>
              <TableHead>MAC address</TableHead>
              <TableHead>Stream lease</TableHead>
              <TableHead>Retention</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-ink-3">
                  Loading camera registry...
                </TableCell>
              </TableRow>
            ) : cameras?.length ? (
              cameras.map((camera) => {
                const isOnline = streams?.some((s) => s.camera_code === camera.camera_code);
                return (
                  <TableRow key={camera._id}>
                    <TableCell className="font-mono text-xs text-ink tabular-nums">
                      #{camera.camera_code}
                    </TableCell>
                    <TableCell className="font-medium text-ink">
                      {camera.location_name || `Zone ${camera.camera_code}`}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-ink-3 tabular-nums">
                      {camera.mac_address || "Unassigned"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={isOnline ? "default" : "muted"}>
                        {isOnline ? "Ready on demand" : "Standby"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={camera.is_active ? "success" : "muted"}>
                        {camera.is_active ? "24/7 local MP4" : "Disabled"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            toggleStatusMutation.mutate({
                              id: camera._id,
                              is_active: !camera.is_active,
                            })
                          }
                        >
                          <Power className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>{camera.is_active ? "Deactivate" : "Activate"}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove camera #${camera.camera_code}`}
                          className="text-status-err hover:bg-status-err-bg"
                          onClick={() => handleDelete(camera)}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-ink-3">
                  No camera units registered yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
