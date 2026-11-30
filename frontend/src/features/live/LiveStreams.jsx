import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import api from "../../lib/api";
import HlsPlayer from "./HlsPlayer";
import { useAuth } from "../../hooks/useAuth";
import { Pencil, Check, X, Building2, Video, ShieldCheck, Eye, Radio } from "lucide-react";
import { Badge } from "../../components/ui/badge";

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
      <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
        <input 
          className="bg-[#0B1520] border border-[#C6A66B] rounded px-2 py-0.5 text-white text-xs focus:outline-none"
          value={value} 
          onChange={e => setValue(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          autoFocus 
        />
        <button onClick={handleSave} className="text-[#C6A66B] hover:text-[#D4B982]">
          <Check className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => { setIsEditing(false); setValue(camera.location_name); }} className="text-[#8FA2B5] hover:text-white">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 group">
      <span className="font-semibold text-white">{camera.location_name}</span>
      <span className="text-[11px] font-mono text-[#C6A66B] px-1.5 py-0.2 rounded bg-[#C6A66B]/15 border border-[#C6A66B]/30">
        #{camera.camera_code}
      </span>
      <button 
        onClick={() => setIsEditing(true)}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-[#8FA2B5] hover:text-[#C6A66B]"
        title="Edit Location Label"
      >
        <Pencil className="h-3 w-3" />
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
    queryFn: () => api.get("/servers").then(res => res.data)
  });

  const { data: sites } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then(res => res.data)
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cameras"] })
  });

  if (isLoadingStreams || isLoadingCameras) {
    return (
      <div className="flex h-96 items-center justify-center text-[#8FA2B5] text-sm">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 border-2 border-[#C6A66B] border-t-transparent rounded-full animate-spin" />
          <span>Connecting to AdaCurve Live Surveillance Mesh...</span>
        </div>
      </div>
    );
  }

  // Group streams by Site
  const groupedStreams = {};
  streams?.forEach(stream => {
    const camera = cameras?.find(c => String(c.camera_code) === String(stream.camera_code));
    let siteName = null;

    if (camera?.current_site || camera?.site_id) {
      const siteId = camera.current_site || camera.site_id;
      const site = sites?.find(s => String(s.site_id) === String(siteId));
      if (site) siteName = `${site.site_name} (Site ${site.site_id})`;
    }

    if (!siteName && stream.local_server_mac) {
      const server = servers?.find(s => String(s.mac_address).toLowerCase() === String(stream.local_server_mac).toLowerCase());
      if (server) {
        const site = sites?.find(s => String(s.local_server_id) === String(server.server_id));
        if (site) siteName = `${site.site_name} (Site ${site.site_id})`;
      }
    } 

    if (!siteName && sites && sites.length > 0) {
      const primarySite = sites[0];
      siteName = `${primarySite.site_name} (Site ${primarySite.site_id})`;
    }

    if (!siteName) {
      siteName = "KECT - TBI (Site 101)";
    }

    if (!groupedStreams[siteName]) groupedStreams[siteName] = [];
    groupedStreams[siteName].push({ stream, camera });
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E3347] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="gold">TRANSPARENT CLIENT STREAMING</Badge>
            <span className="text-xs text-[#8FA2B5] font-mono">ON-DEMAND LEASE PROTOCOL</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Live Property Surveillance Feeds
          </h1>
          <p className="text-xs sm:text-sm text-[#8FA2B5] max-w-2xl">
            Direct, verifiable video telemetry across active AdaCurve real estate development perimeters.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-[#101D2B] border border-[#1E3347] flex items-center gap-2 text-xs text-[#D4B982]">
            <Radio className="h-3.5 w-3.5 text-[#C6A66B] animate-pulse" />
            <span className="font-semibold">{streams?.length || 0} Total Units Configured</span>
          </div>
        </div>
      </div>

      {/* Stream Feeds Grouped by Site */}
      {Object.keys(groupedStreams).map(site => (
        <div key={site} className="space-y-4">
          <div className="flex items-center justify-between bg-[#101D2B] border border-[#1E3347] p-4 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-[#162638] border border-[#C6A66B]/30 flex items-center justify-center text-[#C6A66B]">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  {site}
                </h2>
                <p className="text-xs text-[#8FA2B5]">
                  Active development site &bull; Continuous local recording verified
                </p>
              </div>
            </div>

            <Badge variant="gold" className="text-xs">
              {groupedStreams[site].length} {groupedStreams[site].length === 1 ? "Camera Feed" : "Camera Feeds"}
            </Badge>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {groupedStreams[site].map(({ stream, camera }) => (
              <HlsPlayer 
                key={stream._id} 
                url={stream.hls_url} 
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
        </div>
      ))}

      {streams?.length === 0 && (
        <div className="p-12 text-center rounded-2xl border border-[#1E3347] bg-[#101D2B] space-y-3">
          <Video className="h-10 w-10 text-[#8FA2B5]/40 mx-auto" />
          <h3 className="text-base font-semibold text-white">No Stream Channels Configured</h3>
          <p className="text-xs text-[#8FA2B5] max-w-md mx-auto">
            Once property cameras are registered and associated with a local server, live on-demand feeds will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
