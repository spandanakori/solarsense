import { useEffect, useState } from "react";

export type Panel = {
  id: string;
  house: number;
  output: number; // watts
  efficiency: number; // 0-100
  temperature: number; // C
  shadowCoverage: number; // 0-100
  obstruction: "None" | "Cloud" | "Tree" | "Building" | "Dust" | "Bird";
  status: "optimal" | "reduced" | "critical";
  tilt: number; // current panel tilt (degrees)
  predictedTilt: number; // AI-predicted optimal tilt
};

export type House = {
  id: number;
  name: string;
  panelCount: number;
  production: number;
  consumption: number;
  balance: number; // production - consumption (+ surplus / - deficit)
};

export type Forecast = {
  minute: number; // minutes from now
  expectedOutput: number;
  shadowEvent?: string;
};

export type Transfer = {
  id: string;
  from: number;
  to: number;
  amount: number;
  timestamp: number;
};

export type GridSnapshot = {
  villageName: string;
  totalOutput: number;
  avgEfficiency: number;
  activePanels: number;
  totalPanels: number;
  panels: Panel[];
  houses: House[];
  forecast: Forecast[];
  transfers: Transfer[];
  updatedAt: number;
};

const OBSTRUCTIONS: Panel["obstruction"][] = ["None", "None", "None", "Cloud", "Tree", "Building", "Dust", "Bird"];

// Dynamic village configuration — each house can have a different number of panels.
// Swap this for API-provided config to make houses/panels fully variable.
const VILLAGE_CONFIG = {
  villageName: "Suryagram Village",
  houses: [
    { id: 1, name: "Sunhaven", panelCount: 6 },
    { id: 2, name: "Goldcrest", panelCount: 4 },
    { id: 3, name: "Amber Roost", panelCount: 5 },
    { id: 4, name: "Solara", panelCount: 3 },
    { id: 5, name: "Marigold", panelCount: 7 },
    { id: 6, name: "Helios Hut", panelCount: 5 },
    { id: 7, name: "Dawn Cottage", panelCount: 4 },
    { id: 8, name: "Saffron Nest", panelCount: 6 },
    { id: 9, name: "Copperleaf", panelCount: 3 },
    { id: 10, name: "Emberglow", panelCount: 5 },
  ],
};

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function buildMockSnapshot(prev?: GridSnapshot): GridSnapshot {
  const panels: Panel[] = [];
  let panelIdx = 0;

  for (const houseCfg of VILLAGE_CONFIG.houses) {
    for (let i = 0; i < houseCfg.panelCount; i++) {
      const prevPanel = prev?.panels[panelIdx];
      const shadow = Math.max(0, Math.min(100, (prevPanel?.shadowCoverage ?? rand(0, 60)) + rand(-8, 8)));
      const obstruction = shadow < 10 ? "None" : OBSTRUCTIONS[Math.floor(rand(0, OBSTRUCTIONS.length))];
      const efficiency = Math.max(20, Math.min(99, 95 - shadow * 0.6 + rand(-3, 3)));
      const output = Math.round((efficiency / 100) * 420 + rand(-15, 15));
      const temperature = Math.round(28 + rand(0, 22));
      const status: Panel["status"] = efficiency > 75 ? "optimal" : efficiency > 50 ? "reduced" : "critical";
      const tilt = Math.round(20 + rand(0, 25));
      const predictedTilt = Math.round(tilt + (shadow > 30 ? rand(5, 18) : rand(-4, 4)));
      panels.push({
        id: `H${houseCfg.id}-P${String(i + 1).padStart(2, "0")}`,
        house: houseCfg.id,
        output,
        efficiency: Math.round(efficiency),
        temperature,
        shadowCoverage: Math.round(shadow),
        obstruction,
        status,
        tilt,
        predictedTilt,
      });
      panelIdx++;
    }
  }

  const houses: House[] = VILLAGE_CONFIG.houses.map((cfg) => {
    const housePanels = panels.filter((p) => p.house === cfg.id);
    const production = housePanels.reduce((s, p) => s + p.output, 0);
    const consumption = Math.round(rand(700, 1400));
    return {
      id: cfg.id,
      name: cfg.name,
      panelCount: cfg.panelCount,
      production,
      consumption,
      balance: production - consumption,
    };
  });

  const totalOutput = panels.reduce((s, p) => s + p.output, 0);
  const avgEfficiency = Math.round(panels.reduce((s, p) => s + p.efficiency, 0) / panels.length);
  const activePanels = panels.filter((p) => p.status !== "critical").length;

  const forecast: Forecast[] = Array.from({ length: 10 }).map((_, i) => {
    const minute = (i + 1) * 2;
    const drop = Math.sin(i / 2) * 15 + rand(-10, 10);
    const expectedOutput = Math.max(800, Math.round(totalOutput + drop * 30));
    const shadowEvent = drop < -8 ? "Cloud passing" : drop < -4 ? "Partial shade" : undefined;
    return { minute, expectedOutput, shadowEvent };
  });

  const surplus = houses.filter((h) => h.balance > 0).sort((a, b) => b.balance - a.balance);
  const deficit = houses.filter((h) => h.balance < 0).sort((a, b) => a.balance - b.balance);
  const newTransfers: Transfer[] = [];
  for (let i = 0; i < Math.min(surplus.length, deficit.length); i++) {
    const amt = Math.min(surplus[i].balance, -deficit[i].balance);
    if (amt > 30) {
      newTransfers.push({
        id: `T-${Date.now()}-${i}`,
        from: surplus[i].id,
        to: deficit[i].id,
        amount: Math.round(amt),
        timestamp: Date.now(),
      });
    }
  }
  const transfers = [...newTransfers, ...(prev?.transfers ?? [])].slice(0, 20);

  return {
    villageName: VILLAGE_CONFIG.villageName,
    totalOutput,
    avgEfficiency,
    activePanels,
    totalPanels: panels.length,
    panels,
    houses,
    forecast,
    transfers,
    updatedAt: Date.now(),
  };
}

export function useGridData(apiUrl = "http://localhost:8000", intervalMs = 5000) {
  const [data, setData] = useState<GridSnapshot>(() => buildMockSnapshot());
  const [source, setSource] = useState<"live" | "simulated">("simulated");

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval>;

    const tick = async () => {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1500);
        const res = await fetch(apiUrl, { signal: ctrl.signal });
        clearTimeout(t);
        if (!res.ok) throw new Error("bad response");
        const raw = await res.json();

const json: Partial<GridSnapshot> = {
  villageName: "SolarIQ Village",

  houses: raw.zones.map((z:any,i:number)=>({
    id:i+1,
    name:z.zone,
    panelCount:1,
    production:z.energy_output*20,
    consumption:1000,
    balance:(z.energy_output*20)-1000
  })),

  panels: raw.zones.map((z:any,i:number)=>({
    id:`P${i+1}`,
    house:i+1,
    output:z.energy_output*20,
    efficiency:z.predicted_efficiency,
    temperature:z.temperature,
    shadowCoverage:z.shadow_event?60:10,
    obstruction:z.shadow_event?"Tree":"None",
    status:z.shadow_event?"critical":"optimal",
    tilt:30,
    predictedTilt:35
  })),

  forecast:Array.from({length:10}).map((_,i)=>({
    minute:(i+1)*2,
    expectedOutput:5000-(i*100),
    shadowEvent:
      raw.shadow_forecast.shadow_incoming && i>5
      ? "Incoming Shadow"
      : undefined
  })),

  transfers:[]
};
        if (cancelled) return;
        setSource("live");
        setData((prev) => ({ ...buildMockSnapshot(prev), ...json, updatedAt: Date.now() }));
      } catch {
        if (cancelled) return;
        setSource("simulated");
        setData((prev) => buildMockSnapshot(prev));
      }
    };

    tick();
    timer = setInterval(tick, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [apiUrl, intervalMs]);

  return { data, source };
}
