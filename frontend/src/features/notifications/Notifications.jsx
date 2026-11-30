import { useQuery } from "@tanstack/react-query";
import api from "../../lib/api";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { PageHeader } from "../../components/ui/page-header";
import { CheckCircle2, Info, AlertTriangle, Clock } from "lucide-react";

export default function Notifications() {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get("/system/notifications").then((res) => res.data),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security notices"
        description="Operational alerts, perimeter tamper warnings, and system governance notifications."
      />

      <div className="space-y-3">
        {isLoading ? (
          <Card className="p-12 text-center text-sm text-ink-3">
            Loading security notices...
          </Card>
        ) : notifications?.length ? (
          notifications.map((note) => (
            <Card key={note.id} className={note.read ? "opacity-75" : "border-line-strong"}>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="mt-0.5 shrink-0 text-accent">
                  {note.type === "Security" ? (
                    <AlertTriangle className="h-5 w-5 text-status-warn" strokeWidth={1.5} />
                  ) : (
                    <Info className="h-5 w-5 text-ink-3" strokeWidth={1.5} />
                  )}
                </div>

                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink">
                        {note.type || "System notice"}
                      </span>
                      {!note.read && <Badge variant="default">New</Badge>}
                    </div>
                    <span className="flex items-center gap-1.5 font-mono text-xs text-ink-3 tabular-nums">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {new Date(note.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-sm text-ink-2 leading-relaxed">{note.message}</p>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="p-12 text-center space-y-2">
            <CheckCircle2 className="h-6 w-6 text-status-ok mx-auto" strokeWidth={1.5} />
            <p className="text-base font-medium text-ink">All systems clear</p>
            <p className="text-sm text-ink-3">
              No security warnings or operational alerts active.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
