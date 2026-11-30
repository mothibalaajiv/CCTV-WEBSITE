import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import api from "../../lib/api";
import { Button } from "../../components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Server, ArrowLeft, Cpu } from "lucide-react";

export default function LocalServerRegister() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    mac_address: ""
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post("/servers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["servers"] });
      navigate("/servers");
    },
    onError: (err) => {
      alert(err.response?.data?.message || "Error registering edge server");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/servers">
          <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-lg">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <Badge variant="gold">EDGE COMPUTING INFRASTRUCTURE</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
            Register Edge Recording Hub
          </h1>
        </div>
      </div>
      
      <Card className="border-[#1E3347] bg-[#101D2B] shadow-2xl">
        <form onSubmit={handleSubmit}>
          <CardHeader className="border-b border-[#1E3347] pb-5">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#C6A66B]" />
              <CardTitle className="text-base text-white font-semibold">Edge Hub Telemetry Identity</CardTitle>
            </div>
            <CardDescription className="text-xs text-[#8FA2B5]">
              Enroll an on-premise AdaCurve Local Server that executes 24/7 video recording and on-demand streaming leases.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 pt-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[#C6A66B]" />
                Primary NIC MAC Address
              </label>
              <Input 
                required 
                className="bg-[#0B1520] border-[#1E3347] text-white focus:border-[#C6A66B] font-mono placeholder:text-[#8FA2B5]/50 h-10"
                placeholder="e.g. 11:22:33:44:55:66"
                value={formData.mac_address}
                onChange={e => setFormData({...formData, mac_address: e.target.value})}
              />
              <p className="text-[11px] text-[#8FA2B5]">
                The hardware MAC address of the physical network interface running the AdaCurve Local Agent.
              </p>
            </div>
          </CardContent>

          <CardFooter className="border-t border-[#1E3347] pt-5 flex justify-end gap-3">
            <Button 
              variant="outline" 
              type="button" 
              onClick={() => navigate("/servers")}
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
              {mutation.isPending ? "Registering..." : "Register Edge Hub"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
