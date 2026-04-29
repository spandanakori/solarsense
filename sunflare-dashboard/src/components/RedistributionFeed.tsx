import { ArrowRight, Zap } from "lucide-react";
import type { GridSnapshot, Transfer } from "@/hooks/useGridData";

export const RedistributionFeed = ({ data }: { data: GridSnapshot }) => {
  const houseName = (id: number) => data.houses.find((h) => h.id === id)?.name ?? `House ${id}`;
  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {data.transfers.length} events queued
        </span>
      </div>

      <div className="max-h-[26rem] space-y-2 overflow-y-auto pr-2">
        {data.transfers.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Grid balanced — no transfers needed
          </div>
        )}
        {data.transfers.map((t, i) => (
          <TransferRow key={t.id} t={t} from={houseName(t.from)} to={houseName(t.to)} delay={i * 30} />
        ))}
      </div>
    </div>
  );
};

const TransferRow = ({
  t,
  from,
  to,
  delay,
}: {
  t: Transfer;
  from: string;
  to: string;
  delay: number;
}) => {
  const time = new Date(t.timestamp).toLocaleTimeString();
  return (
    <div
      className="group flex items-center justify-between rounded-2xl border border-border/60 bg-gradient-card p-3 shadow-card transition-all hover:border-solar/50 hover:shadow-glow animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surplus/10 text-surplus shadow-surplus">
          <Zap className="h-4 w-4" />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-surplus">{from}</span>
          <ArrowRight className="h-3.5 w-3.5 text-solar animate-pulse" />
          <span className="font-semibold text-deficit">{to}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-gradient-sunrise px-3 py-1 font-mono text-xs font-bold text-primary-foreground shadow-glow">
          {t.amount}W
        </span>
        <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">{time}</span>
      </div>
    </div>
  );
};
