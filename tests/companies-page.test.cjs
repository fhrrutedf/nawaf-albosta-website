/* node --test tests/companies-page.test.cjs — صفحة الشركات والنموذج والAPI.
   لا شبكة: تصيير محلي فقط، وnormalize دون حفظ فعلي. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { renderCompaniesPage, renderInstitutesPage, detail } = require('../lib/content-render');
const workshop = require('../api/workshop-request');

const ar = renderCompaniesPage({}, 'ar');
const en = renderCompaniesPage({}, 'en');

test('hero, SEO title without duplicated suffix, canonical/OG', () => {
  assert.match(ar, /<title>تدريب الذكاء الاصطناعي للشركات وأتمتة الأعمال \| نواف البوسطة<\/title>/);
  assert.equal((ar.match(/نواف البوسطة<\/title>/g) || []).length, 1);
  assert.match(ar, /rel="canonical" href="https:\/\/www\.manasadigital\.com\/companies"/);
  assert.match(ar, /property="og:title"/);
  assert.match(ar, /درّب فريقك على الذكاء الاصطناعي وأتمت العمليات التي تستهلك وقت شركتك/);
  assert.match(ar, /احجز استشارة مجانية/);
  assert.match(ar, /استكشف حلول الشركات/);
  assert.match(ar, /30 دقيقة أونلاين · بالعربية · دون التزام/);
  assert.match(en, /Train your team on AI and automate/);
  assert.match(en, /rel="canonical" href="https:\/\/www\.manasadigital\.com\/en\/companies"/);
});

test('problems, services, comparison, sectors counts', () => {
  assert.match(ar, /هل تواجه شركتك إحدى هذه التحديات؟/);
  assert.equal((ar.match(/ناقش هذا الحل لشركتك/g) || []).length, 8);
  for (const h of ['تدريب الموظفين والقيادات', 'أتمتة العمليات والأنظمة الذكية', 'نبني النظام وندرّب فريقك على استخدامه', 'الحل المتكامل', 'ماذا تستلم شركتك؟'])
    assert.ok(ar.includes(h), h);
  assert.ok(!/المسار [١٢٣]|Track [123]|الأكثر مبيعاً/.test(ar + en));
  assert.match(ar, /حتى 20 مشاركاً/); assert.match(ar, /حتى 15 مشاركاً/); assert.match(ar, /حتى 10 مشاركين/);
  assert.match(ar, /ناقش تدريب فريقك/); assert.match(ar, /ناقش أتمتة أعمالك/);
  assert.match(ar, /احجز جلسة لتحديد الحل المناسب/);
  // مقارنة 11 صفاً
  assert.equal((ar.match(/<tr><th scope="row">/g) || []).length, 11);
  // قطاعات 5 تبويبات + وسم توضيحي
  assert.equal((ar.match(/role="tab"/g) || []).length, 5);
  assert.match(ar, /أمثلة تطبيقية توضيحية/);
});

test('integrated solution: one-month follow-up + day-30 measurement, AR and EN', () => {
  for (const s of ['متابعة التطبيق لمدة شهر', 'قياس النتائج بعد 30 يوماً', 'تقرير نتائج وتوصيات حسب البيانات المتاحة'])
    assert.ok(ar.includes(s), s);
  for (const s of ['Implementation follow-up for one month', 'Measuring results after 30 days', 'results report and recommendations based on the available data'])
    assert.ok(en.includes(s), s);
  const integratedAr = ar.slice(ar.indexOf('id="service-integrated"'), ar.indexOf('id="compare"'));
  assert.ok(!integratedAr.includes('ضمن نطاق متفق عليه'), 'integrated card must not rely on agreed-scope wording');
});

test('demos labelled, local-only, reset + similar-solution CTA', () => {
  assert.equal((ar.match(/نموذج توضيحي تفاعلي/g) || []).length, 3);
  assert.equal((ar.match(/أريد حلاً مشابهاً لشركتي/g) || []).length, 3);
  assert.equal((ar.match(/إعادة ضبط النموذج/g) || []).length, 3);
  assert.match(ar, /جرّب وصول عميل جديد/);
  assert.match(ar, /جرّب إنشاء التقرير/);
  assert.match(ar, /\/assets\/companies-tools\.js/);
  const js = fs.readFileSync(path.join(__dirname, '../assets/companies-tools.js'), 'utf8');
  assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie/.test(js));
});

test('documented work classification, journey, trainer, FAQ 17', () => {
  for (const h of ['مشروع داخلي حي', '6 تموز 2025', 'شركة خبرة', '1100', 'جامعة الحدود الشمالية', 'ليس منتجاً طبياً معتمداً', 'ليست دراسة حالة'])
    assert.ok(ar.includes(h), h);
  assert.match(ar, /حدود الاستشارة المجانية بوضوح/);
  assert.match(ar, /من سيعمل مع فريقك؟/);
  assert.ok(ar.includes('+800') && ar.includes('~90') && ar.includes('~130'));
  assert.equal((ar.match(/faq-item/g) || []).length, 17);
  assert.equal((en.match(/faq-item/g) || []).length, 17);
  assert.ok(!/نضمن|ضمان نتائج|زيادة مبيعات مضمونة/.test(ar.replace('لا نقدّم ضمانات نتائج', '').replace('دون وعود نتائج مضمونة', '')));
});

test('no service prices anywhere on the page', () => {
  assert.ok(!/\$\s*\d|\d+\s*\$|\d+\s*(ريال|SAR|دولار)/.test(ar + en));
});

test('schema graph: Service, FAQPage, Breadcrumb, unified Person @id', () => {
  const m = ar.match(/application\/ld\+json">(.+?)<\/script>/);
  const schema = JSON.parse(m[1]);
  const types = schema['@graph'].map(x => x['@type']);
  assert.deepEqual(types.sort(), ['BreadcrumbList', 'FAQPage', 'Organization', 'Person', 'Service']);
  const person = schema['@graph'].find(x => x['@type'] === 'Person');
  const service = schema['@graph'].find(x => x['@type'] === 'Service');
  assert.equal(service.provider['@id'], person['@id']);
  const org = schema['@graph'].find(x => x['@type'] === 'Organization');
  assert.equal(org['@id'], 'https://www.manasadigital.com/#organization');
  assert.equal(person['@id'], 'https://www.manasadigital.com/#nawaf');
  assert.deepEqual(person.sameAs, org.sameAs);
  assert.ok(person.sameAs.includes('https://www.instagram.com/noaf.ai'));
  assert.ok(ar.includes('/services/ai-automation') && en.includes('/en/services/ai-automation'));
  assert.equal(schema['@graph'].find(x => x['@type'] === 'FAQPage').mainEntity.length, 17);
});

test('form: 8 services, required + optional fields, privacy, WA number', () => {
  const form = ar.slice(ar.indexOf('id="companies-form"'));
  assert.equal((form.match(/<option value=/g) || []).length, 8);
  for (const name of ['contact_name', 'organization_name', 'country', 'preferred_contact', 'phone', 'email', 'service_type', 'notes', 'employees', 'department', 'sector', 'preferred_time', 'systems', 'consent'])
    assert.ok(form.includes(`name="${name}"`), name);
  assert.match(form, /سياسة الخصوصية/);
  assert.ok((ar.match(/wa\.me\/963985323170/g) || []).length >= 6);
  const sectorJs = fs.readFileSync(path.join(__dirname, '../assets/sector-request.js'), 'utf8');
  assert.ok(sectorJs.includes('تم استلام طلبك بنجاح، وسنتواصل معك لتنسيق الخطوة التالية.'));
  assert.ok(sectorJs.includes("params.get('service')"));
});

test('institutes form unchanged in structure', () => {
  const ins = renderInstitutesPage({}, 'ar');
  assert.ok(ins.includes('id="b2b-form"'));
  assert.ok(ins.includes('name="batch_type"'));
  assert.ok(ins.includes('value="الذكاء الاصطناعي للمعلمين"'));
  assert.ok(!ins.includes('name="preferred_contact"'));
});

test('API: new services allowed, old kept, company guards, institutes intact', () => {
  for (const s of ['تدريب الموظفين والقيادات', 'الحل المتكامل: بناء النظام وتدريب الفريق', 'تدريب الموظفين', 'الذكاء الاصطناعي للمعلمين'])
    assert.ok(workshop.allowedServices.includes(s), s);
  const base = { contact_name: 'أحمد', organization_name: 'شركة الأفق', country: 'السعودية',
    service_type: 'تقارير ولوحات مؤشرات', email: 'a@b.com', preferred_contact: 'email', consent: true, sector: 'عقاري' };
  const rec = workshop.normalize(base);
  assert.equal(rec.sector, 'عقاري');
  assert.match(rec.notes, /قطاع الشركة: عقاري/);
  assert.throws(() => workshop.normalize({ ...base, country: '' }), /الدولة/);
  assert.throws(() => workshop.normalize({ ...base, consent: false }), /الموافقة/);
  assert.throws(() => workshop.normalize({ ...base, service_type: 'غير موجودة' }), /نوع الخدمة/);
  const ins = workshop.normalize({ contact_name: 'سارة', organization_name: 'معهد النور',
    service_type: 'الذكاء الاصطناعي للمعلمين', batch_type: 'دفعة داخلية', email: 'a@b.com', consent: true });
  assert.equal(ins.batch_type, 'دفعة داخلية');
});

test('article CTA by category, article text untouched', () => {
  const mk = (slug, title) => ({ type: 'article', slug, title, description: 'وصف', body: '## عنوان\nنص المقال الأصلي', date: '2026-12-15', path: '/blog/' + slug, faqs: [] });
  const company = detail(mk('ai-automation-where-to-start', 'أتمتة الأعمال بالذكاء الاصطناعي'), 'ar', []);
  assert.ok(company.includes('/companies?service='));
  assert.ok(company.includes('نص المقال الأصلي'));
  const individual = detail(mk('ai-lesson-plan', 'خطة درس'), 'ar', []);
  assert.ok(individual.includes('تصفّح الكورسات'));
});

test('internal links: two articles + institutes; readable without JS', () => {
  assert.ok(ar.includes('/blog/ai-team-training-program'));
  assert.ok(ar.includes('/blog/ai-automation-where-to-start'));
  assert.ok(ar.includes('href="/institutes"'));
  // المحتوى الأساسي في HTML نفسه لا يعتمد على JS
  assert.ok(ar.length > 40000);
});
