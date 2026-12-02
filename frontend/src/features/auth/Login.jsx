import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import { LandingSplash, EstateOversightGraphic } from "./ArchitecturalIntro";
import logoImg from "../../../logo/Logo.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const loggedInUser = await login(username, password);
      navigate(loggedInUser?.role === "admin" ? "/dashboard" : "/live");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid username or password. Verify your credentials and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {showSplash && <LandingSplash onComplete={() => setShowSplash(false)} />}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-center">
        {/* Corporate Identity & Architectural Visual Showcase */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={logoImg}
                alt="AdaCurve logo"
                width={80}
                height={44}
                className="h-10 sm:h-11 w-auto object-contain shrink-0"
              />
              <div>
                <div className="font-display text-lg text-ink leading-tight">AdaCurve</div>
                <div className="text-xs text-ink-3">Property Promoters &amp; Governance</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl lg:text-5xl leading-tight">
              Transparent site oversight.{" "}
              <span className="text-accent">Uncompromising trust.</span>
            </h1>
            <p className="text-sm sm:text-base text-ink-2 max-w-xl leading-relaxed">
              AdaCurve doesn&apos;t just provide properties; we build trust through transparency and accountability. Inspect live development perimeters and verified local recording across our portfolio.
            </p>
          </div>

          {/* Graphical Architectural Estate Schematic */}
          <EstateOversightGraphic />
        </div>

        {/* Sign-in Card */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto lg:mr-0 lg:ml-auto">
          <Card className="rounded-2xl sm:rounded-3xl p-0 sm:p-4">
            <CardHeader className="space-y-2 pb-4">
              <CardTitle className="font-display text-2xl font-normal text-ink">
                Sign in to AdaCurve
              </CardTitle>
              <CardDescription className="text-sm text-ink-3">
                Enter your stakeholder credentials to view authorized property estates and live surveillance telemetry.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-status-err-line bg-status-err-bg px-3.5 py-2.5 text-sm text-status-err"
                  >
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink" htmlFor="username">
                    Username
                  </label>
                  <Input
                    id="username"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink" htmlFor="password">
                    Password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-3 pt-2">
                <Button type="submit" disabled={isLoading} className="w-full h-11">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in to oversight portal</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                    </>
                  )}
                </Button>
                <p className="text-center text-xs text-ink-3">
                  Authorized client and management access. Viewing sessions are logged for site security.
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
