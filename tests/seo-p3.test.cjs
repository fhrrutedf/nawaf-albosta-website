/* SEO page-consolidation decisions approved 2026-12-18. No network. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const vercel = JSON.parse(read('vercel.json'));
const redirect = source => vercel.redirects.find(r => r.source === source);

test('legacy pages permanently redirect to their consolidated pages', () => {
  for (const source of ['/programs', '/programs/', '/programs.html']) {
    assert.deepEqual(redirect(source), { source, destination: '/institutes', permanent: true });
  }
  for (const source of ['/work-with-me', '/work-with-me/', '/work-with-me.html']) {
    assert.deepEqual(redirect(source), { source, destination: '/companies', permanent: true });
  }
  for (const source of ['/programs', '/programs/', '/work-with-me', '/work-with-me/']) {
    assert.ok(!vercel.rewrites.some(r => r.source === source), `${source} rewrite removed`);
  }
});

test('clean privacy and terms URLs permanently redirect to live pages', () => {
  for (const source of ['/privacy', '/privacy/']) {
    assert.deepEqual(redirect(source), { source, destination: '/privacy.html', permanent: true });
  }
  for (const source of ['/terms', '/terms/']) {
    assert.deepEqual(redirect(source), { source, destination: '/terms.html', permanent: true });
  }
});

test('sitemap excludes consolidated and campaign pages only', () => {
  const api = read('api/content-page.js');
  const sitemapBlock = api.slice(api.indexOf("if (kind === 'sitemap')"), api.indexOf("res.setHeader('Content-Type', 'text/html", api.indexOf("if (kind === 'sitemap')")));
  for (const excluded of ["'/programs'", "'/work-with-me'", "'/campaign/'", "'/campaign/article.html'"]) {
    assert.ok(!sitemapBlock.includes(excluded), `${excluded} excluded from sitemap`);
  }
  assert.ok(sitemapBlock.includes("'/privacy.html'"));
  assert.ok(sitemapBlock.includes("'/terms.html'"));
  const build = read('build-content.js');
  assert.ok(build.includes("'campaign/article.html', 'campaign/index.html'"), 'campaign pages still built/live');
});

test('internal links point at consolidated destinations', () => {
  assert.ok(read('links.html').includes('href="/institutes"'));
  assert.ok(!read('links.html').includes('href="/programs"'));
  assert.ok(read('index.html').includes('"/programs": "/institutes"'));
});
