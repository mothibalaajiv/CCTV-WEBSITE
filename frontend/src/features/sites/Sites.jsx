import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";

export default function Sites() {
  const queryClient = useQueryClient();
  const { data: sites, isLoading } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then((res) => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/sites/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sites"] }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Development sites"
        description="Manage AdaCurve property locations, assigned edge recording hubs, and stakeholder access scopes."
        action={
          <Link to="/sites/create">
            <Button>
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Add property site</span>
            </Button>
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Site ID</TableHead>
              <TableHead>Property name</TableHead>
              <TableHead>Edge hub</TableHead>
              <TableHead>Stakeholders</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-ink-3">
                  Loading development sites...
                </TableCell>
              </TableRow>
            ) : sites?.length ? (
              sites.map((site) => (
                <TableRow key={site._id}>
                  <TableCell className="font-mono text-xs text-ink tabular-nums">
                    #{site.site_id}
                  </TableCell>
                  <TableCell className="font-medium text-ink">
                    {site.site_name}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-ink-2 tabular-nums">
                    {site.local_server_id ? `Hub ${site.local_server_id}` : "Unassigned"}
                  </TableCell>
                  <TableCell className="text-sm text-ink-2">
                    {site.assigned_users?.length ? site.assigned_users.join(", ") : "All stakeholders"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={site.status === "active" ? "success" : "muted"}>
                      {site.status === "active" ? "Monitored" : "Standby"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${site.site_name}`}
                      className="text-status-err hover:bg-status-err-bg"
                      onClick={() => {
                        if (confirm(`Remove site ${site.site_name}?`)) {
                          deleteMutation.mutate(site._id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      <span>Delete</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-ink-3">
                  No development sites registered yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
