import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { AdminErrorState } from "@/features/admin/components/admin-query-state";
import { useAdminFeedback } from "@/features/admin/hooks/use-admin-feedback";

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short"
});

export function AdminFeedbackPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useAdminFeedback(page);
  const pageCount = data
    ? Math.max(1, Math.ceil(data.totalCount / data.pageSize))
    : 1;

  return (
    <section className="space-y-5 pt-4">
      <div>
        <h2 className="text-2xl font-extrabold text-primary">رسائل العملاء</h2>
      </div>
      {isLoading ? (
        <div className="grid gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Card key={index} className="space-y-3 p-5">
              <LoadingSkeleton className="h-4 w-32" />
              <LoadingSkeleton className="h-16 w-full" />
              <LoadingSkeleton className="h-3 w-40" />
            </Card>
          ))}
        </div>
      ) : isError || !data ? (
        <AdminErrorState onRetry={() => void refetch()} />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="لا توجد ملاحظات"
          description="ستظهر هنا رسائل العملاء عند وصولها."
          icon={<MessageSquareText className="size-6" />}
        />
      ) : (
        <>
          <div className="grid gap-3">
            {data.items.map((feedback) => (
              <Card key={feedback.id} className="p-5">
                <p className="whitespace-pre-wrap leading-7">{feedback.message}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {feedback.userName && <span>{feedback.userName}</span>}
                    {feedback.phoneNumber && (
                      <span dir="ltr">{feedback.phoneNumber}</span>
                    )}
                    {!feedback.userName && !feedback.phoneNumber && (
                      <span>مرسل غير معروف</span>
                    )}
                  </div>
                  <time dateTime={feedback.createdAt}>
                    {dateFormatter.format(new Date(feedback.createdAt))}
                  </time>
                </div>
              </Card>
            ))}
          </div>
          <div className="flex w-full items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => current - 1)}
            >
              السابق
            </Button>
            <span className="min-w-16 text-center text-xs text-muted-foreground">
              {page.toLocaleString("ar-EG")} / {pageCount.toLocaleString("ar-EG")}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page >= pageCount || isLoading}
              onClick={() => setPage((current) => current + 1)}
            >
              التالي
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
