import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";

export default function CameraHistory() {
  const { data: history, isLoading } = useQuery({
    queryKey: ["camera-history"],
    queryFn: () => api.get("/system/camera-history").then((res) => res.data),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Relocation audit log"
        description="Chronological record of physical camera relocations and site reassignments across AdaCurve estates."
        action={
          <Badge variant="secondary" className="px-3 py-1.5 text-xs">
            {history?.length || 0} recorded moves
          </Badge>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Camera unit</TableHead>
              <TableHead>Origin site</TableHead>
              <TableHead>Destination site</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-ink-3">
                  Loading relocation history...
                </TableCell>
              </TableRow>
            ) : history?.length ? (
              history.map((record) => (
                <TableRow key={record._id}>
                  <TableCell className="font-mono text-xs text-ink tabular-nums">
                    #{record.camera_code}
                  </TableCell>
                  <TableCell className="text-ink-2">
                    {record.old_site || "Unassigned"}
                  </TableCell>
                  <TableCell className="font-medium text-ink">
                    <div className="flex items-center gap-2">
                      <ArrowRight className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                      <span>{record.new_site || "Property site"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-ink-3 tabular-nums">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{new Date(record.moved_at).toLocaleString()}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="success">Verified</Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <CheckCircle2 className="h-6 w-6 text-status-ok" strokeWidth={1.5} />
                    <p className="text-sm font-medium text-ink">Zero unscheduled relocations</p>
                    <p className="text-xs text-ink-3">
                      All cameras remain stationary in their registered perimeters.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
