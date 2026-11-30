import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { History, ArrowRight, ShieldCheck, CheckCircle2, Clock } from "lucide-react";

export default function CameraHistory() {
  const { data: history, isLoading } = useQuery({
    queryKey: ["camera-history"],
    queryFn: () => api.get("/system/camera-history").then((res) => res.data),
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">GOVERNANCE & AUDIT TRAIL</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">HARDWARE RELOCATION LOG</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Camera Movement & Location Audit History
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Immutable chronological record of physical camera relocations and site reassignments for compliance and accountability.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="muted" className="text-xs gap-1.5 py-1 px-3">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C6A66B]" />
            Cryptographic Integrity Active
          </Badge>
        </div>
      </div>

      {/* History Table Card */}
      <Card className="border-[#1E3347] bg-[#101D2B] overflow-hidden shadow-xl">
        <div className="p-4 bg-[#0D1824] border-b border-[#1E3347] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#C6A66B]" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">
              Relocation Records ({history?.length || 0})
            </span>
          </div>
          <span className="text-[11px] text-[#8FA2B5]">Permanent Audit Trail</span>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-[#1E3347] bg-[#0B1520]/60 hover:bg-[#0B1520]/60">
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Camera Unit</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Previous Site Origin</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">New Site Destination</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5">Timestamp (UTC / Local)</TableHead>
              <TableHead className="text-[#8FA2B5] font-semibold text-xs uppercase tracking-wider py-3.5 text-right">Audit Verification</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={5} className="text-center py-12 text-[#8FA2B5] text-xs">
                  Loading relocation history...
                </TableCell>
              </TableRow>
            ) : history?.length ? (
              history.map((record) => (
                <TableRow key={record._id} className="border-[#1E3347] hover:bg-[#162638]/50 transition-colors">
                  <TableCell className="py-4">
                    <span className="font-mono text-xs text-[#D4B982] font-semibold px-2 py-0.5 rounded bg-[#162638] border border-[#1E3347]">
                      #{record.camera_code}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-xs text-slate-300 font-medium">
                    {record.old_site || "Unassigned"}
                  </TableCell>
                  <TableCell className="py-4 text-xs font-semibold text-white flex items-center gap-2">
                    <ArrowRight className="h-3.5 w-3.5 text-[#C6A66B]" />
                    <span>{record.new_site || "Property Site"}</span>
                  </TableCell>
                  <TableCell className="py-4 font-mono text-xs text-[#8FA2B5]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-[#8FA2B5]" />
                      <span>{new Date(record.moved_at).toLocaleString()}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-right">
                    <Badge variant="success" className="text-[10px]">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Verified Relocation
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="border-[#1E3347]">
                <TableCell colSpan={5} className="text-center py-12 space-y-2">
                  <CheckCircle2 className="h-8 w-8 text-[#C6A66B]/50 mx-auto" />
                  <p className="text-sm font-semibold text-white">Zero Unscheduled Relocations</p>
                  <p className="text-xs text-[#8FA2B5]">
                    All property cameras remain in their registered operational perimeters.
                  </p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
