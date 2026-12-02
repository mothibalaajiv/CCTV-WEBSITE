import { useEffect, useState, useCallback } from "react";
import api from "../../lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Button } from "../../components/ui/button";
import { RefreshCw, CheckCircle2, AlertCircle, MapPin, Camera } from "lucide-react";
import logoImg from "../../../logo/Logo.png";

export default function LocationUpdater() {
  const [cameras, setCameras] = useState([]);
  const [loadingCameras, setLoadingCameras] = useState(true);
  const [cameraId, setCameraId] = useState("");
  const [locationName, setLocationName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const loadCameras = useCallback(async () => {
    try {
      const res = await api.get("/public/cameras");
      const list = Array.isArray(res.data) ? res.data : [];
      setCameras(list);
    } catch {
      // Keep manual Camera ID entry usable even if lookup fails
      setCameras([]);
    } finally {
      setLoadingCameras(false);
    }
  }, []);

  const fetchCameras = useCallback(async () => {
    setLoadingCameras(true);
    await loadCameras();
  }, [loadCameras]);

  useEffect(() => {
    let active = true;
    api
      .get("/public/cameras")
      .then((res) => {
        if (active) setCameras(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setCameras([]);
      })
      .finally(() => {
        if (active) setLoadingCameras(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectCamera = (e) => {
    const selectedCode = e.target.value;
    setCameraId(selectedCode);
    setStatus({ type: "", message: "" });

    const matched = cameras.find((c) => String(c.camera_code) === String(selectedCode));
    if (matched) {
      setLocationName(matched.location_name || "");
    } else {
      setLocationName("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedId = cameraId.trim();
    const trimmedLocation = locationName.trim();

    setStatus({ type: "", message: "" });

    if (!trimmedId) {
      setStatus({ type: "error", message: "Please select or enter a Camera ID." });
      return;
    }

    if (!trimmedLocation) {
      setStatus({ type: "error", message: "Please enter a new Location Name." });
      return;
    }

    setIsSaving(true);
    try {
      await api.put(`/public/cameras/${encodeURIComponent(trimmedId)}/location`, {
        location_name: trimmedLocation,
      });

      setStatus({
        type: "success",
        message: `Updated camera #${trimmedId} to "${trimmedLocation}".`,
      });
      setCameraId("");
      setLocationName("");
      await fetchCameras();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update camera location.";
      if (err.response?.status === 404 || msg === "Camera not found") {
        setStatus({ type: "error", message: "Camera ID does not exist." });
      } else {
        setStatus({ type: "error", message: msg });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const matchedCamera = cameras.find((c) => String(c.camera_code) === String(cameraId.trim()));

  return (
    <div className="min-h-dvh bg-bg text-ink flex flex-col items-center justify-center px-4 py-8 sm:px-6 safe-top safe-bottom">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex items-center gap-3">
            <img
              src={logoImg}
              alt="AdaCurve logo"
              width={72}
              height={40}
              className="h-9 w-auto object-contain shrink-0"
            />
            <div className="text-left">
              <div className="font-display text-lg text-ink leading-tight">AdaCurve</div>
              <div className="text-xs text-ink-3">Field technician utility</div>
            </div>
          </div>
          <h1 className="font-display text-3xl font-normal tracking-tight text-ink pt-2">
            Camera location updater
          </h1>
          <p className="text-sm text-ink-2">
            Update the physical zone label for an installed camera unit.
          </p>
        </div>

        {/* Form Card */}
        <Card className="rounded-2xl sm:rounded-3xl">
          <form onSubmit={handleSubmit}>
            <CardHeader className="border-b border-line pb-4">
              <CardTitle>Camera assignment</CardTitle>
              <CardDescription>
                Choose an existing camera from the directory or enter its Camera ID directly.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 pt-6">
              {/* Camera Dropdown Lookup */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="camera-lookup" className="flex items-center gap-1.5 text-sm font-medium text-ink">
                    <Camera className="h-4 w-4 text-accent" strokeWidth={1.5} />
                    <span>Select camera unit</span>
                  </label>
                  <button
                    type="button"
                    onClick={fetchCameras}
                    disabled={loadingCameras}
                    aria-label="Refresh camera list"
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-3 hover:text-accent transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingCameras ? "animate-spin" : ""}`} strokeWidth={1.5} />
                    <span>Refresh</span>
                  </button>
                </div>

                <Select
                  id="camera-lookup"
                  value={matchedCamera ? String(matchedCamera.camera_code) : ""}
                  onChange={handleSelectCamera}
                  disabled={loadingCameras}
                >
                  <option value="">
                    {loadingCameras
                      ? "Loading registered cameras..."
                      : cameras.length === 0
                      ? "No cameras loaded — enter ID below"
                      : "Choose from registered cameras..."}
                  </option>
                  {cameras.map((cam) => (
                    <option key={cam.camera_code} value={cam.camera_code}>
                      #{cam.camera_code} — {cam.location_name || "Unassigned zone"}
                    </option>
                  ))}
                </Select>
              </div>

              {/* Manual or Auto-filled Camera ID */}
              <div className="space-y-1.5">
                <label htmlFor="camera-id" className="block text-sm font-medium text-ink">
                  Camera ID
                </label>
                <Input
                  id="camera-id"
                  className="font-mono"
                  placeholder="Enter Camera ID (e.g. 100001)"
                  value={cameraId}
                  onChange={(e) => {
                    setCameraId(e.target.value);
                    setStatus({ type: "", message: "" });
                  }}
                />
              </div>

              {/* New Location Name */}
              <div className="space-y-1.5">
                <label htmlFor="location-name" className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <MapPin className="h-4 w-4 text-accent" strokeWidth={1.5} />
                  <span>New location name</span>
                </label>
                <Input
                  id="location-name"
                  placeholder="Enter new location name (e.g. Main Gate)"
                  value={locationName}
                  onChange={(e) => {
                    setLocationName(e.target.value);
                    setStatus({ type: "", message: "" });
                  }}
                />
                {matchedCamera?.location_name && (
                  <p className="text-xs text-ink-3">
                    Current label: <span className="text-ink-2 font-medium">{matchedCamera.location_name}</span>
                  </p>
                )}
              </div>

              {/* Status Feedback */}
              {status.message && (
                <div
                  role={status.type === "error" ? "alert" : "status"}
                  className={
                    status.type === "success"
                      ? "flex items-start gap-2 rounded-lg border border-status-ok-line bg-status-ok-bg px-3.5 py-2.5 text-sm text-status-ok"
                      : "flex items-start gap-2 rounded-lg border border-status-err-line bg-status-err-bg px-3.5 py-2.5 text-sm text-status-err"
                  }
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                  )}
                  <span>{status.message}</span>
                </div>
              )}
            </CardContent>

            <CardFooter className="border-t border-line pt-5">
              <Button type="submit" disabled={isSaving} className="w-full">
                {isSaving ? "Saving..." : "Save location"}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <p className="text-center text-xs text-ink-3">
          AdaCurve Property Oversight · Direct technician access only
        </p>
      </div>
    </div>
  );
}
