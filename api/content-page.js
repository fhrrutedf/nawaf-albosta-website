const fallback = require('../learn/content.json');
const { detail, listing, withPaths, cards, page, origin } = require('../lib/content-render');
const source = 'https://api.github.com/repos/fhrrutedf/nawaf-albosta-website/contents/learn/content.json';

async function readPublished() {
  const token = process.env.CONTENT_GITHUB_TOKEN;
  const ref = process.env.CONTENT_BRANCH || 'main';
  try {
    const response = await fetch(source + '?ref=' + encodeURIComponent(ref), {
      headers: { Accept: 'application/vnd.github.raw+json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      signal: AbortSignal.timeout(3500)
    });
    if (!response.ok) return { entries: fallback, fresh: false };
    const entries = await response.json();
    if (!Array.isArray(entries)) return { entries: fallback, fresh: false };
    return { entries, fresh: true };
  } catch {
    return { entries: fallback, fresh: false };
  }
}

module.exports = async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  const { kind, slug } = req.query;
  const content = await readPublished();
  const entries = withPaths(content.entries);

  if (kind === 'json') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).json({ ok: true, fresh: content.fresh, entries });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
  if (kind === 'sitemap') {
    const urls = ['/', '/learn/', '/courses/', '/campaign/', '/campaign/article.html', ...entries.map(item => item.path)];
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map(path => '<url><loc>' + origin + path + '</loc></url>').join('') + '</urlset>');
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (kind === 'courses') return res.status(200).send(page('الكورسات', 'كورسات نواف البوسطة في الذكاء الاصطناعي.', '/courses/', cards(entries, 'course')));
  if (kind === 'listing') return res.status(200).send(listing(entries));
  if (kind === 'detail' && typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    const article = entries.find(item => item.slug === slug);
    if (article) return res.status(200).send(detail(article));
    if (!content.fresh) return res.status(503).send('تعذّر التحقق من المقال حالياً. حاول مرة أخرى.');
  }
  return res.status(404).send('المادة غير موجودة.');
};
