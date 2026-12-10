import { ArrowLeft, CalendarClock, CarFront, MapPinned } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { InstallAppButton } from "@/components/shared/install-app-button";
import { CustomerFeedbackCard } from "@/features/customer/components/customer-feedback-card";

export function CustomerHomePage() {
  return (
    <section className="space-y-6 pt-4" dir="rtl">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-9 sm:py-10">
        <div className="relative z-10 max-w-xl">
          <p className="text-sm font-semibold text-white/75">أهلًا بك في وصلة</p>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            مشوارك يبدأ من هنا
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/85">
            احجز رحلة عاجلة أو رتّب موعدك مسبقًا، وتابع تفاصيل حجزك وسائقك من مكان واحد.
          </p>
          <Link
            to="/home/book"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-primary shadow-sm hover:bg-white/90"
          >
            احجز الآن
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <CarFront
          className="absolute -bottom-5 left-2 size-40 rotate-[-8deg] text-white/15 sm:left-8 sm:size-52"
          strokeWidth={1}
          aria-hidden="true"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex items-start gap-4 p-5">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <CalendarClock className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-extrabold">رحلة على وقتك</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              اختر حجزًا عاجلًا أو حدد التاريخ والوقت المناسبين لك.
            </p>
          </div>
        </Card>
        <Card className="flex items-start gap-4 p-5">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <MapPinned className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-extrabold">كل التفاصيل أمامك</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              تابع حالة الحجز ومعلومات السائق من صفحة حجوزاتك.
            </p>
          </div>
        </Card>
      </div>
      <CustomerFeedbackCard />
      <InstallAppButton variant="outline" label="ثبّت وصلة على جهازك" />
    </section>
  );
}
