import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Building2, ShieldCheck, Eye, Lock, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await login(username, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid username or password. Please verify your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Corporate Value & Trust Presentation (Left Column) */}
      <div className="lg:col-span-7 space-y-8 pr-0 lg:pr-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#162638] border border-[#1E3347] text-[#D4B982] text-xs font-semibold tracking-wider uppercase">
            <Building2 className="h-3.5 w-3.5 text-[#C6A66B]" />
            Real Estate & Property Promoters
          </div>
          
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
            Transparent Site Oversight. <br />
            <span className="text-[#C6A66B]">Uncompromising Trust.</span>
          </h1>
          
          <p className="text-base sm:text-lg text-[#8FA2B5] max-w-xl font-normal leading-relaxed">
            At AdaCurve, we believe true luxury starts with total accountability. Our verified surveillance platform provides clients and stakeholders with direct, tamper-resistant visibility across all development milestones.
          </p>
        </div>

        {/* Corporate Trust Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-[#101D2B]/80 border border-[#1E3347] space-y-2">
            <div className="flex items-center gap-2 text-white font-medium text-sm">
              <ShieldCheck className="h-4 w-4 text-[#C6A66B]" />
              <span>Verifiable Accountability</span>
            </div>
            <p className="text-xs text-[#8FA2B5] leading-relaxed">
              Every camera stream and site perimeter is backed by 24/7 continuous local recording and cloud telemetry.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#101D2B]/80 border border-[#1E3347] space-y-2">
            <div className="flex items-center gap-2 text-white font-medium text-sm">
              <Eye className="h-4 w-4 text-[#C6A66B]" />
              <span>Client Transparency</span>
            </div>
            <p className="text-xs text-[#8FA2B5] leading-relaxed">
              Real-time on-demand stream delivery ensures investors inspect real progress on active properties at any moment.
            </p>
          </div>
        </div>

        {/* Core Organization Mantra */}
        <div className="border-l-2 border-[#C6A66B] pl-4 py-1 text-xs sm:text-sm text-[#F4F5F3]/80 italic">
          "AdaCurve doesn't just provide properties; it builds trust through transparency and accountability."
        </div>
      </div>

      {/* Corporate Login Portal Card (Right Column) */}
      <div className="lg:col-span-5 w-full">
        <Card className="border-[#1E3347] bg-[#101D2B] shadow-2xl relative overflow-hidden">
          {/* Subtle top gold accent line */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#C6A66B] via-[#E2CA92] to-[#C6A66B]" />
          
          <CardHeader className="space-y-2 pb-6 pt-7">
            <div className="flex items-center justify-between">
              <Badge variant="gold">PORTAL ACCESS</Badge>
              <span className="text-[11px] text-[#8FA2B5] font-mono">v2.4 SECURED</span>
            </div>
            <CardTitle className="text-2xl text-white font-semibold tracking-tight">
              Sign In to AdaCurve
            </CardTitle>
            <CardDescription className="text-xs text-[#8FA2B5] leading-relaxed">
              Enter your authorized credentials to access live project surveillance and verified site status.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 rounded-md bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs flex items-start gap-2">
                  <span className="font-semibold">Notice:</span>
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#F4F5F3]" htmlFor="username">
                  Username or Client ID
                </label>
                <div className="relative">
                  <Input
                    id="username"
                    placeholder="e.g. admin or client_account"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="pl-3 text-sm placeholder:text-[#8FA2B5]/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#F4F5F3]" htmlFor="password">
                    Password
                  </label>
                  <span className="text-[11px] text-[#8FA2B5]">Confidential</span>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-3 text-sm placeholder:text-[#8FA2B5]/50"
                  />
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 pt-2">
              <Button 
                type="submit" 
                variant="default"
                disabled={isLoading}
                className="w-full text-sm font-semibold tracking-wider py-2.5 h-11"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0B1520]" />
                    Authenticating Session...
                  </>
                ) : (
                  <>
                    Access Surveillance Portal
                    <ArrowRight className="ml-2 h-4 w-4 text-[#0B1520]" />
                  </>
                )}
              </Button>

              <div className="text-center text-[11px] text-[#8FA2B5]/80 space-y-1">
                <p>Authorized Client & Investor Portal</p>
                <p className="text-[10px] text-[#8FA2B5]/60">
                  All viewing sessions are recorded for security and accountability compliance.
                </p>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
