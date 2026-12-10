# وصلة — واجهة حجز التوك توك

واجهة عربية RTL مبنية بـ React وTypeScript وVite. هذا الإصدار يجهّز الأساس
المشترك فقط: تسجيل الدخول وإنشاء الحساب، الجلسة والأدوار، تخطيطات أولية لكل
دور، وتهيئة PWA. صفحات العميل والسائق الحالية placeholders، وتحتوي الإدارة
على لوحة مؤشرات وقوائم الحسابات والملاحظات.

## التشغيل

المتطلبات: Node.js 20.19+ أو 22.12+ وnpm.

```powershell
npm install
npm run dev
```

تحقق الإنتاج:

```powershell
npm run lint
npm run build
npm run preview
```

## إعداد API

القيمة الافتراضية في `.env` هي `VITE_API_URL=/api/v1`. يمرّر خادم Vite أثناء
التطوير وVercel في الإنتاج طلبات API إلى
`https://waslaapp.runasp.net/api/v1` لتجنب طلبات CORS المباشرة من المتصفح.
إذا أضفت متغير `VITE_API_URL` في Vercel، اجعل قيمته `/api/v1` حتى تستخدم الواجهة
هذا المسار الوسيط.

تستخدم الجلسة JWT في `localStorage`، بينما يبقى refresh token داخل
HttpOnly cookie كما يحدده عقد API. لا يمكن للواجهة قراءة أو حفظ تلك الكوكي
مباشرة؛ يتم إرسالها تلقائيًا مع طلبات refresh وrevoke.

## البنية

```text
src/
  app/          providers, data router, guards, role layouts, styles
  components/   shared UI and navigation
  features/
    auth/       API, context, validation, login and register
    admin/      dashboard placeholder
    customer/   home placeholder
    driver/     available-rides placeholder
    shared/     shared pages
  lib/          axios client, auth storage, utilities
public/
  icons/        PWA SVG icons
```

## ملاحظات

- شاشة التسجيل لا تعرض ولا ترسل دورًا.
- الهاتف يتحقق من النمط المصري `01[2150]` متبوعًا بثمانية أرقام.
- مسارات الأدوار لتحسين تجربة المستخدم فقط؛ الخادم هو مصدر صلاحيات الوصول.
- الخدمة العاملة تخزّن موارد التطبيق الثابتة، ولا تخزّن استجابات `/api/`.
