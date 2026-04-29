import { Sun } from "lucide-react";

export const SolarLogo = ({ className = "" }: { className?: string }) => (
  <div className={`relative inline-flex items-center justify-center ${className}`}>
    <div className="absolute inset-0 rounded-full bg-gradient-sunrise blur-xl opacity-60 animate-pulse-glow" />
    <div className="relative h-12 w-12 rounded-full bg-gradient-sunrise flex items-center justify-center shadow-glow">
      <Sun className="h-6 w-6 text-primary-foreground animate-sun-rays" strokeWidth={2.5} />
    </div>
  </div>
);

export const SolarPanelIcon = ({ className = "", size = 24 }: { className?: string; size?: number }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} className={className} fill="none">
    <defs>
      <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="hsl(var(--solar-glow))" />
        <stop offset="100%" stopColor="hsl(var(--accent))" />
      </linearGradient>
    </defs>
    <rect x="8" y="14" width="48" height="32" rx="3" fill="url(#panelGrad)" stroke="hsl(var(--accent))" strokeWidth="1.5" />
    <line x1="24" y1="14" x2="24" y2="46" stroke="hsl(var(--background))" strokeWidth="1" opacity="0.7" />
    <line x1="40" y1="14" x2="40" y2="46" stroke="hsl(var(--background))" strokeWidth="1" opacity="0.7" />
    <line x1="8" y1="30" x2="56" y2="30" stroke="hsl(var(--background))" strokeWidth="1" opacity="0.7" />
    <rect x="30" y="46" width="4" height="10" fill="hsl(var(--muted-foreground))" />
    <rect x="22" y="55" width="20" height="3" rx="1" fill="hsl(var(--muted-foreground))" />
  </svg>
);
