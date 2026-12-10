import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Link } from "react-router-dom";
import {
  CarFront,
  Clock3,
  MapPin,
  Phone,
  RefreshCw,
  Star,
  Users
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { getApiErrorMessage } from "@/lib/api-error-message";
import type { CustomerBooking } from "@/features/customer/api/customer.types";
import {
  useCancelCustomerBooking,
  useCustomerBookings,
  useRateCustomerBooking
} from "@/features/customer/hooks/use-customer-bookings";

const cancelSchema = z.object({
  reason: z.string().trim().min(1, "سبب الإلغاء مطلوب").max(500, "الحد الأقصى 500 حرف")
});
const ratingSchema = z.object({
  stars: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(1000, "الحد الأقصى 1000 حرف")
});
type CancelValues = z.infer<typeof cancelSchema>;
type RatingInput = z.input<typeof ratingSchema>;
type RatingValues = z.output<typeof ratingSchema>;

const bookingStatuses: Record<number, { label: string; className: string }> = {
  1: { label: "قيد الانتظار", className: "bg-amber-100 text-amber-800" },
  2: { label: "تم التأكيد", className: "bg-sky-100 text-sky-800" },
  3: { label: "السائق في الطريق", className: "bg-blue-100 text-blue-800" },
  4: { label: "مكتمل", className: "bg-emerald-100 text-emerald-800" },
  5: { label: "ملغي", className: "bg-muted text-muted-foreground" }
};

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short"
});

function CancelDialog({
  booking,
  onClose
}: {
  booking: CustomerBooking | null;
  onClose: () => void;
}) {
  const cancelBooking = useCancelCustomerBooking();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CancelValues>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { reason: "" }
  });
  const submit = handleSubmit(async ({ reason }) => {
    if (!booking) return;
    try {
      const response = await cancelBooking.mutateAsync({
        bookingId: booking.id,
        reason: reason.trim()
      });
      toast.success(response.message || "تم إلغاء الحجز.");
      reset();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "تعذر إلغاء الحجز."));
    }
  });

  return (
    <Dialog
      open={booking !== null}
      onOpenChange={(open) => {
        if (!open) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent dir="rtl">
        <DialogTitle>إلغاء الحجز</DialogTitle>
        <DialogDescription>يرجى توضيح سبب إلغاء هذا الحجز.</DialogDescription>
        <form className="mt-5 space-y-4" onSubmit={(event) => void submit(event)} noValidate>
          <label htmlFor="cancel-reason" className="block text-sm font-bold">
            سبب الإلغاء
          </label>
          <textarea
            id="cancel-reason"
            rows={4}
            maxLength={500}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            {...register("reason")}
          />
          {errors.reason && (
            <p role="alert" className="text-xs font-semibold text-destructive">
              {errors.reason.message}
            </p>
          )}
          <Button
            type="submit"
            variant="destructive"
            className="w-full"
            disabled={cancelBooking.isPending}
          >
            {cancelBooking.isPending ? "جارٍ الإلغاء..." : "تأكيد الإلغاء"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RatingDialog({
  booking,
  onClose
}: {
  booking: CustomerBooking | null;
  onClose: () => void;
}) {
  const rateBooking = useRateCustomerBooking();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm<RatingInput, unknown, RatingValues>({
    resolver: zodResolver(ratingSchema),
    defaultValues: { stars: 5, comment: "" }
  });
  const stars = Number(watch("stars"));
  const submit = handleSubmit(async ({ stars: selectedStars, comment }) => {
    if (!booking) return;
    try {
      await rateBooking.mutateAsync({
        bookingId: booking.id,
        request: {
          stars: selectedStars,
          ...(comment.trim() ? { comment: comment.trim() } : {})
        }
      });
      toast.success("شكرًا لك، تم إرسال تقييمك.");
      reset();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "تعذر إرسال التقييم."));
    }
  });

  return (
    <Dialog
      open={booking !== null}
      onOpenChange={(open) => {
        if (!open) {
          reset();
          onClose();
        }
      }}
    >
      <DialogContent dir="rtl">
        <DialogTitle>قيّم الرحلة</DialogTitle>
        <DialogDescription>كيف كانت تجربتك مع السائق؟</DialogDescription>
        <form className="mt-5 space-y-5" onSubmit={(event) => void submit(event)} noValidate>
          <fieldset>
            <legend className="mb-2 text-sm font-bold">تقييمك</legend>
            <div className="flex items-center gap-2" dir="ltr">
              {[1, 2, 3, 4, 5].map((value) => (
                <label key={value} className="cursor-pointer rounded-lg p-1">
                  <input
                    type="radio"
                    value={value}
                    className="sr-only"
                    aria-label={`${value} من 5`}
                    {...register("stars")}
                  />
                  <Star
                    aria-hidden="true"
                    className={`size-8 ${value <= stars ? "fill-amber-400 text-amber-500" : "text-muted-foreground"}`}
                  />
                </label>
              ))}
            </div>
            {errors.stars && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                اختر تقييمًا من نجمة إلى خمس نجوم.
              </p>
            )}
          </fieldset>
          <div>
            <label htmlFor="rating-comment" className="mb-2 block text-sm font-bold">
              تعليق (اختياري)
            </label>
            <textarea
              id="rating-comment"
              rows={3}
              maxLength={1000}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("comment")}
            />
            {errors.comment && (
              <p role="alert" className="mt-1 text-xs text-destructive">
                {errors.comment.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={rateBooking.isPending}>
            {rateBooking.isPending ? "جارٍ الإرسال..." : "إرسال التقييم"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function BookingCard({
  booking,
  onCancel,
  onRate
}: {
  booking: CustomerBooking;
  onCancel: (booking: CustomerBooking) => void;
  onRate: (booking: CustomerBooking) => void;
}) {
  const status = bookingStatuses[booking.status] ?? {
    label: "غير معروف",
    className: "bg-muted text-muted-foreground"
  };
  const date = booking.createdAt;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">
            حجز فوري
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm font-bold">
            <Clock3 className="size-4 text-primary" aria-hidden="true" />
            <time dateTime={date}>{dateFormatter.format(new Date(date))}</time>
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>
          {status.label}
        </span>
      </div>
      <div className="grid gap-3 rounded-xl bg-muted/60 p-4 text-sm">
        <p className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span><strong>من:</strong> {booking.pickupAddress}</span>
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
          <span><strong>إلى:</strong> {booking.destinationAddress}</span>
        </p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {booking.passengers}{" "}
          {booking.passengers === 1
            ? "راكب"
            : booking.passengers === 2
              ? "راكبان"
              : "ركاب"}
        </p>
        {booking.notes && (
          <p className="border-t border-border pt-3 leading-6">
            <strong>ملاحظات:</strong> {booking.notes}
          </p>
        )}
      </div>
      {booking.estimatedArrivalMinutes !== null && booking.status === 3 && (
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Clock3 className="size-4" aria-hidden="true" />
          الوصول المتوقع خلال {booking.estimatedArrivalMinutes} دقيقة
        </p>
      )}
      {booking.driver && (
        <div className="flex items-center gap-3 border-t border-border pt-4">
          {booking.driver.imageUrl ? (
            <div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary text-primary">
              <CarFront className="size-6" aria-hidden="true" />
              <img
                src={
                  booking.driver.imageUrl.startsWith("http")
                    ? booking.driver.imageUrl
                    : `${window.location.origin}${
                        booking.driver.imageUrl.startsWith("/")
                          ? booking.driver.imageUrl
                          : `/uploads/drivers/${booking.driver.imageUrl}`
                      }`
                }
                alt={`صورة السائق ${booking.driver.name}`}
                className="absolute inset-0 size-full object-cover"
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            </div>
          ) : (
            <div className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
              <CarFront className="size-6" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{booking.driver.name}</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="size-3 fill-amber-400 text-amber-500" aria-hidden="true" />
              {booking.driver.ratingAverage.toFixed(1)} ({booking.driver.ratingCount})
            </p>
          </div>
          <a
            href={`tel:${booking.driver.phoneNumber}`}
            aria-label={`اتصل بالسائق ${booking.driver.name}`}
            className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"
          >
            <Phone className="size-5" aria-hidden="true" />
          </a>
        </div>
      )}
      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        {booking.status === 1 && (
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onCancel(booking)}
          >
            إلغاء الحجز
          </Button>
        )}
        {booking.status === 4 && (
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={() => onRate(booking)}
          >
            <Star className="size-4" aria-hidden="true" />
            قيّم الرحلة
          </Button>
        )}
      </div>
    </Card>
  );
}

export function CustomerBookingsPage() {
  const { data, isLoading, isError, refetch, isFetching } = useCustomerBookings();
  const [cancelBooking, setCancelBooking] = useState<CustomerBooking | null>(null);
  const [ratingBooking, setRatingBooking] = useState<CustomerBooking | null>(null);
  const bookings = [...(data ?? [])].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
  );

  return (
    <section className="space-y-5 pt-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">رحلاتك السابقة والقادمة</p>
          <h2 className="mt-1 text-2xl font-extrabold">حجوزاتي</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            <RefreshCw
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            تحديث
          </Button>
        </div>
      </header>
      {isLoading ? (
        <div className="grid gap-3">
          {[0, 1, 2].map((index) => (
            <Card key={index} className="space-y-4 p-5">
              <LoadingSkeleton className="h-5 w-32" />
              <LoadingSkeleton className="h-20 w-full" />
              <LoadingSkeleton className="h-10 w-full" />
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card className="space-y-4 p-6 text-center">
          <p className="font-bold">تعذر تحميل حجوزاتك</p>
          <p className="text-sm text-muted-foreground">
            تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.
          </p>
          <Button type="button" variant="outline" onClick={() => void refetch()}>
            إعادة المحاولة
          </Button>
        </Card>
      ) : bookings.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="لا توجد حجوزات بعد"
            description="ابدأ رحلتك الأولى مع وصلة واحجز مشوارك بسهولة."
            icon={<CarFront className="size-6" />}
          />
          <Link
            to="/home/book"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            احجز الآن
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={setCancelBooking}
              onRate={setRatingBooking}
            />
          ))}
        </div>
      )}
      <CancelDialog booking={cancelBooking} onClose={() => setCancelBooking(null)} />
      <RatingDialog booking={ratingBooking} onClose={() => setRatingBooking(null)} />
    </section>
  );
}
