// P0 regression tests: Supabase-outage fallback, article body rendering
// (internal links / lists / H3), duplicate cover field, fallback sync.
// Run: node tests/content-p0.test.cjs
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const { renderArticleBody } = require(path.join(root, 'lib/content-render'));
const fallback = require(path.join(root, 'learn/content.json'));

// --- renderArticleBody: new syntax ---
{
  const body = [
    'مقدمة فيها **عريض** ورابط [داخلي](/blog/ai-lesson-plan) و[خارجي](https://example.com/x).',
    '',
    '## عنوان فرعي',
    '### عنوان أصغر',
    '- بند أول',
    '- بند ثانٍ مع [رابط](/companies)',
    '',
    '1. خطوة أولى',
    '2. خطوة ثانية',
    '',
    'فقرة أخيرة.'
  ].join('\n');
  const { html, toc } = renderArticleBody(body);
  assert.match(html, /<strong>عريض<\/strong>/);
  assert.match(html, /<a href="\/blog\/ai-lesson-plan">داخلي<\/a>/);
  assert.match(html, /<a href="https:\/\/example\.com\/x" target="_blank" rel="noopener noreferrer">خارجي<\/a>/);
  assert.match(html, /<h2 id="sec-1">عنوان فرعي<\/h2>/);
  assert.match(html, /<h3 id="sec-1-1">عنوان أصغر<\/h3>/);
  assert.match(html, /<ul><li>بند أول<\/li><li>بند ثانٍ مع <a href="\/companies">رابط<\/a><\/li><\/ul>/);
  assert.match(html, /<ol><li>خطوة أولى<\/li><li>خطوة ثانية<\/li><\/ol>/);
  assert.deepStrictEqual(toc, [{ id: 'sec-1', heading: 'عنوان فرعي', level: 2 }, { id: 'sec-1-1', heading: 'عنوان أصغر', level: 3 }]);
}

// --- renderArticleBody: safety + backward compatibility ---
{
  const { html } = renderArticleBody('نص <script>alert(1)</script> و[شرير](javascript:alert(1)) و[مزدوج](//evil.example/x)');
  assert.ok(!html.includes('<script>'), 'raw HTML must stay escaped');
  assert.ok(!html.includes('href="javascript:'), 'javascript: links must not become anchors');
  assert.ok(!html.includes('href="//evil.example'), 'protocol-relative links must not become anchors');

  // Plain legacy body (paragraphs + ##) renders as before.
  const legacy = renderArticleBody('فقرة أولى\nسطر ثانٍ\n\n## قسم\nنص القسم');
  assert.strictEqual(legacy.html, '<p>فقرة أولى<br>سطر ثانٍ</p>\n<h2 id="sec-1">قسم</h2>\n<p>نص القسم</p>');
}

// --- Fallback bundle: synced with the 8 live articles ---
{
  assert.strictEqual(fallback.length, 8, 'fallback must hold the 8 live entries');
  const slugs = fallback.map(e => e.slug);
  for (const slug of ['ai-automation-where-to-start', 'ai-team-training-program', 'ai-lesson-plan',
    'ai-lesson-prep-workflow', 'ai-printable-exams', 'ai-teacher-common-mistakes', 'ai-lesson-slides']) {
    assert.ok(slugs.includes(slug), `fallback missing ${slug}`);
  }
  for (const e of fallback) {
    assert.ok(e.title && e.body && e.date, `${e.slug} needs title/body/date`);
    assert.ok(!('path' in e), 'fallback entries carry no computed path');
  }
}

// --- Admin dashboard: exactly one cover field, relative paths allowed ---
{
  const dash = fs.readFileSync(path.join(root, 'lib/admin-dashboard.html'), 'utf8');
  assert.strictEqual((dash.match(/name="cover_image"/g) || []).length, 1, 'duplicate cover_image field');
  assert.strictEqual((dash.match(/id="fCover"/g) || []).length, 1, 'duplicate fCover id');
  assert.ok(!/<input id="fCover"[^>]*type="url"/.test(dash), 'cover field must accept /assets/ paths (not type=url)');
}

// --- Supabase outage: blog / sitemap / llms.txt serve the fallback, not 503 ---
async function outageTest() {
  process.env.SUPABASE_URL = 'http://127.0.0.1:9'; // nothing listening: fetch fails fast
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-key';
  delete require.cache[require.resolve(path.join(root, 'api/content-page'))];
  delete require.cache[require.resolve(path.join(root, 'lib/supabase'))];
  const handler = require(path.join(root, 'api/content-page'));

  const call = async query => {
    const res = {
      headers: {}, statusCode: null, body: null,
      setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.statusCode = code; return this; },
      send(body) { this.body = body; return this; },
      json(body) { this.body = body; return this; },
      end() { return this; }
    };
    await handler({ method: 'GET', query }, res);
    return res;
  };

  const blog = await call({ kind: 'listing' });
  assert.strictEqual(blog.statusCode, 200, 'blog listing must not 503 on Supabase outage');
  assert.strictEqual(blog.headers['X-Content-Source'], 'fallback');
  assert.ok(blog.body.includes('ai-automation-where-to-start') || blog.body.includes('/blog/'), 'listing renders fallback articles');

  const article = await call({ kind: 'detail', slug: 'ai-automation-where-to-start' });
  assert.strictEqual(article.statusCode, 200, 'article page must not 503 on Supabase outage');
  assert.ok(article.body.includes('<h1>'), 'article renders from fallback');

  const sitemap = await call({ kind: 'sitemap' });
  assert.strictEqual(sitemap.statusCode, 200, 'sitemap must not 503 on Supabase outage');
  for (const e of fallback) assert.ok(sitemap.body.includes(`/blog/${e.slug}`), `sitemap missing ${e.slug}`);
  assert.strictEqual((sitemap.body.match(/<url>/g) || []).length, 30 + 8 + 8, 'sitemap = 30 static + 8 AR + 8 EN');

  const llms = await call({ kind: 'llms' });
  assert.strictEqual(llms.statusCode, 200, 'llms.txt must not 503 on Supabase outage');
  assert.ok(llms.body.includes('/blog/ai-automation-where-to-start'), 'llms lists fallback articles');

  const json = await call({ kind: 'json' });
  assert.strictEqual(json.statusCode, 200);
  assert.strictEqual(json.body.source, 'fallback');
  assert.strictEqual(json.body.entries.length, 8);

  const missing = await call({ kind: 'detail', slug: 'no-such-article' });
  assert.strictEqual(missing.statusCode, 404, 'unknown slug stays 404, not masked by fallback');
}

outageTest()
  .then(() => console.log('content-p0: all tests passed'))
  .catch(err => { console.error(err); process.exit(1); });
