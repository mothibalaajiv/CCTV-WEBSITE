import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { UserPlus, ArrowLeft, Shield, Lock, User, Building2, Check } from "lucide-react";

export default function CreateUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
      alert(err.response?.data?.message || "Error creating stakeholder account");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/users">
          <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <Badge variant="gold">CREDENTIAL PROVISIONING</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
            Create Stakeholder Account
          </h1>
        </div>
      </div>

      <Card className="border-[#1E3347] bg-[#101D2B] shadow-2xl">
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-[#1E3347] pb-5">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#C6A66B]" />
              <CardTitle className="text-base text-white font-semibold">Account Credentials & Access Scope</CardTitle>
            </div>
            <CardDescription className="text-xs text-[#8FA2B5]">
              Provision credentials for property stakeholders, security staff, or administrators.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 pt-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#C6A66B]" />
                Username / Identifier
              </label>
              <Input
                required
                className="bg-[#0B1520] border-[#1E3347] text-white focus:border-[#C6A66B] placeholder:text-[#8FA2B5]/50 h-10"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="e.g. adacurve_director"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#C6A66B]" />
                Password
              </label>
              <Input
                required
                type="password"
                className="bg-[#0B1520] border-[#1E3347] text-white focus:border-[#C6A66B] placeholder:text-[#8FA2B5]/50 h-10"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Strong passphrase or security key"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#C6A66B]" />
                System Role & Privilege Tier
              </label>
              <select
                className="w-full h-10 px-3 rounded-lg border border-[#1E3347] bg-[#0B1520] text-sm text-white focus:outline-none focus:border-[#C6A66B] transition-colors"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="user" className="bg-[#101D2B] text-white">Property Stakeholder / Client (View Assigned Feeds)</option>
                <option value="security" className="bg-[#101D2B] text-white">Security Operator (Live Monitoring & Diagnostics)</option>
                <option value="admin" className="bg-[#101D2B] text-white">AdaCurve Executive / Administrator (Full Governance)</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-[#C6A66B]" />
                Property Site Authorizations
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto p-3 rounded-lg border border-[#1E3347] bg-[#0B1520]">
                {sites?.map((site) => (
                  <label
                    key={site.site_id}
                    className="flex items-center justify-between p-2 rounded-md hover:bg-[#162638] cursor-pointer transition-colors border border-transparent hover:border-[#1E3347]"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-[#1E3347] bg-[#101D2B] text-[#C6A66B] accent-[#C6A66B] focus:ring-0 cursor-pointer"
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
                      <span className="text-sm font-medium text-white">{site.site_name}</span>
                    </div>
                    <span className="text-xs font-mono text-[#8FA2B5]">Site #{site.site_id}</span>
                  </label>
                ))}
                {!sites?.length && (
                  <div className="text-xs text-[#8FA2B5] text-center py-3">No active sites registered yet.</div>
                )}
              </div>
            </div>
          </CardContent>

          <CardFooter className="border-t border-[#1E3347] pt-5 flex justify-end gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate("/users")}
              className="border-[#1E3347] text-slate-300 hover:bg-[#162638]"
            >
              Cancel
            </Button>
            <Button
              variant="gold"
              type="submit"
              disabled={mutation.isPending}
              className="gap-2 font-medium"
            >
              {mutation.isPending ? "Provisioning..." : "Provision Account"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
