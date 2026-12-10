import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="text-center">
        <p className="text-6xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 text-2xl font-extrabold">الصفحة غير موجودة</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          ربما انتقلت الصفحة أو لم يعد هذا الرابط متاحًا.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          العودة للرئيسية
        </Link>
      </div>
    </main>
  );
}
