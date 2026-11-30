import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../../components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function CreateSite() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");

  const { data: users } = useQuery({
    queryKey: ["users"],
    queryFn: () => api.get("/users").then((res) => res.data),
  });

  const { data: servers } = useQuery({
    queryKey: ["servers"],
    queryFn: () => api.get("/servers").then((res) => res.data),
  });

  const { data: sites } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then((res) => res.data),
  });

  const [formData, setFormData] = useState({
    site_name: "",
    local_server_id: "",
    assigned_user: "",
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post("/sites", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sites"] });
      navigate("/sites");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to register property site.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    mutation.mutate(formData);
  };

  const mappedServerIds = sites?.map((s) => s.local_server_id).filter(Boolean) || [];
  const availableServers = servers?.filter((s) => !mappedServerIds.includes(s.server_id)) || [];

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/sites">
          <Button variant="outline" size="icon" aria-label="Back to development sites">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-normal text-ink">
            Register property site
          </h1>
          <p className="text-sm text-ink-3">
            Link a real estate development to an edge recording hub and supervisor.
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-line pb-4">
            <CardTitle>Site specification</CardTitle>
            <CardDescription>
              All cameras connected to the assigned edge hub report under this property estate.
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
              <label htmlFor="site-name" className="block text-sm font-medium text-ink">
                Property estate name
              </label>
              <Input
                id="site-name"
                required
                value={formData.site_name}
                onChange={(e) => setFormData({ ...formData, site_name: e.target.value })}
                placeholder="e.g. AdaCurve Residences Phase 1"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-server" className="block text-sm font-medium text-ink">
                Edge recording hub
              </label>
              <Select
                id="site-server"
                value={formData.local_server_id}
                onChange={(e) => setFormData({ ...formData, local_server_id: e.target.value })}
              >
                <option value="">Select available edge hub</option>
                {availableServers.map((server) => (
                  <option key={server.server_id} value={server.server_id}>
                    Hub #{server.server_id} ({server.mac_address})
                  </option>
                ))}
              </Select>
              {availableServers.length === 0 && (
                <p className="text-xs text-ink-3">
                  All registered edge hubs are currently assigned to active sites.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="site-user" className="block text-sm font-medium text-ink">
                Primary supervisor
              </label>
              <Select
                id="site-user"
                value={formData.assigned_user}
                onChange={(e) => setFormData({ ...formData, assigned_user: e.target.value })}
              >
                <option value="">Select supervisor account</option>
                {users?.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.username} ({user.role})
                  </option>
                ))}
              </Select>
            </div>
          </CardContent>

          <CardFooter className="border-t border-line pt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
            <Button variant="outline" type="button" className="w-full sm:w-auto" onClick={() => navigate("/sites")}>
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Register site"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
