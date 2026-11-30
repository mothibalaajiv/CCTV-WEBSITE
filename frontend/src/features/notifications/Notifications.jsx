import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Bell, ShieldCheck, CheckCircle2, Info, AlertTriangle, Clock } from "lucide-react";

export default function Notifications() {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get("/system/notifications").then((res) => res.data),
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">SYSTEM NOTICES</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">SECURITY & OPERATIONAL ALERTS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Security & Governance Notices
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5]">
            Real-time operational alerts, tamper detection, and automated compliance notifications.
          </p>
        </div>

        <Badge variant="muted" className="text-xs gap-1.5 py-1 px-3 w-fit">
          <ShieldCheck className="h-3.5 w-3.5 text-[#C6A66B]" />
          Automated Telemetry Monitor
        </Badge>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#8FA2B5]">
            Loading security notices...
          </div>
        ) : notifications?.length ? (
          notifications.map((note) => (
            <Card 
              key={note.id} 
              className={`border-[#1E3347] bg-[#101D2B] transition-all hover:border-[#C6A66B]/30 ${
                note.read ? "opacity-75" : "border-l-2 border-l-[#C6A66B]"
              }`}
            >
              <CardContent className="p-4 sm:p-5 flex items-start gap-4">
                <div className={`p-2 rounded-lg shrink-0 border ${
                  note.type === "Security" 
                    ? "bg-amber-950/30 text-amber-300 border-amber-900/40"
                    : "bg-[#162638] text-[#C6A66B] border-[#1E3347]"
                }`}>
                  {note.type === "Security" ? <AlertTriangle className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                </div>

                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-white">{note.type || "System Notice"}</span>
                      {!note.read && (
                        <Badge variant="gold" className="text-[9px] py-0 px-1.5 font-bold">NEW</Badge>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-[#8FA2B5] flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(note.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {note.message}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="p-12 text-center rounded-xl border border-[#1E3347] bg-[#101D2B] space-y-2">
            <CheckCircle2 className="h-8 w-8 text-[#C6A66B]/50 mx-auto" />
            <p className="text-sm font-semibold text-white">All Systems Clear</p>
            <p className="text-xs text-[#8FA2B5]">No security or operational warnings detected.</p>
          </div>
        )}
      </div>
    </div>
  );
}
