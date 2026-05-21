import { useState } from "react";
import type { Tour } from "@/lib/data";
import { useCityCoords, projectEurope } from "@/hooks/useGeocode";

type Props = {
  tours: Tour[];
  className?: string;
  showRoute?: boolean;
  emptyLabel?: string;
};

type Positioned = { tour: Tour; x: number; y: number };

export function EuropeMap({ tours, className, showRoute = true, emptyLabel }: Props) {
  const [hover, setHover] = useState<Positioned | null>(null);

  const coords = useCityCoords(tours.map((t) => ({ city: t.city, country: t.country })));
  const positioned: Positioned[] = tours
    .map((t) => {
      const p = coords[`${t.city}|${t.country}`];
      if (!p) return null;
      const { x, y } = projectEurope(p);
      return { tour: t, x, y };
    })
    .filter((v): v is Positioned => !!v);

  const completed = positioned.filter((p) => p.tour.status === "Completed");

  return (
    <div
      className={`relative aspect-[16/10] rounded-xl overflow-hidden border border-border/40 bg-navy/40 ${
        className ?? ""
      }`}
    >
      <svg viewBox="0 0 100 60" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="em-land" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="oklch(0.27 0.04 255)" />
            <stop offset="100%" stopColor="oklch(0.17 0.03 255)" />
          </radialGradient>
          <radialGradient id="em-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="oklch(0.72 0.18 50 / 0.7)" />
            <stop offset="100%" stopColor="oklch(0.72 0.18 50 / 0)" />
          </radialGradient>
        </defs>

        <path
          d="M8 30 Q 6 20 14 14 Q 22 6 32 10 Q 40 2 50 8 Q 62 4 72 12 Q 82 14 86 22 Q 92 28 88 36 Q 86 46 78 50 Q 70 56 60 54 Q 52 60 42 56 Q 32 58 24 52 Q 14 50 10 42 Q 6 36 8 30 Z"
          fill="url(#em-land)"
          stroke="oklch(0.72 0.18 50 / 0.25)"
          strokeWidth="0.3"
        />

        {showRoute &&
          completed.length > 1 &&
          completed.map((p, i) => {
            const next = completed[i + 1];
            if (!next) return null;
            return (
              <line
                key={`r-${p.tour.id}`}
                x1={p.x}
                y1={p.y}
                x2={next.x}
                y2={next.y}
                stroke="oklch(0.72 0.18 50 / 0.45)"
                strokeWidth="0.25"
                strokeDasharray="0.8 0.6"
                style={{
                  animation: `em-dash 6s linear infinite`,
                }}
              />
            );
          })}

        {positioned.map((p) => {
          const isCompleted = p.tour.status === "Completed";
          return (
            <g
              key={p.tour.id}
              onMouseEnter={() => setHover(p)}
              onMouseLeave={() => setHover((h) => (h?.tour.id === p.tour.id ? null : h))}
              className="cursor-pointer"
            >
              {isCompleted && (
                <circle cx={p.x} cy={p.y} r="4" fill="url(#em-glow)" opacity="0.7" />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isCompleted ? 1.2 : 0.9}
                fill={isCompleted ? "oklch(0.72 0.18 50)" : "oklch(0.92 0.03 85 / 0.85)"}
                stroke={isCompleted ? "oklch(0.95 0.05 70)" : "oklch(0.92 0.03 85 / 0.4)"}
                strokeWidth="0.2"
              />
              {isCompleted && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="2.4"
                  fill="none"
                  stroke="oklch(0.72 0.18 50 / 0.5)"
                  strokeWidth="0.18"
                  style={{
                    transformOrigin: `${p.x}px ${p.y}px`,
                    animation: `em-pulse 3.4s ease-in-out infinite`,
                  }}
                />
              )}
              <text
                x={p.x + 1.6}
                y={p.y + 0.6}
                fontSize="1.5"
                fill="oklch(0.92 0.03 85 / 0.85)"
                fontFamily="Inter"
              >
                {p.tour.city}
              </text>
            </g>
          );
        })}
      </svg>

      {hover && (
        <div
          className="absolute pointer-events-none glass-strong rounded-lg px-3 py-2 text-[11px] text-cream shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
          style={{
            left: `${hover.x}%`,
            top: `${hover.y}%`,
            transform: "translate(-50%, -120%)",
          }}
        >
          <div className="font-display text-sm leading-none">{hover.tour.city}</div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
            {hover.tour.country}
          </div>
          <div className="text-[10px] text-cream/70 mt-1">
            {new Date(hover.tour.date).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
            {hover.tour.distanceKm != null && ` · ${hover.tour.distanceKm} km`}
          </div>
        </div>
      )}

      {positioned.length === 0 && emptyLabel && (
        <div className="absolute inset-0 grid place-items-center text-xs text-muted-foreground">
          {emptyLabel}
        </div>
      )}

      <style>{`
        @keyframes em-pulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes em-dash {
          to { stroke-dashoffset: -20; }
        }
      `}</style>
    </div>
  );
}
