# موقع نواف البوسطة

موقع نواف البوسطة — مدرّب ذكاء اصطناعي وبرامج تدريبية للمعلمين والمسوّقين وصنّاع المحتوى والشركات.

## البنية والأصول
- [index.html](index.html): الصفحة الرئيسية والتطبيق التفاعلي للأقسام والبرامج.
- `assets/`: الصور الثابتة (`nawaf-hero.webp`, `nawaf-portrait.jpg`)، الأيقونة (`favicon.svg`)، ودليل البرومبتات (`ai-prompts-guide.pdf`).
- `api/` و`lib/`: نقاط النهاية الخادمة على Vercel لإدارة المحتوى (`/api/content-page`, `/api/publish-content`) واستقبال طلبات الحملات (`/api/campaign-lead`).
- `learn/`: قاعدة المقالات والأدلة (`content.json`) ولوحة إدارة المحتوى الكاملة (`editor.html`).
- `campaign/`: صفحة الحملة الإعلانية ونموذج التسجيل وتوحيد الهوية البصرية (`style.css`).

## لوحة إدارة المحتوى (CMS)
أضف في إعدادات المشروع على Vercel المتغيرات التالية:
- `CONTENT_EDITOR_PASSWORD`: كلمة مرور قوية بأحرف ASCII.
- `CONTENT_GITHUB_TOKEN`: رمز GitHub بصلاحية `Contents: Read and write` لهذا المستودع.
- `CONTENT_BRANCH`: فرع النشر (عادة `main`).

بعد النشر، افتح `/learn/editor.html` لإضافة أو تعديل أو حذف المقالات والأدلة والكورسات مباشرة مع تحديث تلقائي لـ `/learn/` و`/courses/` و`/sitemap.xml`.

## متغيرات البيئة (القائمة الكاملة)
انسخ `.env.example` إلى `.env.local` للعمل المحلي (لا تُرسل القيم الحقيقية أبداً). في Vercel: Project Settings ← Environment Variables.
- **الإدارة والجلسات:** `ADMIN_PASSWORD` (دخول اللوحة)، `ADMIN_SESSION_SECRET` (توقيع الجلسة)، `CONTENT_EDITOR_PASSWORD` (بديل قديم لكلمة مرور المحرر).
- **Supabase:** `SUPABASE_URL`، `SUPABASE_PUBLISHABLE_KEY` (أو `SUPABASE_ANON_KEY`)، `SUPABASE_SECRET_KEY` (أو `SUPABASE_SERVICE_ROLE_KEY`)، `NEXT_PUBLIC_SUPABASE_URL` (بديل قديم للرابط).
- **النشر:** `CONTENT_GITHUB_TOKEN`، `CONTENT_BRANCH` (افتراضياً `main`).
- **التنبيهات:** `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID`.
- **البريد:** `SMTP_HOST`، `SMTP_PORT`، `SMTP_USER`، `SMTP_PASS`، `EMAIL_FROM`، `RESEND_API_KEY`، `OWNER_EMAIL`.
- **المهام المجدولة:** `CRON_SECRET` (للملخص اليومي `/api/daily-digest`).
- **اختياري:** `AUTOMATION_WEBHOOK_URL`، `AUTOMATION_WEBHOOK_TOKEN`، `CAMPAIGN_LEADS_WEBHOOK`، `CAMPAIGN_LEADS_TOKEN`.

## البناء والفحص الصحي
- `npm run build`: يبني مجلد `dist/` (نسخ الأصول العامة + `robots.txt`) — نفس أمر البناء في Vercel.
- `GET /api/health`: يعيد `{ ok, time, supabaseConfigured }` بلا أسرار — للتحقق أن الخادم يعمل وأن Supabase مضبوط.
- الدفع **متوقف**: لا يوجد أي مسار دفع في الموقع — التسجيل في الكورس يدوياً عبر واتساب، وملف `api/tekram-webhook.js` محذوف.
- `services/ai-automation.html` و`en/services/ai-automation.html`: صفحة خدمة أتمتة الأعمال بالذكاء الاصطناعي؛ و`/learn` يحوّل دائماً إلى `/blog`.
- أغلفة المقالات (1200×630) تُولَّد بـ`scripts/generate-article-covers.py` وتُحفظ base64 في `lib/article-covers.js` لأن موصّل النشر نصي فقط؛ `build-content.js` يفكّها إلى `dist/assets/`. RSS على `/feed.xml`، وإشعار IndexNow عند نشر/تحديث مقال (ملف المفتاح بالجذر).
