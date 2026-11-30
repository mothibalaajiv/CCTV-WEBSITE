import { useQuery } from "@tanstack/react-query";
import { useSearchParams, Link } from "react-router-dom";
import api from "../../lib/api";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Search, ArrowRight, Building2, Camera, Server, Shield } from "lucide-react";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const { data: results, isLoading } = useQuery({
    queryKey: ["search", query],
    queryFn: () => api.get(`/system/search?q=${query}`).then((res) => res.data),
    enabled: !!query,
  });

  const getResultIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "site":
        return <Building2 className="h-4 w-4 text-[#C6A66B]" />;
      case "camera":
        return <Camera className="h-4 w-4 text-[#C6A66B]" />;
      case "server":
        return <Server className="h-4 w-4 text-[#C6A66B]" />;
      default:
        return <Shield className="h-4 w-4 text-[#C6A66B]" />;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-[#1E3347] pb-6 space-y-1">
        <div className="flex items-center gap-2">
          <Badge variant="gold">PORTAL LOOKUP</Badge>
          <span className="text-xs text-[#8FA2B5] font-mono tracking-wider">SEARCH RESULTS</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2">
          <Search className="h-6 w-6 text-[#C6A66B]" />
          <span>Results for "{query}"</span>
        </h1>
        <p className="text-xs sm:text-sm text-[#8FA2B5]">
          Matching property estates, surveillance camera nodes, and telemetry records across the AdaCurve portfolio.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-xs text-[#8FA2B5]">
          Querying AdaCurve infrastructure directory...
        </div>
      ) : results?.length ? (
        <div className="space-y-3">
          {results.map((result, idx) => (
            <Link key={idx} to={result.link} className="block group">
              <Card className="border-[#1E3347] bg-[#101D2B] transition-all duration-200 hover:border-[#C6A66B]/50 hover:bg-[#142334]">
                <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 rounded-lg bg-[#0B1520] border border-[#1E3347] group-hover:border-[#C6A66B]/30 transition-colors">
                      {getResultIcon(result.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#C6A66B] font-semibold">
                          {result.type}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-[#F4F5F3] transition-colors">
                        {result.title}
                      </h3>
                      {result.subtitle && (
                        <p className="text-xs text-[#8FA2B5] mt-0.5">{result.subtitle}</p>
                      )}
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-[#8FA2B5] group-hover:text-[#C6A66B] group-hover:translate-x-1 transition-all shrink-0" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="border-[#1E3347] bg-[#101D2B] p-12 text-center space-y-2">
          <Search className="h-8 w-8 text-[#C6A66B]/40 mx-auto" />
          <p className="text-sm font-semibold text-white">No matching assets found</p>
          <p className="text-xs text-[#8FA2B5]">
            Try searching with a camera ID, site title, or server identifier.
          </p>
        </Card>
      )}
    </div>
  );
}
