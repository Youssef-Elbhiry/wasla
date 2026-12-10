import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Download, ImagePlus, LogOut, Phone, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { InstallAppButton } from "@/components/shared/install-app-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/features/auth/auth-context";
import { useUploadDriverImage } from "@/features/driver/hooks/use-driver-data";
import { getApiErrorMessage } from "@/lib/api-error-message";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

export function DriverProfilePage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const uploadImage = useUploadDriverImage(setUploadProgress);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const image = event.currentTarget.files?.[0];
    if (!image) return;
    event.currentTarget.value = "";

    if (!allowedImageTypes.includes(image.type)) {
      toast.error("اختر صورة بصيغة JPEG أو PNG أو WebP.");
      return;
    }
    if (image.size > MAX_IMAGE_BYTES) {
      toast.error("حجم الصورة يجب ألا يتجاوز 5 ميجابايت.");
      return;
    }

    setPreviewUrl(URL.createObjectURL(image));
    setSelectedFile(image);
    setUploadProgress(0);
  };

  const upload = async () => {
    if (!selectedFile) return;
    setUploadProgress(0);
    try {
      await uploadImage.mutateAsync(selectedFile);
      setUploadProgress(100);
      setSelectedFile(null);
      toast.success("تم تحديث صورة الملف الشخصي.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "تعذر رفع الصورة. حاول مرة أخرى."));
    }
  };

  const signOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <section className="space-y-5 pt-4" dir="rtl">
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
      <Card className="space-y-4 p-5">
        <div className="flex items-center gap-4">
          <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary text-primary">
            {previewUrl ? (
              <img src={previewUrl} alt="صورة الملف الشخصي" className="size-full object-cover" />
            ) : (
              <UserRound className="size-9" aria-hidden="true" />
            )}
          </div>
          <div>
            <h3 className="font-extrabold">صورة الملف الشخصي</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              JPEG أو PNG أو WebP، بحد أقصى 5 ميجابايت.
            </p>
          </div>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="sr-only"
          aria-label="اختر صورة الملف الشخصي"
          onChange={chooseImage}
        />
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => fileInput.current?.click()}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          اختر أو التقط صورة
        </Button>
        {uploadImage.isPending && (
          <div className="space-y-2" aria-live="polite">
            <div className="flex justify-between text-xs font-semibold">
              <span>جارٍ رفع الصورة</span>
              <span>{uploadProgress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="تقدم رفع الصورة"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={uploadProgress}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
        {selectedFile && (
          <Button
            type="button"
            className="w-full"
            disabled={uploadImage.isPending}
            onClick={() => void upload()}
          >
            <Download className="size-4" aria-hidden="true" />
            {uploadImage.isPending ? "جارٍ الرفع..." : "رفع الصورة"}
          </Button>
        )}
      </Card>
      <Card className="space-y-3 p-5">
        <h3 className="font-extrabold">تثبيت التطبيق</h3>
        <p className="text-sm leading-7 text-muted-foreground">
          أضف وصلة إلى الشاشة الرئيسية للوصول السريع إلى الحجوزات والرحلات.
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
