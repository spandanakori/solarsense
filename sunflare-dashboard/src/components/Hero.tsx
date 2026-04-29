import { Activity, Sun, Zap, Gauge, Radio } from "lucide-react";
import { SolarLogo } from "./SolarLogo";
import type { GridSnapshot } from "@/hooks/useGridData";

interface Props {
  data: GridSnapshot;
  source: "live" | "simulated";
}

const Stat = ({
  icon: Icon,
  label,
  value,
  unit,
  accent,
  delay,
}: {
  icon: typeof Sun;
  label: string;
  value: string | number;
  unit: string;
  accent: "solar" | "sun" | "surplus";
  delay: number;
}) => (
  <div
    className="glass relative overflow-hidden rounded-3xl p-6 shadow-card animate-fade-up"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-sunrise opacity-20 blur-2xl" />
    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-4xl font-bold text-gradient-solar">{value}</span>
          <span className="text-sm font-medium text-muted-foreground">{unit}</span>
        </div>
      </div>
      <div className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-sunrise shadow-glow`}>
        <Icon className="h-6 w-6 text-primary-foreground" />
      </div>
    </div>
    <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-gradient-sunrise"
        style={{
          width: `${Math.min(100, typeof value === "number" ? value / 10 : 80)}%`,
          backgroundSize: "200% 100%",
          animation: "shimmer 3s linear infinite",
        }}
      />
    </div>
  </div>
);

export const Hero = ({ data, source }: Props) => {
  const updated = new Date(data.updatedAt).toLocaleTimeString();
  return (
    <header className="relative">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <SolarLogo />
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
              Microgrid Intelligence
            </p>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              <span className="text-gradient-solar">SolarSense</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-full glass px-4 py-2 shadow-soft">
          <span className="relative flex h-2.5 w-2.5">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                source === "live" ? "bg-surplus" : "bg-solar"
              }`}
            />
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                source === "live" ? "bg-surplus" : "bg-solar"
              }`}
            />
          </span>
          <span className="text-sm font-medium">
            {source === "live" ? "Live telemetry" : "Simulated stream"}
          </span>
          <span className="font-mono text-xs text-muted-foreground">· {updated}</span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat icon={Zap} label="Total system output" value={data.totalOutput.toLocaleString()} unit="W" accent="solar" delay={0} />
        <Stat icon={Gauge} label="Average efficiency" value={data.avgEfficiency} unit="%" accent="sun" delay={120} />
        <Stat
          icon={Activity}
          label="Active panels"
          value={`${data.activePanels}/${data.totalPanels}`}
          unit="online"
          accent="surplus"
          delay={240}
        />
      </div>
    </header>
  );
};
