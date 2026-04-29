import { useState } from "react";
import { Home, CloudSun, LayoutGrid, Zap } from "lucide-react";
import { Hero } from "@/components/Hero";
import { PanelGrid } from "@/components/PanelGrid";
import { RedistributionFeed } from "@/components/RedistributionFeed";
import { ShadowForecast } from "@/components/ShadowForecast";
import { VillageMap } from "@/components/VillageMap";
import { SectionTab } from "@/components/SectionTab";
import { useGridData } from "@/hooks/useGridData";

const Index = () => {
  // reverted to original frontend simulation/live fallback
  const { data, source } = useGridData("http://localhost:5000/api/panel-data",5000)

  const [selectedHouseId, setSelectedHouseId] = useState<number>(1);

  const validSelected = data.houses.some((h) => h.id === selectedHouseId)
    ? selectedHouseId
    : data.houses[0]?.id ?? 1;

  const surplusHouses = data.houses.filter((h) => h.balance >= 0).length;
  const deficitHouses = data.houses.length - surplusHouses;
  const shadowEvents = data.forecast.filter((f) => f.shadowEvent).length;
  const selectedHouse = data.houses.find((h) => h.id === validSelected);

  return (
    <main className="min-h-screen px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-[1500px] space-y-6">

        <Hero data={data} source={source} />

        <SectionTab
          title="Microgrid Village"
          subtitle="Real-time energy distribution between homes"
          icon={Home}
          accent="surplus"
          defaultOpen
          badge={`${surplusHouses}↑ ${deficitHouses}↓`}
        >
          <VillageMap
            data={data}
            selectedHouseId={validSelected}
            onSelectHouse={setSelectedHouseId}
          />
        </SectionTab>

        <SectionTab
          title="Shadow Forecast"
          subtitle="AI-predicted output for the next 20 minutes"
          icon={CloudSun}
          accent="sun"
          badge={`${shadowEvents} events`}
        >
          <ShadowForecast forecast={data.forecast} />
        </SectionTab>

        <SectionTab
          title="Panel Telemetry"
          subtitle={`Per-panel diagnostics · ${selectedHouse?.name ?? "—"}`}
          icon={LayoutGrid}
          accent="solar"
          badge={`${selectedHouse?.panelCount ?? 0} panels`}
        >
          <PanelGrid
            panels={data.panels}
            houses={data.houses}
            selectedHouseId={validSelected}
            onSelectHouse={setSelectedHouseId}
          />
        </SectionTab>

        <SectionTab
          title="Redistribution Feed"
          subtitle="Live energy transfers between homes"
          icon={Zap}
          accent="deficit"
          badge={`${data.transfers.length} live`}
        >
          <RedistributionFeed data={data} />
        </SectionTab>

        <footer className="pt-4 text-center text-xs text-muted-foreground">
          <p className="font-mono">
            {data.villageName} · auto-refresh every 5s ·{" "}
            {source === "live"
  ? "telemetry from localhost:5000"
  : "simulated data — start API at localhost:5000 to go live"}
          </p>
        </footer>

      </div>
    </main>
  );
};

export default Index;