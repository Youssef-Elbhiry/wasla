import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeftRight, MapPin, Navigation } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/api-error-message";
import { useCreateCustomerBooking } from "@/features/customer/hooks/use-customer-bookings";

const bookingSchema = z
  .object({
    pickupAddress: z
      .string()
      .trim()
      .min(1, "عنوان الانطلاق مطلوب")
      .max(500, "الحد الأقصى لعنوان الانطلاق 500 حرف"),
    destinationAddress: z
      .string()
      .trim()
      .min(1, "عنوان الوصول مطلوب")
      .max(500, "الحد الأقصى لعنوان الوصول 500 حرف"),
    passengers: z.coerce.number().int().min(1, "اختر راكبًا واحدًا على الأقل").max(4, "الحد الأقصى 4 ركاب"),
    notes: z.string().max(1000, "الحد الأقصى للملاحظات 1000 حرف")
  });

type BookingFormInput = z.input<typeof bookingSchema>;
type BookingFormValues = z.output<typeof bookingSchema>;
type Coordinates = { latitude: number; longitude: number };

const fieldClass =
  "space-y-2 text-sm font-bold";
const errorClass = "text-xs font-semibold text-destructive";

export function CustomerBookPage() {
  const navigate = useNavigate();
  const createBooking = useCreateCustomerBooking();
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<BookingFormInput, unknown, BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      pickupAddress: "",
      destinationAddress: "",
      passengers: 1,
      notes: ""
    }
  });

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("خدمة تحديد الموقع غير متاحة على هذا الجهاز.");
      return;
    }
    setLocationError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates({
          latitude: coords.latitude,
          longitude: coords.longitude
        });
        setLocationError("");
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "لم يتم السماح بالوصول إلى موقعك. اسمح بالوصول لتأكيد الحجز."
            : "تعذر تحديد موقعك. تحقق من إعدادات الموقع وحاول مرة أخرى."
        );
      },
      { enableHighAccuracy: true, timeout: 10_000 }
    );
  };

  const submit = handleSubmit(async (values) => {
    if (!coordinates) {
      setLocationError("حدد موقع الانطلاق قبل تأكيد الحجز.");
      return;
    }

    const request = {
      pickupAddress: values.pickupAddress.trim(),
      destinationAddress: values.destinationAddress.trim(),
      pickupLatitude: coordinates.latitude,
      pickupLongitude: coordinates.longitude,
      passengers: values.passengers,
      notes: values.notes.trim() || null
    };

    try {
      await createBooking.mutateAsync(request);
      toast.success("تم إرسال طلب الحجز بنجاح.");
      navigate("/home/bookings", { replace: true });
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "تعذر إنشاء الحجز. حاول مرة أخرى.")
      );
    }
  });

  return (
    <section className="space-y-5 pt-4">
      <header>
        <p className="text-sm font-semibold text-primary">رحلتك على بُعد خطوات</p>
        <h2 className="mt-1 text-2xl font-extrabold">احجز مشوارك</h2>
      </header>
      <Card className="p-5 sm:p-7">
        <form
          className="mt-6 space-y-5"
          onSubmit={(event) => void submit(event)}
          noValidate
        >
          <div className={fieldClass}>
            <label htmlFor="pickupAddress">عنوان الانطلاق</label>
            <Input
              id="pickupAddress"
              autoComplete="street-address"
              placeholder="من أين ننطلق؟"
              aria-invalid={Boolean(errors.pickupAddress)}
              {...register("pickupAddress")}
            />
            {errors.pickupAddress && (
              <p className={errorClass} role="alert">
                {errors.pickupAddress.message}
              </p>
            )}
          </div>
          <div className={fieldClass}>
            <label htmlFor="destinationAddress">عنوان الوصول</label>
            <Input
              id="destinationAddress"
              placeholder="إلى أين تريد الذهاب؟"
              aria-invalid={Boolean(errors.destinationAddress)}
              {...register("destinationAddress")}
            />
            {errors.destinationAddress && (
              <p className={errorClass} role="alert">
                {errors.destinationAddress.message}
              </p>
            )}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className={fieldClass}>
              <label htmlFor="passengers">عدد الركاب</label>
              <select
                id="passengers"
                className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("passengers")}
              >
                {[1, 2, 3, 4].map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
              {errors.passengers && (
                <p className={errorClass} role="alert">
                  {errors.passengers.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <span className="block text-sm font-bold">موقع الانطلاق</span>
              {coordinates ? (
                <div className="flex min-h-12 items-center justify-between gap-2 rounded-xl bg-secondary px-3 text-sm text-secondary-foreground">
                  <span className="flex items-center gap-2 font-semibold">
                    <MapPin className="size-4 text-primary" aria-hidden="true" />
                    تم تحديد موقع الانطلاق
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={locating}
                    onClick={getCurrentLocation}
                  >
                    تحديث
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={locating}
                  onClick={getCurrentLocation}
                >
                  <Navigation className="size-4" aria-hidden="true" />
                  {locating ? "جارٍ تحديد الموقع..." : "تحديد موقع الانطلاق"}
                </Button>
              )}
              {locationError && (
                <p id="pickup-location-error" className={errorClass} role="alert">
                  {locationError}
                </p>
              )}
            </div>
          </div>
          <div className={fieldClass}>
            <label htmlFor="notes">ملاحظات (اختياري)</label>
            <textarea
              id="notes"
              rows={3}
              maxLength={1000}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="أضف أي تفاصيل تساعد السائق"
              {...register("notes")}
            />
            {errors.notes && (
              <p className={errorClass} role="alert">
                {errors.notes.message}
              </p>
            )}
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={createBooking.isPending}
          >
            <ArrowLeftRight className="size-4" aria-hidden="true" />
            {createBooking.isPending ? "جارٍ إرسال الحجز..." : "تأكيد الحجز"}
          </Button>
        </form>
      </Card>
    </section>
  );
}
