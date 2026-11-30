import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../../components/ui/card";
import { Link } from "react-router-dom";
import { Building2, Plus, Trash2, Server, Users, ShieldCheck } from "lucide-react";

export default function Sites() {
  const queryClient = useQueryClient();
  const { data: sites, isLoading } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/sites/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sites"] })
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">PORTFOLIO INFRASTRUCTURE</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">REAL ESTATE LOCATIONS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Development & Project Sites
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Manage monitored property perimeters, assigned edge servers, and stakeholder authorizations.
          </p>
        </div>

        <Link to="/sites/create">
          <Button variant="default" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Development Site
          </Button>
        </Link>
      </div>

      {/* Sites Table Card */}
      <Card className="border-[#1E3347] bg-[#101D2B] overflow-hidden shadow-xl">
        <div className="p-4 bg-[#0D1824] border-b border-[#1E3347] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#C6A66B]" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">
              Registered Locations ({sites?.length || 0})
            </span>
          </div>
          <Badge variant="muted" className="text-[10px]">Tamper-Proof Telemetry</Badge>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-[#1E3347] bg-[#0B1520]/60 hover:bg-[#0B1520]/60">
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Site ID</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Property / Project Name</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Edge Server Hub</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Assigned Stakeholders</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Oversight Status</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={6} className="text-center py-12 text-[#8FA2B5] text-xs">
                  Loading site portfolio...
                </TableCell>
              </TableRow>
            ) : sites?.length ? (
              sites.map((site) => (
                <TableRow key={site._id} className="border-[#1E3347] hover:bg-[#162638]/50 transition-colors">
                  <TableCell className="font-mono text-xs text-[#D4B982] font-semibold py-4">
                    #{site.site_id}
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="font-semibold text-sm text-white">{site.site_name}</div>
                    <span className="text-[11px] text-[#8FA2B5]">Development Project</span>
                  </TableCell>
                  <TableCell className="py-4 font-mono text-xs text-slate-300">
                    {site.local_server_id ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#162638] border border-[#1E3347]">
                        <Server className="h-3 w-3 text-[#C6A66B]" />
                        {site.local_server_id}
                      </span>
                    ) : (
                      <span className="text-[#8FA2B5]/60 italic">Unassigned Hub</span>
                    )}
                  </TableCell>
                  <TableCell className="py-4 text-xs text-[#8FA2B5]">
                    {site.assigned_users?.length ? (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-[#8FA2B5]" />
                        {site.assigned_users.join(", ")}
                      </span>
                    ) : (
                      <span className="text-[#8FA2B5]/60">All Authorized Clients</span>
                    )}
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge variant={site.status === "active" ? "success" : "destructive"}>
                      {site.status === "active" ? "Active Oversight" : "Suspended"}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 text-right">
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => deleteMutation.mutate(site._id)}
                      className="h-8 gap-1 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={6} className="text-center py-12 text-[#8FA2B5] text-xs">
                  No property sites registered yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
