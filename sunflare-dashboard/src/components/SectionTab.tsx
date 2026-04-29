import { ReactNode, useState } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";

interface Props {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: ReactNode;
  defaultOpen?: boolean;
  accent?: "solar" | "surplus" | "deficit" | "sun";
  children: ReactNode;
}

const ACCENT: Record<NonNullable<Props["accent"]>, string> = {
  solar: "from-solar/30 via-sun/20 to-transparent",
  surplus: "from-surplus/25 via-surplus/10 to-transparent",
  deficit: "from-deficit/25 via-deficit/10 to-transparent",
  sun: "from-sun/30 via-solar/15 to-transparent",
};

export const SectionTab = ({
  title,
  subtitle,
  icon: Icon,
  badge,
  defaultOpen = false,
  accent = "solar",
  children,
}: Props) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className={`glass group/section relative overflow-hidden rounded-3xl shadow-card transition-all duration-500 ${
        open ? "shadow-glow" : "hover:-translate-y-0.5 hover:shadow-glow"
      }`}
    >
      {/* decorative gradient sweep */}
      <div
        className={`pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-gradient-to-br ${ACCENT[accent]} blur-3xl transition-opacity duration-500 ${
          open ? "opacity-100" : "opacity-60"
        }`}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-sunrise opacity-80" />

      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-solar/5"
      >
        <div className="flex items-center gap-4">
          <div
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-sunrise shadow-glow transition-transform duration-500 ${
              open ? "rotate-[360deg] scale-110" : "group-hover/section:scale-105"
            }`}
          >
            <Icon className="h-6 w-6 text-primary-foreground" />
            <span className="absolute inset-0 animate-pulse-glow rounded-2xl text-solar" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
              {title}
              {badge && (
                <span className="rounded-full bg-solar/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                  {badge}
                </span>
              )}
            </h2>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:inline">
            {open ? "Collapse" : "Expand"}
          </span>
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/60 transition-all duration-500 ${
              open ? "rotate-180 border-solar/60 bg-solar/10 text-solar shadow-glow" : ""
            }`}
          >
            <ChevronDown className="h-4 w-4" />
          </span>
        </div>
      </button>

      <div
        className={`grid transition-all duration-500 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border/60 px-6 pb-6 pt-5 animate-fade-up">{children}</div>
        </div>
      </div>
    </section>
  );
};
