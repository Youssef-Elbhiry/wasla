import { LogOut } from "lucide-react";
import { Outlet } from "react-router-dom";
import { BottomNavigation } from "@/components/shared/bottom-navigation";
import type { NavigationItem } from "@/components/shared/bottom-navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";

interface RoleLayoutProps {
  title: string;
  navigation: NavigationItem[];
}

export function RoleLayout({ title, navigation }: RoleLayoutProps) {
  const { session, logout } = useAuth();

  return (
    <div className="min-h-screen pb-24">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <div>
          {title === "وصلة" ? (
            <h1 className="text-xl font-extrabold text-primary">وَصلة</h1>
          ) : (
            <>
              <p className="text-xs font-bold tracking-wide text-primary">وَصلة</p>
              <h1 className="mt-1 text-xl font-extrabold">{title}</h1>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-semibold text-muted-foreground sm:inline">
            {session?.name}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void logout()}
          >
            <LogOut className="size-4" aria-hidden="true" />
            خروج
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-10 sm:px-8">
        <Outlet />
      </main>
      <BottomNavigation items={navigation} />
    </div>
  );
}
