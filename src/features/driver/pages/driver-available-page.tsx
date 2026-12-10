import { useState } from "react";
import type { FormEvent } from "react";
import { z } from "zod";
import {
  Clock3,
  MapPinned,
  MapPin,
  RefreshCw,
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
import { Input } from "@/components/ui/input";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { getApiErrorMessage } from "@/lib/api-error-message";
import type { DriverAvailableBooking } from "@/features/driver/api/driver.types";
import {
  useAcceptDriverBooking,
  useAvailableDriverBookings
} from "@/features/driver/hooks/use-driver-data";

const etaSchema = z.coerce
  .number()
  .int("أدخل عددًا صحيحًا من الدقائق")
  .min(1, "يجب أن يكون وقت الوصول دقيقة واحدة على الأقل")
  .max(180, "الحد الأقصى لوقت الوصول 180 دقيقة");

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short"
});

function AcceptBookingDialog({
  booking,
  onClose
}: {
  booking: DriverAvailableBooking | null;
  onClose: () => void;
}) {
  const acceptBooking = useAcceptDriverBooking();
  const [eta, setEta] = useState("");
  const [etaError, setEtaError] = useState("");

  const close = () => {
    setEta("");
    setEtaError("");
    onClose();
  };

  const confirm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!booking) return;

    const parsedEta = etaSchema.safeParse(eta);
    if (!parsedEta.success) {
      setEtaError(parsedEta.error.issues[0]?.message ?? "أدخل وقت الوصول بالدقائق");
      return;
    }

    setEtaError("");
    try {
      const response = await acceptBooking.mutateAsync({
        bookingId: booking.id,
        request: { estimatedArrivalMinutes: parsedEta.data }
      });
      toast.success(response.message || "تم قبول الحجز.");
      close();
    } catch (error) {
      toast.error(
        error instanceof Error && !("response" in error)
          ? error.message
          : getApiErrorMessage(error, "تعذر قبول الحجز.")
      );
    }
  };

  const pending = acceptBooking.isPending;

  return (
    <Dialog
      open={booking !== null}
      onOpenChange={(open) => {
        if (!open && !pending) close();
      }}
    >
      <DialogContent dir="rtl">
        <DialogTitle>تأكيد قبول الحجز</DialogTitle>
        <DialogDescription>أدخل الوقت المتوقع للوصول.</DialogDescription>
        <form className="mt-5 space-y-4" onSubmit={(event) => void confirm(event)}>
          <div className="space-y-2">
            <label htmlFor="driver-eta" className="text-sm font-bold">
              وقت الوصول المتوقع بالدقائق
            </label>
            <Input
              id="driver-eta"
              type="number"
              inputMode="numeric"
              min={1}
              max={180}
              step={1}
              placeholder="مثال: 10"
              value={eta}
              onChange={(event) => setEta(event.target.value)}
              aria-invalid={Boolean(etaError)}
              required
            />
            <p className="text-xs text-muted-foreground">من دقيقة إلى 180 دقيقة</p>
            {etaError && (
              <p role="alert" className="text-xs font-semibold text-destructive">
                {etaError}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "جارٍ قبول الحجز..." : "تأكيد القبول"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AvailableBookingCard({
  booking,
  onAccept,
  accepting
}: {
  booking: DriverAvailableBooking;
  onAccept: (booking: DriverAvailableBooking) => void;
  accepting: boolean;
}) {
  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
          حجز جديد
        </span>
        <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Clock3 className="size-4" aria-hidden="true" />
          {dateFormatter.format(new Date(booking.createdAt))}
        </p>
      </div>
      <div className="grid gap-3 rounded-xl bg-muted/60 p-4 text-sm">
        <p className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span><strong>الانطلاق:</strong> {booking.pickupAddress}</span>
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
          <span><strong>الوجهة:</strong> {booking.destinationAddress}</span>
        </p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {booking.passengers} {booking.passengers === 1 ? "راكب" : "ركاب"}
        </p>
        {booking.notes && (
          <p className="border-t border-border pt-3 leading-6">
            <strong>ملاحظات:</strong> {booking.notes}
          </p>
        )}
      </div>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${booking.pickupLatitude},${booking.pickupLongitude}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-primary hover:bg-secondary"
      >
        <MapPinned className="size-4" aria-hidden="true" />
        افتح نقطة الانطلاق في الخرائط
      </a>
      <Button
        type="button"
        className="w-full"
        disabled={accepting}
        onClick={() => onAccept(booking)}
      >
        {accepting ? "جارٍ قبول الحجز..." : "قبول"}
      </Button>
    </Card>
  );
}

export function DriverAvailablePage() {
  const { data, isLoading, isError, refetch, isFetching } =
    useAvailableDriverBookings();
  const [selectedBooking, setSelectedBooking] =
    useState<DriverAvailableBooking | null>(null);
  const acceptBooking = useAcceptDriverBooking();

  return (
    <section className="space-y-5 pt-4" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">اختر رحلتك القادمة</p>
          <h2 className="mt-1 text-2xl font-extrabold">الحجوزات المتاحة</h2>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          <RefreshCw
            className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          تحديث
        </Button>
      </header>
      {isLoading ? (
        <div className="grid gap-4">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="space-y-4 p-5">
              <LoadingSkeleton className="h-5 w-32" />
              <LoadingSkeleton className="h-20 w-full" />
              <LoadingSkeleton className="h-11 w-full" />
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card className="space-y-4 p-6 text-center">
          <p className="font-bold">تعذر تحميل الحجوزات المتاحة</p>
          <p className="text-sm text-muted-foreground">
            تحقق من اتصالك ثم أعد المحاولة.
          </p>
          <Button type="button" variant="outline" onClick={() => void refetch()}>
            إعادة المحاولة
          </Button>
        </Card>
      ) : !data?.length ? (
        <EmptyState
          title="لا توجد حجوزات متاحة الآن"
          description="اضغط زر تحديث للتحقق من الحجوزات الجديدة."
          icon={<MapPinned className="size-6" />}
        />
      ) : (
        <div className="grid gap-4">
          {data.map((booking) => (
            <AvailableBookingCard
              key={booking.id}
              booking={booking}
              onAccept={setSelectedBooking}
              accepting={acceptBooking.isPending}
            />
          ))}
        </div>
      )}
      <AcceptBookingDialog
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
      />
    </section>
  );
}
