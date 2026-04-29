import { Home } from "lucide-react";
import type { GridSnapshot, House } from "@/hooks/useGridData";

// Distribute houses evenly on a circle around the central sun.
function getPositions(count: number) {
  if (count === 0) return [];
  const radius = 36; // % from center
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return {
      x: 50 + radius * Math.cos(angle),
      y: 50 + radius * Math.sin(angle),
    };
  });
}

interface MapProps {
  data: GridSnapshot;
  selectedHouseId?: number;
  onSelectHouse?: (id: number) => void;
}

export const VillageMap = ({ data, selectedHouseId, onSelectHouse }: MapProps) => {
  const houses = data.houses;
  const POSITIONS = getPositions(houses.length);
  const positionById = new Map(houses.map((h, i) => [h.id, POSITIONS[i]]));

  // surplus -> deficit transfer arcs
  const surplus = houses.filter((h) => h.balance > 0);
  const deficit = houses.filter((h) => h.balance < 0);
  const flows = surplus.flatMap((s) =>
    deficit.map((d) => ({ from: s.id, to: d.id, amount: Math.min(s.balance, -d.balance) }))
  );

  return (
    <div className="relative">
      <div className="mb-4 flex items-center justify-end">
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-surplus shadow-surplus" /> Surplus
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-deficit shadow-deficit" /> Deficit
          </span>
        </div>
      </div>

      <div className="relative aspect-[16/9] w-full min-h-[600px] pb-24 overflow-hidden rounded-2xl bg-gradient-warm grid-bg">
        {/* sun */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-24 w-24">
            <div className="absolute inset-0 animate-spin-slow rounded-full bg-gradient-sunrise opacity-90 shadow-glow" />
            <div className="absolute inset-2 rounded-full bg-gradient-sunrise opacity-100" />
            <div className="absolute inset-0 animate-pulse-glow rounded-full" />
          </div>
        </div>

        {/* connection lines */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {flows.map((f, i) => {
            const a = positionById.get(f.from);
            const b = positionById.get(f.to);
            if (!a || !b) return null;
            const pathId = `flow-path-${f.from}-${f.to}`;
            const d = `M${a.x},${a.y} L${b.x},${b.y}`;
            return (
              <g key={i}>
                <defs>
                  <path id={pathId} d={d} />
                </defs>
                {/* dark base track */}
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="hsl(20 80% 25%)"
                  strokeWidth="0.6"
                  opacity="0.55"
                  vectorEffect="non-scaling-stroke"
                />
                {/* deep amber pulsing flow */}
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="hsl(15 95% 40%)"
                  strokeWidth="0.9"
                  className="flow-line animate-line-pulse"
                  vectorEffect="non-scaling-stroke"
                  style={{ filter: "drop-shadow(0 0 5px hsl(25 100% 45%))" }}
                />
                {/* traveling energy particles */}
                {[0, 0.33, 0.66].map((begin, idx) => (
                  <circle key={idx} r="0.9" fill="hsl(45 100% 55%)" style={{ filter: "drop-shadow(0 0 4px hsl(35 100% 50%))" }}>
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin={`${begin * 1.8}s`}>
                      <mpath href={`#${pathId}`} />
                    </animateMotion>
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>

        {/* houses */}
        {houses.map((h, i) => {
          const pos = POSITIONS[i];
          const isSurplus = h.balance >= 0;
          const isSelected = h.id === selectedHouseId;
          return (
            <button
              key={h.id}
              onClick={() => onSelectHouse?.(h.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 animate-float focus:outline-none"
              style={{ left: `${pos.x}%`, top: `${pos.y}%`, animationDelay: `${i * 0.3}s` }}
            >
              <HouseNode house={h} surplus={isSurplus} selected={isSelected} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

const HouseNode = ({ house, surplus, selected }: { house: House; surplus: boolean; selected: boolean }) => (
  <div className="group relative flex flex-col items-center cursor-pointer">
    <div
      className={`absolute inset-0 rounded-full blur-2xl transition-opacity ${
        surplus ? "bg-surplus/50" : "bg-deficit/50"
      } animate-pulse-glow`}
    />
    <div
      className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 bg-gradient-card shadow-card backdrop-blur transition-transform group-hover:scale-110 ${
        surplus ? "border-surplus shadow-surplus" : "border-deficit shadow-deficit"
      } ${selected ? "ring-4 ring-solar/60 ring-offset-2 ring-offset-transparent scale-110" : ""}`}
    >
      <Home className={`h-7 w-7 ${surplus ? "text-surplus" : "text-deficit"}`} strokeWidth={2} />
    </div>
    <div className="mt-2 rounded-full glass px-3 py-1 text-center shadow-soft">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{house.name}</p>
      <p className={`font-mono text-xs font-bold ${surplus ? "text-surplus" : "text-deficit"}`}>
        {surplus ? "+" : ""}
        {(house.balance / 1000).toFixed(2)}kW · {house.panelCount}p
      </p>
    </div>
  </div>
);
