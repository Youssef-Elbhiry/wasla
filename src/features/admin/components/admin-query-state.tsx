import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export function AdminLoadingCards({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="space-y-4 p-5">
          <LoadingSkeleton className="h-4 w-28" />
          <LoadingSkeleton className="h-9 w-20" />
          <LoadingSkeleton className="h-3 w-36" />
        </Card>
      ))}
    </div>
  );
}

export function AdminErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center"
    >
      <p className="font-bold">تعذر تحميل البيانات</p>
      <p className="mt-2 text-sm text-muted-foreground">
        تحقق من اتصالك وحاول مرة أخرى.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-4"
        onClick={onRetry}
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        إعادة المحاولة
      </Button>
    </div>
  );
}
