import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function CameraRegister() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    mac_address: "",
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post("/cameras", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cameras"] });
      navigate("/cameras");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to register camera unit.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    mutation.mutate(formData);
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/cameras">
          <Button variant="outline" size="icon" aria-label="Back to camera units">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-normal text-ink">
            Register camera unit
          </h1>
          <p className="text-sm text-ink-3">
            Enroll an IP camera by its hardware MAC address.
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-line pb-4">
            <CardTitle>Camera hardware details</CardTitle>
            <CardDescription>
              Once registered, local edge hubs automatically detect and stream this unit on demand.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-6">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-status-err-line bg-status-err-bg px-3.5 py-2.5 text-sm text-status-err"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="camera-mac" className="block text-sm font-medium text-ink">
                Hardware MAC address
              </label>
              <Input
                id="camera-mac"
                required
                className="font-mono"
                placeholder="00:1A:79:11:22:33"
                value={formData.mac_address}
                onChange={(e) => setFormData({ ...formData, mac_address: e.target.value })}
              />
              <p className="text-xs text-ink-3">
                Printed on the camera housing label in colon-separated hex format.
              </p>
            </div>
          </CardContent>

          <CardFooter className="border-t border-line pt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
            <Button variant="outline" type="button" className="w-full sm:w-auto" onClick={() => navigate("/cameras")}>
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending}>
              {mutation.isPending ? "Registering..." : "Register camera"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
