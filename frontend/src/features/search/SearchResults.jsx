import { useQuery } from "@tanstack/react-query";
import { useSearchParams, Link } from "react-router-dom";
import api from "../../lib/api";
import { Card, CardContent } from "../../components/ui/card";
import { PageHeader } from "../../components/ui/page-header";
import { ArrowRight, Building2, Camera, Server, Shield } from "lucide-react";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const { data: results, isLoading } = useQuery({
    queryKey: ["search", query],
    queryFn: () => api.get(`/system/search?q=${encodeURIComponent(query)}`).then((res) => res.data),
    enabled: !!query,
  });

  const getResultIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "site":
        return <Building2 className="h-4 w-4 text-accent" strokeWidth={1.5} />;
      case "camera":
        return <Camera className="h-4 w-4 text-accent" strokeWidth={1.5} />;
      case "server":
        return <Server className="h-4 w-4 text-accent" strokeWidth={1.5} />;
      default:
        return <Shield className="h-4 w-4 text-accent" strokeWidth={1.5} />;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Search results for "${query}"`}
        description="Matching property developments, perimeter cameras, and edge infrastructure."
      />

      {isLoading ? (
        <div className="py-12 text-center text-sm text-ink-3">
          Searching AdaCurve portfolio...
        </div>
      ) : results?.length ? (
        <div className="space-y-3">
          {results.map((result, idx) => (
            <Link key={idx} to={result.link} className="block group">
              <Card className="hover:border-line-strong">
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-subtle">
                      {getResultIcon(result.type)}
                    </div>
                    <div>
                      <span className="text-xs font-medium text-accent capitalize">
                        {result.type}
                      </span>
                      <h3 className="text-base font-medium text-ink">
                        {result.title}
                      </h3>
                      {result.subtitle && (
                        <p className="text-xs text-ink-3">{result.subtitle}</p>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-3 group-hover:text-accent transition-colors shrink-0" strokeWidth={1.5} />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center space-y-2">
          <p className="text-base font-medium text-ink">No matching results</p>
          <p className="text-sm text-ink-3">
            Try searching by site name, camera unit code, or server identifier.
          </p>
        </Card>
      )}
    </div>
  );
}
