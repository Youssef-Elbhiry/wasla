import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { AuthFormField } from "@/features/auth/components/auth-form-field";
import { AuthFrame } from "@/features/auth/components/auth-frame";
import { useAuth } from "@/features/auth/auth-context";
import { loginSchema, type LoginFormValues } from "@/features/auth/auth.schemas";
import { getRoleHome } from "@/lib/auth-storage";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    setSubmitting(true);
    try {
      const response = await login(values);
      navigate(getRoleHome(response.role), { replace: true });
    } catch {
      setFormError("رقم الهاتف أو كلمة المرور غير صحيحة.");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthFrame
      title="أهلًا بعودتك"
      description="سجّل الدخول للمتابعة إلى حسابك"
      footer={
        <>
          ليس لديك حساب؟{" "}
          <Link to="/register" className="font-bold text-primary hover:underline">
            أنشئ حسابًا جديدًا
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={(event) => void onSubmit(event)}>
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
          autoComplete="current-password"
          placeholder="أدخل كلمة المرور"
          icon={<LockKeyhole className="size-4" />}
          error={errors.password?.message}
          {...register("password")}
        />
        {formError && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {formError}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
        </Button>
      </form>
    </AuthFrame>
  );
}
