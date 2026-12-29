import {
  Tv,
  Zap,
  Cpu,
  Code2,
  Monitor,
  Layers,
  Sparkles,
  Maximize2,
  ScanLine,
  Wrench,
  CircuitBoard,
  ShieldCheck,
  Sliders,
  Settings,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Tv,
  Zap,
  Cpu,
  Code2,
  Monitor,
  Layers,
  Sparkles,
  Maximize2,
  ScanLine,
  Wrench,
  CircuitBoard,
  ShieldCheck,
  Sliders,
  Settings,
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export function ServiceIcon({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] || Tv;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
