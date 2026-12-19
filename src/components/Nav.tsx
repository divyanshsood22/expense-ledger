import { BarChart3, History, LayoutDashboard } from "lucide-react";
import { Brand } from "@/components/Brand";
import { cn } from "@/lib/utils";

export type View = "dashboard" | "history" | "analytics";

interface NavProps {
  current: View;
  onNavigate: (view: View) => void;
}

const items: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "history", label: "History", icon: History },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export default function Nav({ current, onNavigate }: NavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Brand />
        <nav
          aria-label="Primary"
          className="flex items-center gap-1 rounded-full border border-border/80 bg-card/80 p-1 shadow-lux"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const active = current === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-300 sm:px-4 sm:text-sm",
                  active
                    ? "bg-ink text-[#f6f1e7] shadow-lux"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                )}
              >
                <Icon className={cn("size-4", active && "text-gold-soft")} />
                <span className="hidden min-[420px]:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
      <div className="gold-rule opacity-60" />
    </header>
  );
}
