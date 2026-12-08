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

### Automatic English content

Set `DEEPL_API_KEY` in the Vercel environment used by the deployment, then redeploy.
Public English pages translate on first read using DeepL. The server stores completed
translations in Supabase `site_settings`, keyed by the source text. Editing Arabic text
produces a new cache key. Existing manual English fields take precedence. Arabic
publishing does not call the translation service. The included PDF and campaign worksheet
have English downloads. Externally hosted files and course recordings retain their source language.
