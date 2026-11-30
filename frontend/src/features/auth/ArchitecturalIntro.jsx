import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

/**
 * Brief architectural entrance sequence shown when landing on the Login portal.
 * Respects prefers-reduced-motion and supports instant skip.
 */
export function LandingSplash({ onComplete }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      onComplete?.();
      return;
    }

    const fadeTimer = setTimeout(() => setFading(true), 1500);
    const doneTimer = setTimeout(() => onComplete?.(), 1950);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg px-6 transition-opacity duration-500 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-label="AdaCurve portal entrance"
    >
      <div className="flex flex-col items-center text-center space-y-6 max-w-sm">
        {/* Architectural Emblem SVG */}
        <svg
          viewBox="0 0 120 100"
          className="h-24 w-28 text-ink"
          fill="none"
          aria-hidden="true"
        >
          {/* Base ground rule */}
          <line
            x1="12"
            y1="84"
            x2="108"
            y2="84"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            className="arch-draw"
          />
          {/* Main architectural facade */}
          <path
            d="M28 84V32L60 16L92 32V84"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="arch-draw"
          />
          {/* Signature AdaCurve arch & keystone in carmine red */}
          <path
            d="M42 84V56C42 46 50 40 60 40C70 40 78 46 78 56V84"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
            className="arch-draw-delay"
          />
          <circle cx="60" cy="28" r="3" fill="var(--accent)" className="arch-fade" />
        </svg>

        <div className="space-y-2 arch-fade">
          <p className="font-display text-3xl font-normal tracking-tight text-ink">
            AdaCurve
          </p>
          <p className="text-sm text-ink-3">
            Building trust through transparent oversight
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFading(true);
            setTimeout(() => onComplete?.(), 200);
          }}
          className="text-xs font-medium text-ink-3 hover:text-accent transition-colors py-2 px-4 rounded-lg cursor-pointer"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}

/**
 * Framed architectural blueprint & surveillance schematic showing
 * AdaCurve's transparent site monitoring architecture.
 */
export function EstateOversightGraphic() {
  return (
    <div className="rounded-2xl border border-line bg-surface overflow-hidden">
      {/* Top schematic header */}
      <div className="flex items-center justify-between border-b border-line bg-subtle/60 px-4 py-2.5">
        <span className="text-xs font-medium text-ink-2">
          Site perimeter schematic
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-ok">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Verified feeds</span>
        </span>
      </div>

      {/* Architectural elevation SVG */}
      <div className="bg-subtle/30 px-4 py-5 sm:px-6">
        <svg
          viewBox="0 0 460 190"
          className="w-full h-auto"
          fill="none"
          role="img"
          aria-label="Architectural elevation of an AdaCurve residential property showing three active surveillance sightlines"
        >
          {/* Subtle elevation grid lines */}
          <line x1="20" y1="158" x2="440" y2="158" stroke="var(--line-strong)" strokeWidth="1" />
          <line x1="20" y1="120" x2="440" y2="120" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />
          <line x1="20" y1="82" x2="440" y2="82" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 4" />

          {/* Left Gatehouse Structure */}
          <rect
            x="48"
            y="108"
            width="64"
            height="50"
            rx="2"
            fill="var(--surface)"
            stroke="var(--text)"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />
          <line x1="42" y1="108" x2="118" y2="108" stroke="var(--text)" strokeWidth="1.5" />

          {/* Main Residential Tower */}
          <rect
            x="156"
            y="36"
            width="136"
            height="122"
            rx="2"
            fill="var(--surface)"
            stroke="var(--text)"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          {/* Architectural roof overhang */}
          <line x1="146" y1="36" x2="302" y2="36" stroke="var(--text)" strokeWidth="1.75" />
          {/* Tower floor divisions */}
          <line x1="172" y1="66" x2="276" y2="66" stroke="var(--line-strong)" strokeWidth="1" />
          <line x1="172" y1="96" x2="276" y2="96" stroke="var(--line-strong)" strokeWidth="1" />
          <line x1="172" y1="126" x2="276" y2="126" stroke="var(--line-strong)" strokeWidth="1" />
          {/* Arched courtyard doorway in heritage carmine */}
          <path
            d="M208 158V134C208 125 215 119 224 119C233 119 240 125 240 134V158"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />

          {/* East Terrace Wing */}
          <rect
            x="292"
            y="84"
            width="108"
            height="74"
            rx="2"
            fill="var(--surface)"
            stroke="var(--text)"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />
          <line x1="292" y1="84" x2="408" y2="84" stroke="var(--text)" strokeWidth="1.5" />
          <line x1="310" y1="114" x2="384" y2="114" stroke="var(--line-strong)" strokeWidth="1" />

          {/* Camera 1 Sight Cone: Gatehouse Entry */}
          <polygon
            points="112,110 156,158 76,158"
            fill="var(--accent)"
            fillOpacity="0.08"
          />
          <circle cx="112" cy="110" r="7" fill="var(--accent)" className="arch-beacon" />
          <circle cx="112" cy="110" r="3.5" fill="var(--accent)" />

          {/* Camera 2 Sight Cone: Tower Rooftop Perimeter */}
          <polygon
            points="286,42 350,84 260,84"
            fill="var(--accent)"
            fillOpacity="0.08"
          />
          <circle cx="286" cy="42" r="7" fill="var(--accent)" className="arch-beacon" />
          <circle cx="286" cy="42" r="3.5" fill="var(--accent)" />

          {/* Camera 3 Sight Cone: East Courtyard */}
          <polygon
            points="396,88 434,158 340,158"
            fill="var(--accent)"
            fillOpacity="0.08"
          />
          <circle cx="396" cy="88" r="7" fill="var(--accent)" className="arch-beacon" />
          <circle cx="396" cy="88" r="3.5" fill="var(--accent)" />

          {/* Subtle Blueprint Labels */}
          <text x="48" y="176" fill="var(--text-3)" fontSize="10" fontFamily="var(--font-mono)">
            CAM 01 · GATE
          </text>
          <text x="190" y="176" fill="var(--text-3)" fontSize="10" fontFamily="var(--font-mono)">
            CAM 02 · TOWER
          </text>
          <text x="328" y="176" fill="var(--text-3)" fontSize="10" fontFamily="var(--font-mono)">
            CAM 03 · WING
          </text>
        </svg>
      </div>

      {/* Bottom hairline telemetry strip */}
      <div className="grid grid-cols-3 divide-x divide-line border-t border-line text-center">
        <div className="px-2 py-2.5">
          <div className="font-mono text-xs font-medium text-ink tabular-nums">24/7</div>
          <div className="text-xs text-ink-3 truncate">Edge archive</div>
        </div>
        <div className="px-2 py-2.5">
          <div className="font-mono text-xs font-medium text-accent tabular-nums">On-demand</div>
          <div className="text-xs text-ink-3 truncate">Live relay</div>
        </div>
        <div className="px-2 py-2.5">
          <div className="font-mono text-xs font-medium text-status-ok tabular-nums">Verified</div>
          <div className="text-xs text-ink-3 truncate">Audit log</div>
        </div>
      </div>
    </div>
  );
}
