/* node --test tests/seo-p2.test.cjs — remaining programmatic SEO/AEO items
   (2026-12-16): covers, EN article fields, /learn canonical, IndexNow, RSS,
   sitemap lastmod, campaign OG, alt/image caps, title/description ranges,
   /work-with-me numbers, meta descriptions. No network. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { detail, listing, withPaths, renderRssFeed } = require('../lib/content-render');
const { INDEXNOW_KEY, notifyIndexNow } = require('../lib/indexnow');
const entries = JSON.parse(read('learn/content.json'));
const articles = entries.filter(e => e.type === 'article');

test('all 8 articles have a cover wired to cover_image + og_image', () => {
  assert.equal(articles.length, 8);
  const covers = require('../lib/article-covers');
  for (const a of articles) {
    assert.match(a.cover_image, /^https:\/\/www\.manasadigital\.com\/assets\/article-cover-[a-z0-9-]+\.png$/, a.slug);
    assert.equal(a.og_image, a.cover_image, a.slug);
    assert.ok(a.cover_alt.length > 5, a.slug + ' cover_alt');
    const file = path.basename(a.cover_image);
    if (a.slug !== 'ai-team-training-program') {
      // generated covers ship base64 in lib/ and materialise at build time
      const png = Buffer.from(covers[file], 'base64');
      assert.deepEqual([...png.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47], file + ' is a PNG');
      assert.equal(png.readUInt32BE(16), 1200, file + ' width');
      assert.equal(png.readUInt32BE(20), 630, file + ' height');
      assert.ok(png.length < 120 * 1024, file + ' size cap');
    }
  }
  assert.ok(read('build-content.js').includes("require('./lib/article-covers')"), 'build materialises covers');
  // cover shows in the article page and as og:image
  const item = withPaths(entries, 'ar').find(e => e.slug === 'ai-lesson-plan');
  const html = detail(item, 'ar', withPaths(entries, 'ar'));
  assert.ok(html.includes(`property="og:image" content="${item.cover_image}"`), 'og:image is the cover');
  assert.ok(html.includes('property="og:image:width" content="1200"'), 'og dims');
  // vibe-coding og:image is served from a fresh JPEG filename because
  // WhatsApp/Facebook cached a broken preview for the original PNG URL
  const vibe = { ...item, slug: 'vibe-coding-honestly', path: '/blog/vibe-coding-honestly', cover_image: 'https://www.manasadigital.com/assets/article-cover-vibe-coding-honestly.png', og_image: 'https://www.manasadigital.com/assets/article-cover-vibe-coding-honestly.png' };
  const vibeHtml = detail(vibe, 'ar', withPaths(entries, 'ar'));
  assert.ok(vibeHtml.includes('property="og:image" content="https://www.manasadigital.com/assets/article-cover-vibe-coding-honestly-v2.jpg?v=2"'), 'vibe og:image fresh jpg');
  assert.ok(vibeHtml.includes('property="og:image:type" content="image/jpeg"'), 'vibe og type jpeg');
  assert.ok(vibeHtml.includes('property="og:image:width" content="1200"'), 'vibe og dims');
  const vibeJpg = Buffer.from(covers['article-cover-vibe-coding-honestly-v2.jpg'], 'base64');
  assert.deepEqual([...vibeJpg.subarray(0, 3)], [0xff, 0xd8, 0xff], 'vibe og file is JPEG');
  assert.ok(vibeJpg.length < 200 * 1024, 'vibe og size cap for WhatsApp');
  // Same-origin images use relative paths so staging does not hotlink production.
  const src = html.match(/<img [^>]*src="([^"]+)"/)[1];
  assert.equal(new URL(src, item.cover_image).href, item.cover_image, 'cover img in article');
  assert.ok(html.includes('width="1200" height="630"'), 'cover intrinsic size');
});

test('EN fields for all 8 articles; EN page renders with hreflang both ways', () => {
  for (const a of articles) {
    const en = a.en_data;
    for (const k of ['title', 'description', 'body', 'meta_title', 'meta_description'])
      assert.ok(en[k] && en[k].trim().length > 10, `${a.slug} en.${k}`);
    assert.ok(en.description.length >= 70 && en.description.length <= 160, a.slug + ' en desc range');
    assert.ok(!/[؀-ۿ]/.test(en.title), a.slug + ' en title is English');
  }
  for (const lang of ['ar','en']) {
    const list = withPaths(entries, lang);
    for (const item of list) {
      const page = detail(item, lang, list);
      for (const [code, prefix] of [['ar',''],['en','/en'],['x-default','']]) {
        assert.ok(page.includes(`hreflang="${code}" href="https://www.manasadigital.com${prefix}/blog/${item.slug}"`), item.slug + code);
      }
      assert.ok(page.includes(`rel="canonical" href="https://www.manasadigital.com${item.path}"`), item.slug);
    }
  }
  const enItems = withPaths(entries, 'en');
  assert.equal(enItems.length, 8, 'all 8 translated entries listed in EN');
  const enItem = enItems.find(e => e.slug === 'ai-automation-where-to-start');
  const enHtml = detail(enItem, 'en', enItems);
  assert.ok(enHtml.includes('<html lang="en"'), 'en html lang');
  assert.ok(enHtml.includes('rel="canonical" href="https://www.manasadigital.com/en/blog/ai-automation-where-to-start"'));
  assert.ok(enHtml.includes('hreflang="ar" href="https://www.manasadigital.com/blog/ai-automation-where-to-start"'));
  assert.ok(enHtml.includes('hreflang="en" href="https://www.manasadigital.com/en/blog/ai-automation-where-to-start"'));
  assert.ok(enHtml.includes('hreflang="x-default"'), 'x-default');
  const arItem = withPaths(entries, 'ar').find(e => e.slug === 'ai-automation-where-to-start');
  const arHtml = detail(arItem, 'ar', withPaths(entries, 'ar'));
  assert.ok(arHtml.includes('hreflang="en" href="https://www.manasadigital.com/en/blog/ai-automation-where-to-start"'), 'AR page links EN twin');
});

test('/learn guides canonicalise to /blog (redirect + canonical + sitemap)', () => {
  const v = JSON.parse(read('vercel.json'));
  const red = Object.fromEntries(v.redirects.map(r => [r.source, r]));
  assert.equal(red['/learn/:slug([a-z0-9-]+)'].destination, '/blog/:slug');
  assert.equal(red['/learn/:slug([a-z0-9-]+)'].permanent, true);
  const item = withPaths(entries, 'ar')[0];
  const html = detail(item, 'ar', []);
  assert.ok(html.includes(`rel="canonical" href="https://www.manasadigital.com/blog/${item.slug}"`), 'article canonical is /blog');
  assert.ok(!read('api/content-page.js').includes("'/learn"), 'sitemap source has no /learn URLs');
  assert.ok(!read('api/publish-content.js').includes('/learn/${slug}'), 'publish path is /blog');
});

test('IndexNow key file at root + best-effort notify on publish', async () => {
  assert.equal(read(`${INDEXNOW_KEY}.txt`).trim(), INDEXNOW_KEY);
  assert.ok(read('build-content.js').includes(`'${INDEXNOW_KEY}.txt'`), 'key file copied to dist root');
  const publish = read('api/publish-content.js');
  assert.ok(publish.includes('notifyIndexNow'), 'publish notifies IndexNow');
  assert.ok(publish.includes('indexNow'), 'outcome reported in response');
  // notify never throws, even when the endpoint is unreachable
  const failed = await notifyIndexNow(['https://www.manasadigital.com/blog/x'],
    async () => { throw new Error('down'); });
  assert.equal(failed.ok, false);
  let sent = null;
  const ok = await notifyIndexNow(['https://www.manasadigital.com/blog/x', 'https://evil.example/x'],
    async (url, opts) => { sent = { url, body: JSON.parse(opts.body) }; return { ok: true, status: 200 }; });
  assert.equal(ok.ok, true);
  assert.equal(sent.body.key, INDEXNOW_KEY);
  assert.deepEqual(sent.body.urlList, ['https://www.manasadigital.com/blog/x'], 'foreign URLs filtered');
});

test('RSS feed: dynamic items, discovery link, route', () => {
  const feed = renderRssFeed(entries);
  assert.ok(feed.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.equal((feed.match(/<item>/g) || []).length, 8);
  for (const a of articles) {
    assert.ok(feed.includes(`<link>https://www.manasadigital.com/blog/${a.slug}</link>`), a.slug);
    assert.ok(feed.includes('<pubDate>'), 'pubDate present');
  }
  assert.ok(read('api/content-page.js').includes("kind === 'feed'"), 'feed handler');
  const v = JSON.parse(read('vercel.json'));
  assert.ok(v.rewrites.some(r => r.source === '/feed.xml' && r.destination.includes('kind=feed')), '/feed.xml routed');
  assert.ok(listing([], 'ar').includes('type="application/rss+xml"'), 'discovery in dynamic head');
  for (const f of ['index.html', 'about.html', 'campaign/index.html'])
    assert.ok(read(f).includes('/feed.xml'), f + ' discovery link');
});

test('sitemap: per-page lastmod, winner index only', () => {
  const src = read('api/content-page.js');
  assert.ok(src.includes('staticLastmod'), 'per-page lastmod map');
  assert.ok(!src.includes('siteLastmod'), 'no single shared lastmod');
  assert.ok(src.includes("'/blog': '"), '/blog listed with its own date');
});

test('campaign pages: canonical + full OG (T-11)', () => {
  for (const [f, url] of [['campaign/index.html', 'https://www.manasadigital.com/campaign/'],
                          ['campaign/article.html', 'https://www.manasadigital.com/campaign/article.html']]) {
    const html = read(f);
    assert.ok(html.includes(`rel="canonical" href="${url}"`), f + ' canonical');
    for (const p of ['og:type', 'og:title', 'og:description', 'og:image', 'og:url', 'og:locale'])
      assert.ok(html.includes(`property="${p}"`), `${f} ${p}`);
    assert.ok(html.includes('name="twitter:card"'), f + ' twitter card');
  }
  // OG completed on the pages that only had og:url
  for (const f of ['contact.html', 'privacy.html', 'terms.html', 'programs.html',
                   'tracks/marketers.html', 'work-with-me.html']) {
    const html = read(f);
    for (const p of ['og:title', 'og:description', 'og:image'])
      assert.ok(html.includes(`property="${p}"`), `${f} ${p}`);
  }
});

test('alt text complete; no oversized image references (T-13)', () => {
  for (const f of ['works.html', 'en/works.html', 'index.html', 'about.html', 'en/about.html']) {
    const imgs = read(f).match(/<img[^>]*>/g) || [];
    for (const img of imgs) assert.match(img, /alt="[^"]+"/, `${f}: ${img.slice(0, 80)}`);
  }
  for (const f of ['index.html', 'works.html', 'about.html', 'lib/content-render.js'])
    assert.ok(!read(f).includes('w=3840'), f + ' no 3840w images');
  assert.ok(!read('about.html').includes('nawaf-portrait.jpg'), 'about portrait is webp');
  assert.ok(!read('en/about.html').includes('nawaf-portrait.jpg'), 'en about portrait is webp');
});

test('static titles <= 60 and descriptions within 70-160 (T-12)', () => {
  const files = ['index.html', 'about.html', 'works.html', 'contact.html', 'links.html',
    'privacy.html', 'programs.html', 'terms.html', 'work-with-me.html', 'homs.html',
    'campaign/index.html', 'campaign/article.html', 'courses/ai-for-teachers.html',
    'tracks/marketers.html', 'en/index.html', 'en/about.html', 'en/works.html',
    'services/ai-automation.html', 'en/services/ai-automation.html'];
  for (const f of files) {
    const head = read(f).split('</head>')[0];
    const title = head.match(/<title>(.*?)<\/title>/s)[1].trim();
    const desc = head.match(/<meta name="description" content="(.*?)"/s)[1];
    assert.ok(title.length <= 60, `${f} title ${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 160, `${f} desc ${desc.length}`);
  }
  // article meta titles/descriptions in range too
  for (const a of articles) {
    assert.ok(a.meta_title.length <= 60, a.slug + ' meta_title ' + a.meta_title.length);
    assert.ok(a.meta_description.length >= 70 && a.meta_description.length <= 160,
      a.slug + ' meta_description ' + a.meta_description.length);
  }
});

test('/work-with-me shows approved numbers only (T-10)', () => {
  const html = read('work-with-me.html');
  assert.ok(!html.includes('+500'), 'old +500 gone');
  for (const n of ['+800', '~90', '~130']) assert.ok(html.includes(n), n);
});

test('meta descriptions sufficient for programs/marketers/courses/en (T-09)', () => {
  for (const f of ['programs.html', 'tracks/marketers.html', 'en/index.html']) {
    const desc = read(f).match(/<meta name="description" content="(.*?)"/s)[1];
    assert.ok(desc.length >= 110, `${f} desc ${desc.length}`);
  }
  const src = read('api/content-page.js');
  assert.ok(src.includes('كورسات عملية مسجلة بالعربية'), '/courses AR description');
  assert.ok(src.includes('Practical recorded AI courses in Arabic'), '/courses EN description');
});

test('Supabase rows are enriched from bundled covers/EN when fields are empty', () => {
  const src = read('api/content-page.js');
  assert.ok(src.includes('enrichFromFallback(fromDb)'), 'enrichment applied to DB rows');
  assert.ok(src.includes("'cover_image'"), 'cover filled when empty');
  const publish = read('api/publish-content.js');
  assert.ok(publish.includes('Preserve code-shipped enrichment'), 'admin edit cannot wipe bundled cover/EN');
});
