import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { Link } from "react-router-dom";
import { Camera, Plus, Trash2, Power, Eye, ShieldCheck, MapPin } from "lucide-react";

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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cameras"] })
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }) => api.put(`/cameras/${id}/status`, { is_active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cameras", "streams"] })
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">PHYSICAL PERIMETER SURVEILLANCE</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">HARDWARE REGISTRY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Camera Units & Optical Sensors
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Hardware configuration, active stream verification, and physical zone assignments across AdaCurve properties.
          </p>
        </div>

        <Link to="/cameras/register">
          <Button variant="default" className="gap-2">
            <Plus className="h-4 w-4" />
            Register Camera Unit
          </Button>
        </Link>
      </div>

      {/* Cameras Table Card */}
      <Card className="border-[#1E3347] bg-[#101D2B] overflow-hidden shadow-xl">
        <div className="p-4 bg-[#0D1824] border-b border-[#1E3347] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-[#C6A66B]" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">
              Configured Hardware ({cameras?.length || 0} Units)
            </span>
          </div>
          <Badge variant="muted" className="text-[10px]">Continuous 24/7 Redundant Recording</Badge>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-[#1E3347] bg-[#0B1520]/60 hover:bg-[#0B1520]/60">
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Unit Code</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Assigned Zone / Location</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Hardware MAC Address</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Live Feed Status</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Unit State</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={6} className="text-center py-12 text-[#8FA2B5] text-xs">
                  Loading camera units...
                </TableCell>
              </TableRow>
            ) : cameras?.length ? (
              cameras.map((camera) => {
                const isOnline = streams?.some(s => String(s.camera_code) === String(camera.camera_code));
                return (
                  <TableRow key={camera._id} className="border-[#1E3347] hover:bg-[#162638]/50 transition-colors">
                    <TableCell className="py-4">
                      <span className="font-mono text-xs text-[#D4B982] font-semibold px-2 py-0.5 rounded bg-[#162638] border border-[#1E3347]">
                        #{camera.camera_code}
                      </span>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#C6A66B] shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-white">{camera.location_name || "Unassigned Zone"}</p>
                          <p className="text-[11px] text-[#8FA2B5]">IP: {camera.ip_address || "192.168.1.x"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 font-mono text-xs text-slate-300">
                      {camera.mac_address}
                    </TableCell>
                    <TableCell className="py-4">
                      {isOnline ? (
                        <Badge variant="gold">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C6A66B] animate-pulse mr-1" />
                          Streaming Active
                        </Badge>
                      ) : (
                        <Badge variant="muted">
                          Standby / Ready
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant={camera.is_active ? "success" : "destructive"}>
                        {camera.is_active ? "Active" : "Deactivated"}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => toggleStatusMutation.mutate({ id: camera._id, is_active: !camera.is_active })}
                          className="h-8 gap-1 text-xs"
                          title={camera.is_active ? "Deactivate Unit" : "Activate Unit"}
                        >
                          <Power className="h-3 w-3" />
                          {camera.is_active ? "Deactivate" : "Activate"}
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => deleteMutation.mutate(camera._id)}
                          className="h-8 gap-1 text-xs"
                          title="Remove Camera"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={6} className="text-center py-12 text-[#8FA2B5] text-xs">
                  No cameras currently registered.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
