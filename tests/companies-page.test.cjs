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
  assert.match(ar, /تدريب الذكاء الاصطناعي وأتمتة أعمال شركتك/);
  assert.match(ar, /اطلب استشارة تعريفية/);
  assert.match(ar, /شاهد أمثلة تطبيقية/);
  assert.match(ar, /استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب/);
  assert.match(en, /Train your team on AI and automate/);
  assert.match(en, /rel="canonical" href="https:\/\/www\.manasadigital\.com\/en\/companies"/);
});

test('problems, services, comparison, sectors counts', () => {
  const matrix = ar.split('id="services"')[1].split('</section>')[0];
  assert.match(matrix, /خدمات بحسب الحاجة/);
  assert.equal(matrix.match(/<summary/g).length, 6);
  for (const model of ['A','B','C']) {
    assert.ok(ar.includes(`href="#request" data-model="${model}"`));
    assert.ok(new RegExp(`<option data-model="${model}"[ >]`).test(ar), model);
  }
  for (const h of ['تدريب الفريق','أتمتة عملية محددة','الحل المتكامل','وكلاء الذكاء الاصطناعي','ربط الأنظمة والبيانات','استشارات التحول']) assert.ok(ar.includes(h), h);
  assert.ok(!/المسار [١٢٣]|Track [123]|الأكثر مبيعاً/.test(ar + en));
  for (const row of ['المخرج:','البداية:','المتابعة']) assert.ok(ar.includes(row), row); // المقارنة دُمجت في البطاقات (دوت C04)
  for (const sector of ['real-estate','ecommerce']) assert.ok(ar.includes('/industries/' + sector));
  assert.equal(en.match(/<tr><th scope="row">/g).length, 11);
  assert.equal(en.match(/role="tab"/g).length, 5);
});

test('integrated solution follows agreed scope and measurement plan, AR and EN', () => {
  const card = ar.split('class="card featured"')[1].split('</section>')[0];
  for (const step of ['تشخيص الاحتياج','أتمتة عملية ذات أولوية بأنظمتكم الحالية','قياس الأثر وفق نطاق']) assert.ok(card.includes(step), step);
  assert.match(ar, /دون اشتراط نظام جديد/);
  assert.match(en, /Follow-up and measurement as agreed/);
  assert.doesNotMatch(ar + en, /متابعة التطبيق لمدة شهر|قياس النتائج بعد 30 يوماً|Implementation follow-up for one month|Measuring results after 30 days/i);
});

test('demos labelled, local-only, reset + similar-solution CTA', () => {
  const demo = ar.split('id="demo"')[1].split('</section>')[0];
  assert.match(demo, /أمثلة توضيحية ببيانات افتراضية/);
  assert.match(demo, /أريد حلاً مشابهاً لشركتي/);
  assert.match(demo, /إعادة ضبط النموذج/);
  for (let i=0; i<4; i++) {
    assert.ok(demo.includes(`coTab(${i},this)`));
    assert.ok(demo.includes(`id="d${i}"`));
  }
  const local = ar.split('const saleStage=')[1].split('const form=')[0];
  assert.match(local, /saleStage.selectedIndex=0/);
  assert.match(en, /companies-tools[.]js/);
  const js = fs.readFileSync(path.join(__dirname, '../assets/companies-tools.js'), 'utf8');
  assert.ok(!/fetch[(]|XMLHttpRequest|localStorage|sessionStorage|document[.]cookie/.test(js+local));
});

test('documented work classification, journey, trainer, FAQ 15', () => {
  for (const h of ['أعمال موثقة','6 تموز 2025','Pulse Ring','مشروع فريق','من التشخيص إلى التسليم','تعرف على من يقود Manasa Digital','لا يضمن','التشخيص الفني التفصيلي','+800','~90','~130']) assert.ok(ar.includes(h),h);
  assert.ok(ar.includes('href="/works"'));
  assert.equal((ar.match(/faq-item/g) || []).length, 15);
  assert.equal((en.match(/faq-item/g) || []).length, 15);
  assert.ok(!/نضمن|ضمان نتائج|زيادة مبيعات مضمونة/.test(ar.replace('لا نقدّم ضمانات نتائج', '').replace('دون وعود نتائج مضمونة', '')));
});

test('no service prices anywhere on the page', () => {
  assert.ok(!/\$\s*\d|\d+\s*\$|\d+\s*(ريال|SAR|دولار)/.test(ar + en));
});

test('schema graph: Service provider Organization, founder Person, sameAs on Person only', () => {
  const m = ar.match(/application\/ld\+json">(.+?)<\/script>/);
  const schema = JSON.parse(m[1]);
  const types = schema['@graph'].map(x => x['@type']);
  assert.deepEqual(types.sort(), ['BreadcrumbList', 'FAQPage', 'Organization', 'Person', 'Service']);
  const person = schema['@graph'].find(x => x['@type'] === 'Person');
  const service = schema['@graph'].find(x => x['@type'] === 'Service');
  assert.equal(service.provider['@id'], 'https://www.manasadigital.com/#organization');
  const org = schema['@graph'].find(x => x['@type'] === 'Organization');
  assert.equal(org['@id'], 'https://www.manasadigital.com/#organization');
  assert.equal(person['@id'], 'https://www.manasadigital.com/#nawaf');
  assert.equal(org.sameAs, undefined); // الحسابات الشخصية على المؤسس فقط (دوت B01)
  assert.ok(person.sameAs.includes('https://www.instagram.com/noaf.ai'));
  assert.ok(ar.includes('/services/ai-automation') && en.includes('/en/services/ai-automation'));
  assert.equal(schema['@graph'].find(x => x['@type'] === 'FAQPage').mainEntity.length, 15);
});

test('form: 8 services, required + optional fields, privacy, WA number', () => {
  const form = ar.match(/<form id="f"[^>]*>[\s\S]*?<\/form>/)[0];
  assert.match(form,/action="\/api\/workshop-request"/);
  const services = form.split('id="svc">')[1].split('</select>')[0];
  const values = Array.from(services.matchAll(/<option([^>]*)>([^<]+)</g), m=>{const v=m[1].match(/value="([^"]+)"/);return v?v[1]:m[2]}); // التسمية للعرض، value لعقد API
  assert.equal(new Set(values).size, 8);
  for (const value of values) assert.ok(workshop.allowedServices.includes(value), value);
  for (const name of ['contact_name','organization_name','country','preferred_contact','phone','email','service_type','notes','sector','consent','marketing_consent','website']) assert.ok(form.includes(`name="${name}"`),name);
  for (const name of ['employees','department','preferred_time','systems']) assert.ok(en.includes(`name="${name}"`), name);
  assert.match(form,/سياسة الخصوصية/);
  for (const page of [ar,en]) {
    const links = page.match(/https:\/\/wa[.]me\/\d+/g);
    assert.ok(links.length && links.every(x=>x.endsWith('/963985323170')));
  }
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
