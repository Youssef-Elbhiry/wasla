import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface BottomNavigationProps {
  items: NavigationItem[];
}

export function BottomNavigation({ items }: BottomNavigationProps) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-xl items-center justify-around px-3 py-2">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              cn(
                "flex min-w-20 flex-col items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors",
                isActive && "bg-secondary text-primary"
              )
            }
          >
            <Icon className="size-5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
