import { Cloud, Trees, Building2, Wind, Bird, CircleCheck, Thermometer, Compass, Sparkles } from "lucide-react";
import { SolarPanelIcon } from "./SolarLogo";
import type { Panel, House } from "@/hooks/useGridData";

const ICONS = {
  None: CircleCheck,
  Cloud: Cloud,
  Tree: Trees,
  Building: Building2,
  Dust: Wind,
  Bird: Bird,
};

interface Props {
  panels: Panel[];
  houses: House[];
  selectedHouseId: number;
  onSelectHouse: (id: number) => void;
}

export const PanelGrid = ({ panels, houses, selectedHouseId, onSelectHouse }: Props) => {
  const selectedHouse = houses.find((h) => h.id === selectedHouseId);
  const housePanels = panels.filter((p) => p.house === selectedHouseId);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold">{selectedHouse?.name}</p>
          <p className="text-xs text-muted-foreground">
            {housePanels.length} panels installed · efficiency, temperature, AI tilt prediction
          </p>
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          {housePanels.filter((p) => p.status === "optimal").length} OPTIMAL ·{" "}
          {housePanels.filter((p) => p.status === "reduced").length} REDUCED ·{" "}
          {housePanels.filter((p) => p.status === "critical").length} CRITICAL
        </div>
      </div>

      {/* House selector */}
      <div className="mb-5 flex flex-wrap gap-2">
        {houses.map((h) => {
          const active = h.id === selectedHouseId;
          const surplus = h.balance >= 0;
          return (
            <button
              key={h.id}
              onClick={() => onSelectHouse(h.id)}
              className={`group flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow-glow ${
                active
                  ? "border-transparent bg-gradient-sunrise text-primary-foreground shadow-glow"
                  : "border-border bg-secondary/60 text-foreground hover:border-solar/50"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${surplus ? "bg-surplus" : "bg-deficit"} ${active ? "" : "shadow-surplus"}`} />
              <span>{h.name}</span>
              <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${active ? "bg-primary-foreground/20" : "bg-background/60"}`}>
                {h.panelCount}
              </span>
            </button>
          );
        })}
      </div>

      {housePanels.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No panels installed for this house.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {housePanels.map((p, i) => (
            <PanelCard key={p.id} panel={p} delay={i * 50} />
          ))}
        </div>
      )}
    </div>
  );
};

const PanelCard = ({ panel, delay }: { panel: Panel; delay: number }) => {
  const ObsIcon = ICONS[panel.obstruction];
  const ringColor =
    panel.status === "optimal" ? "hsl(var(--surplus))" : panel.status === "reduced" ? "hsl(var(--solar))" : "hsl(var(--deficit))";
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (panel.efficiency / 100) * circumference;
  const tiltDelta = panel.predictedTilt - panel.tilt;

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-card p-4 shadow-card transition-all hover:-translate-y-1 hover:shadow-glow animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-sunrise opacity-80" />

      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{panel.id}</p>
          <p className="text-xs font-semibold capitalize">{panel.status}</p>
        </div>
        <SolarPanelIcon size={28} className="opacity-90 transition-transform group-hover:rotate-6" />
      </div>

      <div className="my-3 flex justify-center">
        <div className="relative h-20 w-20">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="28" stroke="hsl(var(--muted))" strokeWidth="5" fill="none" />
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke={ringColor}
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{
                transition: "stroke-dashoffset 1s var(--transition-smooth)",
                filter: `drop-shadow(0 0 6px ${ringColor})`,
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-lg font-bold" style={{ color: ringColor }}>
              {panel.efficiency}
            </span>
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">eff %</span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Output</span>
          <span className="font-mono font-bold text-foreground">{panel.output}W</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1 text-muted-foreground">
            <Thermometer className="h-3 w-3" /> Temp
          </span>
          <span className="font-mono font-bold">{panel.temperature}°C</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Shadow</span>
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-10 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-gradient-sunrise"
                style={{ width: `${panel.shadowCoverage}%` }}
              />
            </div>
            <span className="font-mono font-bold">{panel.shadowCoverage}%</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Obstruction</span>
          <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-medium">
            <ObsIcon className="h-3 w-3" /> {panel.obstruction}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between rounded-lg border border-solar/30 bg-solar/5 px-2 py-1.5">
          <span className="flex items-center gap-1 text-muted-foreground">
            <Compass className="h-3 w-3" /> Tilt
          </span>
          <span className="flex items-center gap-1 font-mono font-bold">
            {panel.tilt}° → <span className="text-solar">{panel.predictedTilt}°</span>
            {Math.abs(tiltDelta) > 2 && (
              <Sparkles className="h-3 w-3 animate-pulse text-solar" />
            )}
          </span>
        </div>
      </div>
    </div>
  );
};
