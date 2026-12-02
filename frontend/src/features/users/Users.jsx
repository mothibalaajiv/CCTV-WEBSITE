import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { Link } from "react-router-dom";
import { UserPlus, Trash2 } from "lucide-react";

export default function Users() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => api.get("/users").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const getRoleBadge = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return <Badge variant="default">Administrator</Badge>;
      case "security":
        return <Badge variant="secondary">Security team</Badge>;
      default:
        return <Badge variant="muted">Client stakeholder</Badge>;
    }
  };

  const handleRevoke = (user) => {
    if (confirm(`Revoke access for ${user.username}?`)) {
      deleteMutation.mutate(user._id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stakeholder access"
        description="Manage role-based credentials and estate access permissions for property clients and site controllers."
        action={
          <Link to="/users/create">
            <Button>
              <UserPlus className="h-4 w-4" strokeWidth={1.5} />
              <span>Add account</span>
            </Button>
          </Link>
        }
      />

      {/* Mobile Account Cards */}
      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <Card className="p-8 text-center text-sm text-ink-3">
            Loading stakeholder directory...
          </Card>
        ) : users?.length ? (
          users.map((user) => (
            <Card key={user._id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-medium text-ink truncate">
                    {user.username}
                  </h2>
                  <p className="font-mono text-xs text-ink-3 tabular-nums">
                    ID {user._id?.slice(-6)}
                  </p>
                </div>
                {getRoleBadge(user.role)}
              </div>

              <div className="divide-y divide-line border-t border-line text-sm">
                <div className="flex items-center justify-between py-2 gap-4">
                  <span className="text-xs text-ink-3">Authorized sites</span>
                  <span className="font-mono text-xs text-ink-2 tabular-nums text-right">
                    {user.assigned_sites?.length ? `Sites ${user.assigned_sites.join(", ")}` : "All sites"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 gap-4">
                  <span className="text-xs text-ink-3">Created</span>
                  <span className="font-mono text-xs text-ink-3 tabular-nums">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <Button
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => handleRevoke(user)}
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  <span>Revoke access</span>
                </Button>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center text-sm text-ink-3">
            No stakeholder accounts found.
          </Card>
        )}
      </div>

      {/* Desktop Table */}
      <Card className="hidden md:block overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Authorized sites</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-ink-3">
                  Loading stakeholder directory...
                </TableCell>
              </TableRow>
            ) : users?.length ? (
              users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>
                    <div className="font-medium text-ink">{user.username}</div>
                    <div className="font-mono text-xs text-ink-3 tabular-nums">
                      ID {user._id?.slice(-6)}
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    {user.assigned_sites?.length ? (
                      <span className="font-mono text-xs text-ink-2 tabular-nums">
                        Sites {user.assigned_sites.join(", ")}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-3">All sites</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-ink-3 tabular-nums">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Revoke ${user.username}`}
                      className="text-status-err hover:bg-status-err-bg"
                      onClick={() => handleRevoke(user)}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      <span>Revoke</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-ink-3">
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
