import { RefreshCw, Users, UserRound, CalendarCheck, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminErrorState, AdminLoadingCards } from "@/features/admin/components/admin-query-state";
import { useAdminDashboard } from "@/features/admin/hooks/use-admin-dashboard";

export function AdminDashboardPage() {
  const { data, isLoading, isError, refetch, isFetching } = useAdminDashboard();

  if (isLoading) return <AdminLoadingCards />;
  if (isError || !data) return <AdminErrorState onRetry={() => void refetch()} />;

  const stats = [
    { label: "السائقون", value: data.totalDrivers, icon: UserRound },
    { label: "العملاء", value: data.totalCustomers, icon: Users },
    {
      label: "رحلات مكتملة اليوم",
      value: data.completedBookingsToday,
      icon: CalendarCheck
    },
    {
      label: "إجمالي الرحلات المكتملة",
      value: data.completedBookingsTotal,
      icon: Route
    }
  ];

  return (
    <section className="space-y-5 pt-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">نظرة عامة</p>
          <h2 className="mt-1 text-2xl font-extrabold">لوحة التحكم</h2>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          تحديث
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">{label}</p>
                <p className="mt-3 text-3xl font-extrabold tabular-nums">
                  {value.toLocaleString("ar-EG")}
                </p>
              </div>
              <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
