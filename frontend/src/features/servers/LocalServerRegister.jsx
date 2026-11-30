import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { ArrowLeft } from "lucide-react";

export default function LocalServerRegister() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    mac_address: "",
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post("/servers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["servers"] });
      navigate("/servers");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to register edge recording hub.");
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
        <Link to="/servers">
          <Button variant="outline" size="icon" aria-label="Back to edge hubs">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-normal text-ink">
            Register edge recording hub
          </h1>
          <p className="text-sm text-ink-3">
            Enroll an on-premise server executing local retention and cloud stream relay.
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-line pb-4">
            <CardTitle>Edge server identity</CardTitle>
            <CardDescription>
              Provide the primary network interface MAC address of the local recording host.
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
              <label htmlFor="server-mac" className="block text-sm font-medium text-ink">
                Primary NIC MAC address
              </label>
              <Input
                id="server-mac"
                required
                className="font-mono"
                placeholder="11:22:33:44:55:66"
                value={formData.mac_address}
                onChange={(e) => setFormData({ ...formData, mac_address: e.target.value })}
              />
              <p className="text-xs text-ink-3">
                Used to authenticate heartbeats from the AdaCurve local site agent.
              </p>
            </div>
          </CardContent>

          <CardFooter className="border-t border-line pt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
            <Button variant="outline" type="button" className="w-full sm:w-auto" onClick={() => navigate("/servers")}>
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending}>
              {mutation.isPending ? "Registering..." : "Register hub"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
