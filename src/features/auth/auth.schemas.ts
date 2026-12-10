import { z } from "zod";

export const egyptianPhoneSchema = z
  .string()
  .regex(/^01[2150]\d{8}$/, "أدخل رقم هاتف مصري صحيحًا");

export const loginSchema = z.object({
  phoneNumber: egyptianPhoneSchema,
  password: z.string().min(1, "كلمة المرور مطلوبة")
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "الاسم مطلوب"),
    phoneNumber: egyptianPhoneSchema,
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف"),
    confirmPassword: z.string().min(1, "تأكيد كلمة المرور مطلوب")
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"]
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
