import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../../components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function CreateUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "user",
    assigned_sites: [],
  });

  const { data: sites } = useQuery({
    queryKey: ["sites"],
    queryFn: () => api.get("/sites").then((res) => res.data),
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post("/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      navigate("/users");
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to create stakeholder account.");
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
        <Link to="/users">
          <Button variant="outline" size="icon" aria-label="Back to stakeholder access">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-normal text-ink">
            Create stakeholder account
          </h1>
          <p className="text-sm text-ink-3">
            Provision access for clients, security operators, or administrators.
          </p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-line pb-4">
            <CardTitle>Account details</CardTitle>
            <CardDescription>
              Credentials determine which property estates this user can inspect.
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
              <label htmlFor="user-username" className="block text-sm font-medium text-ink">
                Username
              </label>
              <Input
                id="user-username"
                required
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="e.g. client_director"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="user-password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <Input
                id="user-password"
                required
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter a strong passphrase"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="user-role" className="block text-sm font-medium text-ink">
                Role
              </label>
              <Select
                id="user-role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="user">Client stakeholder (view assigned estates)</option>
                <option value="security">Security operator (live monitoring)</option>
                <option value="admin">Administrator (full oversight)</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-ink">
                Authorized property sites
              </span>
              <div className="max-h-48 overflow-y-auto rounded-lg border border-line bg-bg p-2 space-y-1">
                {sites?.map((site) => (
                  <label
                    key={site.site_id}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-subtle cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-line accent-accent cursor-pointer"
                        checked={formData.assigned_sites.includes(site.site_id)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData((prev) => ({
                            ...prev,
                            assigned_sites: checked
                              ? [...prev.assigned_sites, site.site_id]
                              : prev.assigned_sites.filter((id) => id !== site.site_id),
                          }));
                        }}
                      />
                      <span className="text-sm text-ink">{site.site_name}</span>
                    </div>
                    <span className="font-mono text-xs text-ink-3 tabular-nums">
                      #{site.site_id}
                    </span>
                  </label>
                ))}
                {!sites?.length && (
                  <p className="py-3 text-center text-xs text-ink-3">
                    No development sites registered yet.
                  </p>
                )}
              </div>
            </div>
          </CardContent>

          <CardFooter className="border-t border-line pt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
            <Button variant="outline" type="button" className="w-full sm:w-auto" onClick={() => navigate("/users")}>
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={mutation.isPending}>
              {mutation.isPending ? "Creating..." : "Create account"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
