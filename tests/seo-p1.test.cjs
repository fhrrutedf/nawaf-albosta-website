/* node --test tests/seo-p1.test.cjs — P1 pages/SEO fixes (2026-12-16). No network. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { renderCompaniesPage, renderInstitutesPage, listing, detail } = require('../lib/content-render');

const SAME_AS = ['https://www.instagram.com/noaf.ai', 'https://www.facebook.com/noafai',
  'https://www.linkedin.com/in/noaf-albostaa-47691b425/', 'https://x.com/noaf_ai'];
const graphOf = html => JSON.parse(html.match(/application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
const assertEntity = html => {
  const g = graphOf(html);
  const org = g.find(x => x['@type'] === 'Organization');
  const person = g.find(x => x['@type'] === 'Person');
  assert.ok(org && person, 'Organization + Person present');
  assert.equal(org['@id'], 'https://www.manasadigital.com/#organization');
  assert.equal(person['@id'], 'https://www.manasadigital.com/#nawaf');
  assert.deepEqual(org.sameAs, SAME_AS);
  assert.deepEqual(person.sameAs, SAME_AS);
  assert.equal(person.worksFor['@id'], org['@id']);
  assert.equal(org.founder['@id'], person['@id']);
};

test('/blog is the single article index: /learn redirects, templates link /blog', () => {
  const v = JSON.parse(read('vercel.json'));
  const red = Object.fromEntries(v.redirects.map(r => [r.source, r]));
  for (const [src, dst] of [['/learn', '/blog'], ['/learn/', '/blog'], ['/en/learn', '/en/blog'], ['/en/learn/', '/en/blog'],
    ['/learn/:slug([a-z0-9-]+)', '/blog/:slug'], ['/en/learn/:slug([a-z0-9-]+)', '/en/blog/:slug']]) {
    assert.equal(red[src]?.destination, dst, src);
    assert.equal(red[src]?.permanent, true, src);
  }
  assert.ok(!v.rewrites.some(r => ['/learn', '/learn/', '/en/learn'].includes(r.source)), 'no /learn listing rewrite');
  for (const f of ['index.html', 'about.html', 'homs.html', 'works.html', 'lib/site-header.js'])
    assert.ok(!read(f).includes('href="/learn'), f);
  assert.ok(listing([], 'ar').includes('rel="canonical" href="https://www.manasadigital.com/blog"'));
  assert.ok(listing([], 'ar').includes('<h1>المقالات والأدلة</h1>'));
});

test('homepage meta covers companies, institutes and individuals', () => {
  const home = read('index.html');
  const desc = home.match(/<meta name="description" content="([^"]+)"/)[1];
  for (const w of ['الشركات', 'المعاهد', 'الأفراد']) assert.ok(desc.includes(w), w);
  assert.ok(home.includes(`property="og:description" content="${desc}"`));
  assert.ok(home.includes(`name="twitter:description" content="${desc}"`));
  assert.ok(home.includes('/services/ai-automation'));
  assertEntity(home);
});

test('Organization + Person sameAs consistent on key pages', () => {
  for (const f of ['about.html', 'en/about.html', 'en/index.html', 'homs.html',
    'services/ai-automation.html', 'en/services/ai-automation.html']) assertEntity(read(f));
  assertEntity(renderCompaniesPage({}, 'ar'));
  assertEntity(renderCompaniesPage({}, 'en'));
  assertEntity(renderInstitutesPage({}, 'ar'));
  assertEntity(listing([], 'ar'));
});

test('visible H1 on core pages', () => {
  for (const f of ['index.html', 'about.html', 'homs.html', 'works.html', 'en/index.html', 'en/about.html',
    'services/ai-automation.html', 'en/services/ai-automation.html']) {
    assert.equal((read(f).match(/<h1[ >]/g) || []).length, 1, f);
  }
  assert.ok(renderCompaniesPage({}, 'ar').includes('<h1>درّب فريقك'));
  assert.ok(renderCompaniesPage({}, 'en').includes('<h1>Train your team'));
  assert.ok(renderInstitutesPage({}, 'ar').includes('<h1>'));
});

test('automation service page: CTA, WhatsApp, no prices, no claims', () => {
  for (const [f, cta] of [['services/ai-automation.html', 'استشارة مجانية 30 دقيقة'],
    ['en/services/ai-automation.html', 'free 30-minute consultation']]) {
    const html = read(f);
    assert.ok(html.includes(cta), f);
    assert.ok(/wa\.me\/963985323170\?text=/.test(html), f + ' prefilled WhatsApp');
    assert.ok(html.includes('+963 985 323 170'), f);
    assert.ok(!/\$\s*\d|\d+\s*\$|\d+\s*(ريال|SAR|دولار)/.test(html), f + ' no prices');
    assert.ok(!/الأفضل|الأول في|الأولى في|نضمن|ضمان نتائج/.test(html), f + ' no superlatives/guarantees');
    assert.ok(html.includes('+800') && html.includes('~90') && html.includes('~130'), f + ' approved numbers');
    const types = graphOf(html).map(x => x['@type']);
    for (const t of ['Service', 'FAQPage', 'BreadcrumbList']) assert.ok(types.includes(t), f + ' ' + t);
  }
  // linked from home, companies and automation articles
  assert.ok(read('index.html').includes('href="/services/ai-automation"'));
  assert.ok(renderCompaniesPage({}, 'ar').includes('href="/services/ai-automation"'));
  const art = detail({ type: 'article', slug: 'ai-automation-where-to-start', title: 'أتمتة الأعمال بالذكاء الاصطناعي',
    description: 'x', body: '## بداية\nنص', date: '2026-12-15', path: '/blog/ai-automation-where-to-start' }, 'ar', []);
  assert.ok(art.includes('href="/services/ai-automation"'), 'article CTA links service');
});

test('/homs strengthened with documented work and internal paths', () => {
  const homs = read('homs.html');
  for (const s of ['حاضنة تقانة المعلومات والاتصالات', '6 تموز 2025', 'مركز سواعد', 'جامعة حمص',
    'الجمعية الخيرية للمعلوماتية واللغات', '+800', '~90', '~130'])
    assert.ok(homs.includes(s), s);
  for (const href of ['/institutes', '/companies', '/services/ai-automation', '/courses/ai-for-teachers', '/blog', '/about'])
    assert.ok(homs.includes(`href="${href}"`), href);
  const faq = graphOf(homs).find(x => x['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 5);
  for (const q of faq.mainEntity) assert.ok(homs.includes(q.name), 'visible FAQ matches schema: ' + q.name);
  assert.ok(!/الأفضل|الأول في|الأولى في/.test(homs));
});

test('service page routed, built and in sitemap source', () => {
  const v = JSON.parse(read('vercel.json'));
  assert.ok(v.rewrites.some(r => r.source === '/services/ai-automation' && r.destination === '/services/ai-automation.html'));
  assert.ok(v.rewrites.some(r => r.source === '/en/services/ai-automation'));
  assert.ok(read('build-content.js').includes("'services/ai-automation.html'"));
  assert.ok(read('api/content-page.js').includes("'/services/ai-automation'"));
  assert.ok(read('api/content-page.js').includes("'/en/services/ai-automation'"));
});
