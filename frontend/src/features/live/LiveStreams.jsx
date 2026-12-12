import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import api from "../../lib/api";
import HlsPlayer from "./HlsPlayer";
import { useAuth } from "../../hooks/useAuth";
import { PageHeader } from "../../components/ui/page-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Select } from "../../components/ui/select";
import { Pencil, Check, X, Video, Building2, Camera } from "lucide-react";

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
        onClick={() => {
          setValue(camera.location_name || "");
          setIsEditing(true);
        }}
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

  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [selectedCameraCode, setSelectedCameraCode] = useState("");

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

  const { data: sites, isLoading: isLoadingSites } = useQuery({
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

  const { siteOptions, itemsBySite } = useMemo(() => {
    const map = {};
    const options = [];
    const seenSiteIds = new Set();

    const ensureSite = (id, label) => {
      if (!seenSiteIds.has(id)) {
        seenSiteIds.add(id);
        options.push({ id, label });
      }
      if (!map[id]) map[id] = [];
    };

    sites?.forEach((site) => {
      const id = String(site.site_id);
      ensureSite(id, `${site.site_name} (Site #${site.site_id})`);
    });

    const resolveSiteId = (stream, camera) => {
      if (stream?.site_id) {
        const matchedSite = sites?.find((s) => String(s.site_id) === String(stream.site_id));
        if (matchedSite) return String(matchedSite.site_id);
      }
      if (camera?.current_site || camera?.site_id) {
        const sId = String(camera.current_site || camera.site_id);
        const matchedSite = sites?.find((s) => String(s.site_id) === sId);
        if (matchedSite) return String(matchedSite.site_id);
      }
      if (stream?.local_server_mac) {
        const normStreamMac = String(stream.local_server_mac).replace(/[^a-f0-9]/gi, "").toLowerCase();
        const srv = servers?.find(
          (s) => String(s.mac_address || "").replace(/[^a-f0-9]/gi, "").toLowerCase() === normStreamMac
        );
        if (srv) {
          const matchedSite = sites?.find((s) => String(s.local_server_id) === String(srv.server_id));
          if (matchedSite) return String(matchedSite.site_id);
        }
      }
      return null;
    };

    const addedCodesBySite = {};
    const markAdded = (siteId, code) => {
      if (!addedCodesBySite[siteId]) addedCodesBySite[siteId] = new Set();
      addedCodesBySite[siteId].add(String(code));
    };

    // Add active streams whose server & site are genuinely authorized
    streams?.forEach((stream) => {
      const camera = cameras?.find((c) => String(c.camera_code) === String(stream.camera_code));
      const siteId = resolveSiteId(stream, camera);
      if (!siteId) return;
      const code = String(stream.camera_code);
      if (!addedCodesBySite[siteId]?.has(code)) {
        markAdded(siteId, code);
        map[siteId].push({
          cameraCode: code,
          locationName: camera?.location_name || `Camera ${code}`,
          camera,
          stream,
        });
      }
    });

    // Also include registered cameras already mapped to a site (even if currently paused/offline)
    cameras?.forEach((camera) => {
      const siteId = resolveSiteId(null, camera);
      if (!siteId) return;
      const code = String(camera.camera_code);
      if (!addedCodesBySite[siteId]?.has(code)) {
        markAdded(siteId, code);
        map[siteId].push({
          cameraCode: code,
          locationName: camera.location_name || `Camera ${code}`,
          camera,
          stream: null,
        });
      }
    });

    return { siteOptions: options, itemsBySite: map };
  }, [sites, streams, cameras, servers]);

  if (isLoadingStreams || isLoadingCameras || isLoadingSites) {
    return (
      <div className="flex h-80 items-center justify-center text-sm text-ink-3">
        Loading site and camera directory...
      </div>
    );
  }

  const camerasForSite = selectedSiteId ? itemsBySite[selectedSiteId] || [] : [];
  const selectedEntry = camerasForSite.find((item) => item.cameraCode === selectedCameraCode) || null;
  const selectedSiteLabel = siteOptions.find((s) => s.id === selectedSiteId)?.label || "";

  const handleSiteChange = (e) => {
    setSelectedSiteId(e.target.value);
    setSelectedCameraCode("");
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Live property surveillance"
        description="Select a property site and camera location to initiate a single on-demand live stream without overloading the cloud hub."
        action={
          <Badge variant="secondary" className="px-3 py-1.5 text-sm">
            {siteOptions.length} {siteOptions.length === 1 ? "site" : "sites"} available
          </Badge>
        }
      />

      {/* Cascading Site -> Camera Selection Controls */}
      <Card className="p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {/* Dropdown 1: Select Site */}
          <div className="space-y-1.5">
            <label
              htmlFor="live-site-select"
              className="flex items-center gap-2 text-sm font-medium text-ink"
            >
              <Building2 className="h-4 w-4 text-accent" strokeWidth={1.5} />
              <span>1. Property site</span>
            </label>
            <Select
              id="live-site-select"
              value={selectedSiteId}
              onChange={handleSiteChange}
            >
              <option value="">Select a development site...</option>
              {siteOptions.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.label}
                </option>
              ))}
            </Select>
            <p className="text-xs text-ink-3">
              Choose the estate you wish to inspect first.
            </p>
          </div>

          {/* Dropdown 2: Select Camera Location (disabled until site is chosen) */}
          <div className="space-y-1.5">
            <label
              htmlFor="live-camera-select"
              className="flex items-center gap-2 text-sm font-medium text-ink"
            >
              <Camera className="h-4 w-4 text-accent" strokeWidth={1.5} />
              <span>2. Camera location</span>
            </label>
            <Select
              id="live-camera-select"
              value={selectedCameraCode}
              onChange={(e) => setSelectedCameraCode(e.target.value)}
              disabled={!selectedSiteId}
            >
              <option value="">
                {!selectedSiteId
                  ? "Select a site first..."
                  : camerasForSite.length === 0
                  ? "No cameras configured for this site"
                  : "Select camera location..."}
              </option>
              {camerasForSite.map((item) => (
                <option key={item.cameraCode} value={item.cameraCode}>
                  {item.locationName} (Unit #{item.cameraCode})
                  {!item.stream ? " — Standby / Offline" : ""}
                </option>
              ))}
            </Select>
            <p className="text-xs text-ink-3">
              {selectedSiteId
                ? `${camerasForSite.length} ${camerasForSite.length === 1 ? "camera" : "cameras"} available at this site.`
                : "Enabled once a property site is selected."}
            </p>
          </div>
        </div>
      </Card>

      {/* Single On-Demand Stream Viewport */}
      {selectedEntry ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-line pb-3">
            <div>
              <p className="text-xs text-ink-3">{selectedSiteLabel}</p>
              <h2 className="font-display text-xl sm:text-2xl font-normal text-ink">
                {selectedEntry.locationName}
              </h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedCameraCode("")}
            >
              Close stream
            </Button>
          </div>

          <div className="max-w-3xl">
            <HlsPlayer
              key={`${selectedSiteId}-${selectedEntry.cameraCode}`}
              url={selectedEntry.stream?.hls_url || ""}
              cameraCode={selectedEntry.cameraCode}
              title={
                <EditableTitle
                  camera={selectedEntry.camera}
                  updateCameraMutation={updateCameraMutation}
                  fallbackName={selectedEntry.locationName}
                />
              }
              status={selectedEntry.stream ? selectedEntry.stream.status : "paused"}
              isAdmin={isAdmin}
              onPause={() => pauseMutation.mutate(selectedEntry.cameraCode)}
              onResume={() => resumeMutation.mutate(selectedEntry.cameraCode)}
              isPending={pauseMutation.isPending || resumeMutation.isPending}
            />
          </div>
        </section>
      ) : (
        <Card className="p-8 sm:p-12 text-center space-y-2.5">
          <Video className="h-8 w-8 text-ink-3 mx-auto" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-normal text-ink">
            {!selectedSiteId
              ? "Select a property site to begin"
              : "Select a camera location to stream"}
          </h2>
          <p className="text-sm text-ink-3 max-w-md mx-auto">
            {!selectedSiteId
              ? "Streams remain idle until you select a specific site and camera, keeping cloud relay load low."
              : "Choose a camera location from the second dropdown above to establish its live stream lease."}
          </p>
        </Card>
      )}
    </div>
  );
}
