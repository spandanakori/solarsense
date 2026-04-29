import { CloudSun, TrendingDown, AlertTriangle } from "lucide-react";
import type { Forecast } from "@/hooks/useGridData";

export const ShadowForecast = ({ forecast }: { forecast: Forecast[] }) => {
  const max = Math.max(...forecast.map((f) => f.expectedOutput));
  const min = Math.min(...forecast.map((f) => f.expectedOutput));
  const range = max - min || 1;

  // build smooth path
  const w = 100;
  const h = 100;
  const points = forecast.map((f, i) => {
    const x = (i / (forecast.length - 1)) * w;
    const y = h - ((f.expectedOutput - min) / range) * (h - 20) - 10;
    return [x, y] as const;
  });
  const path = points.map(([x, y], i) => (i === 0 ? `M${x},${y}` : `L${x},${y}`)).join(" ");
  const area = `${path} L${w},${h} L0,${h} Z`;

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <div className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium">
          <TrendingDown className="h-3.5 w-3.5 text-deficit" /> {forecast.filter((f) => f.shadowEvent).length} predicted events
        </div>
      </div>

      <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-gradient-warm grid-bg p-2">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--solar))" stopOpacity="0.5" />
              <stop offset="100%" stopColor="hsl(var(--solar))" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#areaGrad)" />
          <path
            d={path}
            fill="none"
            stroke="hsl(var(--accent))"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            style={{ filter: "drop-shadow(0 0 4px hsl(var(--solar-glow)))" }}
          />
          {points.map(([x, y], i) => {
            const event = forecast[i].shadowEvent;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={event ? "1.4" : "0.8"}
                fill={event ? "hsl(var(--deficit))" : "hsl(var(--accent))"}
                vectorEffect="non-scaling-stroke"
                style={{ filter: event ? "drop-shadow(0 0 4px hsl(var(--deficit-glow)))" : undefined }}
              />
            );
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {forecast.slice(0, 5).map((f, i) => (
          <div
            key={i}
            className={`rounded-xl border p-2 text-center transition-all ${
              f.shadowEvent ? "border-deficit/40 bg-deficit/5" : "border-border bg-secondary/40"
            }`}
          >
            <p className="font-mono text-[10px] uppercase text-muted-foreground">+{f.minute}m</p>
            <p className="font-mono text-sm font-bold">{(f.expectedOutput / 1000).toFixed(1)}kW</p>
            {f.shadowEvent && (
              <p className="mt-1 flex items-center justify-center gap-0.5 text-[9px] font-medium text-deficit">
                <AlertTriangle className="h-2.5 w-2.5" /> {f.shadowEvent}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
