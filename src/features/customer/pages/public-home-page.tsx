import { ArrowLeft, CarFront, MapPinned, ShieldCheck, Timer } from "lucide-react";
import { Link } from "react-router-dom";
import { InstallAppButton } from "@/components/shared/install-app-button";

const benefits = [
  {
    icon: Timer,
    title: "حجز يناسب وقتك",
    description: "اطلب رحلة عاجلة أو اختر موعدًا يناسب جدولك."
  },
  {
    icon: MapPinned,
    title: "من مكانك إلى وجهتك",
    description: "حدد نقطة الانطلاق والوجهة بكل سهولة."
  },
  {
    icon: ShieldCheck,
    title: "تابع رحلتك",
    description: "اعرف حالة الحجز وتفاصيل السائق من حسابك."
  }
];

export function PublicHomePage() {
  return (
    <main dir="rtl" className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-primary">
          وَصلة
        </Link>
        <Link
          to="/login"
          className="min-h-11 rounded-xl px-4 py-2 text-sm font-bold text-primary hover:bg-secondary"
        >
          تسجيل الدخول
        </Link>
      </header>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-8 sm:px-8 md:grid-cols-2 md:py-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-bold text-primary">
            <CarFront className="size-4" aria-hidden="true" />
            مشوارك أسهل مع وصلة
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl">
            مشوارك يبدأ
            <span className="block text-primary">بخطوة بسيطة</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground">
            وصلة تجمعك بسائق يساعدك توصل لوجهتك براحة. احجز رحلتك الآن أو خطط لها
            مسبقًا، وتابع حالة الحجز وتفاصيل السائق من مكان واحد.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              ابدأ الآن
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
            <InstallAppButton variant="outline" label="نزّل التطبيق" />
          </div>
        </div>
        <div className="relative mx-auto grid aspect-square w-full max-w-sm place-items-center rounded-[3rem] bg-gradient-to-br from-secondary via-card to-accent/30 p-8">
          <div className="absolute inset-8 rounded-full border border-primary/10" />
          <div className="absolute inset-16 rounded-full border border-primary/15" />
          <div className="relative grid size-40 place-items-center rounded-[2.5rem] bg-primary text-primary-foreground shadow-xl sm:size-48">
            <CarFront className="size-24 sm:size-28" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="absolute bottom-8 right-7 rounded-2xl bg-card px-4 py-3 shadow-lg">
            <p className="text-xs font-semibold text-muted-foreground">وجهتك أقرب</p>
            <p className="mt-1 text-sm font-extrabold">رحلة آمنة ومريحة</p>
          </div>
          <div className="absolute left-7 top-8 grid size-12 place-items-center rounded-2xl bg-card text-primary shadow-lg">
            <MapPinned className="size-6" aria-hidden="true" />
          </div>
        </div>
      </section>
      <section className="border-y border-border bg-card/70">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 py-10 sm:px-8 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl p-4">
              <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-extrabold">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-7 text-center text-xs text-muted-foreground sm:px-8">
        <span>وَصلة — طريقك لرحلة أسهل</span>
        <span>على iPhone أو iPad: افتح مشاركة Safari ثم اختر «إضافة إلى الشاشة الرئيسية».</span>
      </footer>
    </main>
  );
}
