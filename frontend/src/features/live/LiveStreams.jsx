import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import api from "../../lib/api";
import HlsPlayer from "./HlsPlayer";
import { useAuth } from "../../hooks/useAuth";
import { PageHeader } from "../../components/ui/page-header";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { Pencil, Check, X, Video } from "lucide-react";

const EditableTitle = ({ camera, updateCameraMutation, fallbackName }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(camera?.location_name || "");

  if (!camera) return <span>{fallbackName}</span>;

  const handleSave = () => {
    if (value.trim()) {
      updateCameraMutation.mutate({ id: camera._id, data: { location_name: value } });
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1.5 min-w-0" onClick={(e) => e.stopPropagation()}>
        <input
          className="h-9 min-w-0 flex-1 rounded-lg border border-accent bg-surface px-2.5 text-sm text-ink focus:outline-none"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          autoFocus
        />
        <button
          type="button"
          onClick={handleSave}
          aria-label="Save location name"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-status-ok hover:bg-status-ok-bg"
        >
          <Check className="h-4 w-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => {
            setIsEditing(false);
            setValue(camera.location_name);
          }}
          aria-label="Cancel editing"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-3 hover:bg-muted"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 group min-w-0">
      <span className="truncate font-medium text-ink">{camera.location_name}</span>
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 transition-opacity flex h-9 w-9 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md text-ink-3 hover:text-accent hover:bg-subtle"
        aria-label="Rename camera location"
        title="Edit location label"
      >
        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
};

export default function LiveStreams() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const { data: streams, isLoading: isLoadingStreams } = useQuery({
    queryKey: ["streams"],
    queryFn: () => api.get("/streams").then((res) => res.data),
  });

  const { data: cameras, isLoading: isLoadingCameras } = useQuery({
    queryKey: ["cameras"],
    queryFn: () => api.get("/cameras").then((res) => res.data),
  });

  const { data: servers } = useQuery({
    queryKey: ["servers"],
    queryFn: () => api.get("/servers").then((res) => res.data),
  });

  const { data: sites } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then((res) => res.data),
  });

  const pauseMutation = useMutation({
    mutationFn: (camera_code) => api.post("/streams/pause", { camera_code }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["streams"] }),
  });

  const resumeMutation = useMutation({
    mutationFn: (camera_code) => api.post("/streams/resume", { camera_code }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["streams"] }),
  });

  const updateCameraMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/cameras/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cameras"] }),
  });

  if (isLoadingStreams || isLoadingCameras) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-ink-3">
        Loading live surveillance feeds...
      </div>
    );
  }

  // Group streams by Site
  const groupedStreams = {};
  streams?.forEach((stream) => {
    const camera = cameras?.find((c) => String(c.camera_code) === String(stream.camera_code));
    let siteName = null;

    if (camera?.current_site || camera?.site_id) {
      const siteId = camera.current_site || camera.site_id;
      const site = sites?.find((s) => String(s.site_id) === String(siteId));
      if (site) siteName = `${site.site_name} (Site ${site.site_id})`;
    }

    if (!siteName && stream.local_server_mac) {
      const server = servers?.find(
        (s) => String(s.mac_address).toLowerCase() === String(stream.local_server_mac).toLowerCase()
      );
      if (server) {
        const site = sites?.find((s) => String(s.local_server_id) === String(server.server_id));
        if (site) siteName = `${site.site_name} (Site ${site.site_id})`;
      }
    }

    if (!siteName && sites && sites.length > 0) {
      const primarySite = sites[0];
      siteName = `${primarySite.site_name} (Site ${primarySite.site_id})`;
    }

    if (!siteName) {
      siteName = "Primary Property Site";
    }

    if (!groupedStreams[siteName]) groupedStreams[siteName] = [];
    groupedStreams[siteName].push({ stream, camera });
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Live property surveillance"
        description="Direct video feeds across active AdaCurve development perimeters, streamed on demand."
        action={
          <Badge variant="secondary" className="px-3 py-1.5 text-sm">
            {streams?.length || 0} camera units
          </Badge>
        }
      />

      {Object.keys(groupedStreams).map((site) => (
        <section key={site} className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between border-b border-line pb-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-normal text-ink">{site}</h2>
              <p className="text-xs sm:text-sm text-ink-3">Continuous local retention verified</p>
            </div>
            <span className="text-xs font-medium text-ink-3 tabular-nums">
              {groupedStreams[site].length}{" "}
              {groupedStreams[site].length === 1 ? "camera feed" : "camera feeds"}
            </span>
          </div>

          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {groupedStreams[site].map(({ stream, camera }) => (
              <HlsPlayer
                key={stream._id}
                url={stream.hls_url}
                cameraCode={stream.camera_code}
                title={
                  <EditableTitle
                    camera={camera}
                    updateCameraMutation={updateCameraMutation}
                    fallbackName={`Camera ${stream.camera_code}`}
                  />
                }
                status={stream.status}
                isAdmin={isAdmin}
                onPause={() => pauseMutation.mutate(stream.camera_code)}
                onResume={() => resumeMutation.mutate(stream.camera_code)}
                isPending={pauseMutation.isPending || resumeMutation.isPending}
              />
            ))}
          </div>
        </section>
      ))}

      {streams?.length === 0 && (
        <Card className="p-8 sm:p-12 text-center space-y-2">
          <Video className="h-8 w-8 text-ink-3 mx-auto" strokeWidth={1.5} />
          <h3 className="font-display text-xl font-normal text-ink">
            No stream channels configured
          </h3>
          <p className="text-sm text-ink-3 max-w-md mx-auto">
            Register cameras and assign them to a site edge server to view live feeds here.
          </p>
        </Card>
      )}
    </div>
  );
}
