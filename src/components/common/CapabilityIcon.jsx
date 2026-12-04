import { Bot, Database, Scan, Sparkles } from "lucide-react";

const ICON_MAP = {
  Bot,
  Database,
  Scan,
  Sparkles,
};

export default function CapabilityIcon({ name, className = "w-4 h-4" }) {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} />;
}
