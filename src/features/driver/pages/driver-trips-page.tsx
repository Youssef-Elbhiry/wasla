import { useState } from "react";
import {
  CarFront,
  Clock3,
  MapPin,
  MapPinned,
  Phone,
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
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { getApiErrorMessage } from "@/lib/api-error-message";
import type { DriverTrip } from "@/features/driver/api/driver.types";
import {
  useCompleteDriverBooking,
  useDriverTrips
} from "@/features/driver/hooks/use-driver-data";

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  dateStyle: "medium",
  timeStyle: "short"
});

const tripStatuses: Record<number, { label: string; className: string }> = {
  1: { label: "قيد الانتظار", className: "bg-amber-100 text-amber-800" },
  2: { label: "تم التأكيد", className: "bg-sky-100 text-sky-800" },
  3: { label: "رحلة نشطة", className: "bg-blue-100 text-blue-800" },
  4: { label: "مكتملة", className: "bg-emerald-100 text-emerald-800" },
  5: { label: "ملغاة", className: "bg-muted text-muted-foreground" }
};

function CompleteTripDialog({
  trip,
  onClose
}: {
  trip: DriverTrip | null;
  onClose: () => void;
}) {
  const completeBooking = useCompleteDriverBooking();
  const [errorMessage, setErrorMessage] = useState("");

  const complete = async () => {
    if (!trip) return;
    setErrorMessage("");
    try {
      const response = await completeBooking.mutateAsync(trip.id);
      toast.success(response.message || "تم إكمال الحجز.");
      onClose();
    } catch (error) {
      const message = getApiErrorMessage(error, "تعذر إنهاء الرحلة.");
      setErrorMessage(message);
      toast.error(message);
    }
  };

  return (
    <Dialog
      open={trip !== null}
      onOpenChange={(open) => {
        if (!open && !completeBooking.isPending) {
          setErrorMessage("");
          onClose();
        }
      }}
    >
      <DialogContent dir="rtl">
        <DialogTitle>إنهاء الرحلة</DialogTitle>
        <DialogDescription>
          هل أنت متأكد من إنهاء هذه الرحلة؟ سيتم تحديث حالتها وإشعار العميل.
        </DialogDescription>
        {errorMessage && (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <Button
          type="button"
          className="mt-5 w-full"
          disabled={completeBooking.isPending}
          onClick={() => void complete()}
        >
          {completeBooking.isPending ? "جارٍ إنهاء الرحلة..." : "نعم، تم إنهاء الرحلة"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function TripCard({
  trip,
  onComplete
}: {
  trip: DriverTrip;
  onComplete: (trip: DriverTrip) => void;
}) {
  const status = tripStatuses[trip.status] ?? {
    label: "حالة غير معروفة",
    className: "bg-muted text-muted-foreground"
  };
  const time = trip.createdAt;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold">
            <Clock3 className="size-4 text-primary" aria-hidden="true" />
            <time dateTime={time}>{dateFormatter.format(new Date(time))}</time>
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>
          {status.label}
        </span>
      </div>
      <div className="grid gap-3 rounded-xl bg-muted/60 p-4 text-sm">
        <p className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span><strong>الانطلاق:</strong> {trip.pickupAddress}</span>
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-accent-foreground" aria-hidden="true" />
          <span><strong>الوجهة:</strong> {trip.destinationAddress}</span>
        </p>
        <p className="flex items-center gap-2 text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          {trip.passengers} {trip.passengers === 1 ? "راكب" : "ركاب"}
        </p>
        {trip.notes && (
          <p className="border-t border-border pt-3 leading-6">
            <strong>ملاحظات:</strong> {trip.notes}
          </p>
        )}
      </div>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${trip.pickupLatitude},${trip.pickupLongitude}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-primary hover:bg-secondary"
      >
        <MapPinned className="size-4" aria-hidden="true" />
        موقع انطلاق العميل
      </a>
      <div className="flex items-center gap-3 border-t border-border pt-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
          <CarFront className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{trip.customer.name}</p>
          <p className="text-xs text-muted-foreground" dir="ltr">
            {trip.customer.phoneNumber}
          </p>
        </div>
        <a
          href={`tel:${trip.customer.phoneNumber}`}
          aria-label={`اتصل بالعميل ${trip.customer.name}`}
          className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"
        >
          <Phone className="size-5" aria-hidden="true" />
        </a>
      </div>
      {trip.status === 3 && (
        <Button
          type="button"
          className="w-full"
          onClick={() => onComplete(trip)}
        >
          إنهاء الرحلة
        </Button>
      )}
    </Card>
  );
}

export function DriverTripsPage() {
  const { data, isLoading, isError, isFetching, refetch } = useDriverTrips();
  const [selectedTrip, setSelectedTrip] = useState<DriverTrip | null>(null);
  const trips = [...(data ?? [])].sort((first, second) => {
    const firstTime = new Date(first.acceptedAt ?? first.createdAt).getTime();
    const secondTime = new Date(second.acceptedAt ?? second.createdAt).getTime();
    return secondTime - firstTime;
  });
  const activeTrips = trips.filter((trip) => trip.status !== 4 && trip.status !== 5);
  const finishedTrips = trips.filter((trip) => trip.status === 4 || trip.status === 5);

  return (
    <section className="space-y-5 pt-4" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">تابع رحلاتك الحالية والسابقة</p>
          <h2 className="mt-1 text-2xl font-extrabold">رحلاتي</h2>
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
          {[0, 1].map((item) => (
            <Card key={item} className="space-y-4 p-5">
              <LoadingSkeleton className="h-5 w-32" />
              <LoadingSkeleton className="h-20 w-full" />
              <LoadingSkeleton className="h-11 w-full" />
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card className="space-y-4 p-6 text-center">
          <p className="font-bold">تعذر تحميل رحلاتك</p>
          <p className="text-sm text-muted-foreground">تحقق من اتصالك ثم أعد المحاولة.</p>
          <Button type="button" variant="outline" onClick={() => void refetch()}>
            إعادة المحاولة
          </Button>
        </Card>
      ) : trips.length === 0 ? (
        <EmptyState
          title="لا توجد رحلات حتى الآن"
          description="عند قبولك لأحد الحجوزات ستظهر تفاصيله هنا."
          icon={<CarFront className="size-6" />}
        />
      ) : (
        <div className="space-y-7">
          {activeTrips.length > 0 && (
            <section className="space-y-3">
              <div className="grid gap-4">
                {activeTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} onComplete={setSelectedTrip} />
                ))}
              </div>
            </section>
          )}
          {finishedTrips.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-lg font-extrabold">الرحلات المنتهية</h3>
              <div className="grid gap-4">
                {finishedTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} onComplete={setSelectedTrip} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
      <CompleteTripDialog
        trip={selectedTrip}
        onClose={() => setSelectedTrip(null)}
      />
    </section>
  );
}
