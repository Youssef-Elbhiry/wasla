import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, Phone, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { AuthFormField } from "@/features/auth/components/auth-form-field";
import { AuthFrame } from "@/features/auth/components/auth-frame";
import { useAuth } from "@/features/auth/auth-context";
import { registerSchema, type RegisterFormValues } from "@/features/auth/auth.schemas";
import { getRoleHome } from "@/lib/auth-storage";
import { getApiErrorMessage } from "@/lib/api-error-message";

export function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    setSubmitting(true);
    try {
      const response = await registerAccount(values);
      if (response.role !== "Admin") {
        navigate(getRoleHome(response.role), { replace: true });
      }
    } catch (error) {
      setFormError(
        getApiErrorMessage(error, "تعذر إنشاء الحساب. تحقق من البيانات وحاول مرة أخرى.")
      );
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthFrame
      title="أنشئ حسابك"
      description="ابدأ رحلتك مع وصلة في خطوات بسيطة"
      footer={
        <>
          لديك حساب بالفعل؟{" "}
          <Link to="/login" className="font-bold text-primary hover:underline">
            سجّل الدخول
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={(event) => void onSubmit(event)}>
        <AuthFormField
          label="الاسم"
          type="text"
          autoComplete="name"
          placeholder="اسمك بالكامل"
          icon={<UserRound className="size-4" />}
          error={errors.name?.message}
          {...register("name")}
        />
        <AuthFormField
          label="رقم الهاتف"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01012345678"
          icon={<Phone className="size-4" />}
          error={errors.phoneNumber?.message}
          {...register("phoneNumber")}
        />
        <AuthFormField
          label="كلمة المرور"
          type="password"
          autoComplete="new-password"
          placeholder="٨ أحرف على الأقل"
          icon={<LockKeyhole className="size-4" />}
          error={errors.password?.message}
          {...register("password")}
        />
        <AuthFormField
          label="تأكيد كلمة المرور"
          type="password"
          autoComplete="new-password"
          placeholder="أعد كتابة كلمة المرور"
          icon={<LockKeyhole className="size-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        {formError && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {formError}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "جارٍ إنشاء الحساب..." : "إنشاء حساب"}
        </Button>
      </form>
    </AuthFrame>
  );
}
