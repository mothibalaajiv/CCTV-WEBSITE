import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { Link } from "react-router-dom";
import { UserCheck, UserPlus, Shield, Trash2, Calendar, MapPin } from "lucide-react";

export default function Users() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => api.get("/users").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] })
  });

  const getRoleBadge = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return <Badge variant="gold" className="text-[10px] tracking-wide uppercase font-semibold">Director / Admin</Badge>;
      case "security":
        return <Badge variant="secondary" className="text-[10px] tracking-wide uppercase font-semibold bg-[#162638] text-[#8FA2B5] border-[#1E3347]">Security Team</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px] tracking-wide uppercase text-slate-300 border-[#1E3347]">Property Stakeholder</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">ACCESS GOVERNANCE</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">STAKEHOLDER & OPERATOR DIRECTORY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Stakeholder & Access Management
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Authorized personnel, security controllers, and client account roles for AdaCurve property estates.
          </p>
        </div>

        <Link to="/users/create">
          <Button variant="gold" className="gap-2 shadow-lg font-medium">
            <UserPlus className="h-4 w-4" />
            Add Stakeholder Account
          </Button>
        </Link>
      </div>

      {/* Table Card */}
      <Card className="border-[#1E3347] bg-[#101D2B] overflow-hidden shadow-xl">
        <div className="p-4 bg-[#0D1824] border-b border-[#1E3347] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[#C6A66B]" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">
              Registered Accounts ({users?.length || 0})
            </span>
          </div>
          <span className="text-[11px] text-[#8FA2B5]">Zero-Trust Role-Based Access Control</span>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-[#1E3347] bg-[#0B1520]/60 hover:bg-[#0B1520]/60">
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Stakeholder Identity</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Assigned Role</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Authorized Properties</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Provisioned Date</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={5} className="text-center py-12 text-[#8FA2B5] text-xs">
                  Loading stakeholder directory...
                </TableCell>
              </TableRow>
            ) : users?.length ? (
              users.map((user) => (
                <TableRow key={user._id} className="border-[#1E3347] hover:bg-[#162638]/50 transition-colors">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#162638] border border-[#1E3347] flex items-center justify-center text-[#C6A66B] font-bold text-xs uppercase">
                        {user.username?.charAt(0) || "U"}
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-white">{user.username}</div>
                        <div className="text-[11px] text-[#8FA2B5] font-mono">ID: {user._id?.slice(-6)}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    {getRoleBadge(user.role)}
                  </TableCell>
                  <TableCell className="py-4 text-xs text-slate-300">
                    {user.assigned_sites && user.assigned_sites.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {user.assigned_sites.map((siteId, idx) => (
                          <span 
                            key={idx}
                            className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-[#162638] text-[#8FA2B5] border border-[#1E3347]"
                          >
                            <MapPin className="h-3 w-3 text-[#C6A66B]" />
                            Site {siteId}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[#8FA2B5] italic text-[11px]">All Sites (Unrestricted / Super)</span>
                    )}
                  </TableCell>
                  <TableCell className="py-4 font-mono text-xs text-[#8FA2B5]">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3 text-[#8FA2B5]" />
                      <span>{new Date(user.created_at || Date.now()).toLocaleDateString()}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-right">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 h-8 px-2.5 text-xs gap-1 border border-transparent hover:border-rose-900/40"
                      onClick={() => {
                        if (confirm(`Revoke credentials and access for ${user.username}?`)) {
                          deleteMutation.mutate(user._id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Revoke</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={5} className="text-center py-12 text-[#8FA2B5] text-xs">
                  No stakeholder accounts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
