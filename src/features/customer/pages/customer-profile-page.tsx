import { LogOut, Phone, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InstallAppButton } from "@/components/shared/install-app-button";
import { useAuth } from "@/features/auth/auth-context";

export function CustomerProfilePage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <section className="space-y-5 pt-4">
      <header>
        <p className="text-sm font-semibold text-primary">بياناتك وتفضيلاتك</p>
        <h2 className="mt-1 text-2xl font-extrabold">حسابي</h2>
      </header>
      <Card className="divide-y divide-border">
        <div className="flex items-center gap-4 p-5">
          <div className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
            <UserRound className="size-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">الاسم</p>
            <p className="mt-1 font-bold">{session?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 p-5">
          <div className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
            <Phone className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">رقم الهاتف</p>
            <p className="mt-1 font-bold" dir="ltr">{session?.phoneNumber}</p>
          </div>
        </div>
      </Card>
      <Card className="space-y-3 p-5">
        <h3 className="font-extrabold">وصلة على هاتفك</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          ثبّت التطبيق للوصول إلى خدمات وصلة بسرعة من الشاشة الرئيسية.
        </p>
        <InstallAppButton />
        <p className="text-xs leading-6 text-muted-foreground">
          على iPhone أو iPad: افتح قائمة المشاركة في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».
        </p>
      </Card>
      <Button
        type="button"
        variant="outline"
        className="w-full text-destructive"
        onClick={() => void signOut()}
      >
        <LogOut className="size-4" aria-hidden="true" />
        تسجيل الخروج
      </Button>
    </section>
  );
}
