import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Building2, ArrowLeft, Server, User, MapPin } from "lucide-react";

export default function CreateSite() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
      alert(err.response?.data?.message || "Error creating property site");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const mappedServerIds = sites?.map((s) => s.local_server_id).filter(Boolean) || [];
  const availableServers = servers?.filter((s) => !mappedServerIds.includes(s.server_id)) || [];

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/sites">
          <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <Badge variant="gold">PROPERTY PORTFOLIO</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
            Register Property Site
          </h1>
        </div>
      </div>

      <Card className="border-[#1E3347] bg-[#101D2B] shadow-2xl">
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-[#1E3347] pb-5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#C6A66B]" />
              <CardTitle className="text-base text-white font-semibold">Real Estate Site Specification</CardTitle>
            </div>
            <CardDescription className="text-xs text-[#8FA2B5]">
              Bind an on-site edge recording server and responsible supervisor to a development perimeter.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 pt-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#C6A66B]" />
                Property Estate Name
              </label>
              <Input
                required
                className="bg-[#0B1520] border-[#1E3347] text-white focus:border-[#C6A66B] placeholder:text-[#8FA2B5]/50 h-10"
                value={formData.site_name}
                onChange={(e) => setFormData({ ...formData, site_name: e.target.value })}
                placeholder="e.g. AdaCurve Prime Residences - Phase 1"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Server className="h-3.5 w-3.5 text-[#C6A66B]" />
                Assign Edge Recording Hub
              </label>
              <select
                className="w-full h-10 px-3 rounded-lg border border-[#1E3347] bg-[#0B1520] text-sm text-white focus:outline-none focus:border-[#C6A66B] transition-colors"
                value={formData.local_server_id}
                onChange={(e) => setFormData({ ...formData, local_server_id: e.target.value })}
              >
                <option value="" className="bg-[#101D2B] text-slate-400">Select Available Edge Server</option>
                {availableServers.map((server) => (
                  <option key={server.server_id} value={server.server_id} className="bg-[#101D2B] text-white">
                    Edge Hub #{server.server_id} — MAC: {server.mac_address}
                  </option>
                ))}
              </select>
              {availableServers.length === 0 && (
                <p className="text-[11px] text-[#8FA2B5]">
                  Note: All registered edge servers are currently assigned to active sites. Register a new server if needed.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#C6A66B]" />
                Primary Oversight Supervisor
              </label>
              <select
                className="w-full h-10 px-3 rounded-lg border border-[#1E3347] bg-[#0B1520] text-sm text-white focus:outline-none focus:border-[#C6A66B] transition-colors"
                value={formData.assigned_user}
                onChange={(e) => setFormData({ ...formData, assigned_user: e.target.value })}
              >
                <option value="" className="bg-[#101D2B] text-slate-400">Select Responsible User</option>
                {users?.map((user) => (
                  <option key={user._id} value={user._id} className="bg-[#101D2B] text-white">
                    {user.username} ({user.role?.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
          </CardContent>

          <CardFooter className="border-t border-[#1E3347] pt-5 flex justify-end gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate("/sites")}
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
              {mutation.isPending ? "Creating..." : "Register Property Site"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
