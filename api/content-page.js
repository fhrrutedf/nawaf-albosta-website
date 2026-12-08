const fallback = require('../learn/content.json');
const { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderInstitutesPage, renderCompaniesPage } = require('../lib/content-render');
const { supabaseFetch, getConfig } = require('../lib/supabase');

const { englishPage } = require('../lib/english-page');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const publicFiles = {
  "teacher-course": "courses/ai-for-teachers.html",
  "campaign": "campaign/index.html",
  "campaign-article": "campaign/article.html",
  "marketers": "tracks/marketers.html",
  "programs": "programs.html",
  "links": "links.html",
  "work-with-me": "work-with-me.html",
  "contact": "contact.html",
  "privacy": "privacy.html",
  "terms": "terms.html",
  "payment-success": "payment-success.html"
};

async function sendPage(res, html, lang) {
  if (lang !== 'en') return res.status(200).send(html);
  try {
    return res.status(200).send(await englishPage(html));
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '60');
    return res.status(503).send('English translation is temporarily unavailable. Please try again later.');
  }
}

async function readB2BConfig() {
  try {
    const res = await supabaseFetch('site_settings?select=value&key=eq.b2b_config', { timeoutMs: 3000, useSecret: true });
    if (res.ok && Array.isArray(res.data) && res.data[0]?.value) return res.data[0].value;
  } catch {}
  return {};
}

async function readFromSupabase() {
  try {
    const res = await supabaseFetch(
      'contents?select=type,slug,title,description,body,link,cover_image,cover_alt,og_image,meta_title,meta_description,tldr,faqs,price,course_data,en_data,published_at,updated_at&is_published=eq.true&order=published_at.desc,id.desc',
      { timeoutMs: 3500 }
    );
    if (!res.ok || !Array.isArray(res.data)) return null;
    return res.data.map(row => ({
      type: row.type,
      slug: row.slug,
      title: row.title,
      description: row.description,
      body: row.body,
      link: row.link || '',
      cover_image: row.cover_image || '',
      cover_alt: row.cover_alt || '',
      og_image: row.og_image || '',
      meta_title: row.meta_title || '',
      meta_description: row.meta_description || '',
      tldr: row.tldr || '',
      faqs: Array.isArray(row.faqs) ? row.faqs : [],
      price: row.price || '',
      course_data: row.course_data && typeof row.course_data === 'object' ? row.course_data : {},
      en_data: row.en_data && typeof row.en_data === 'object' ? row.en_data : {},
      date: row.published_at || '',
      updated_at: row.updated_at ? String(row.updated_at).slice(0, 10) : (row.published_at || '')
    }));
  } catch {
    return null;
  }
}

async function readPublished() {
  const fromDb = await readFromSupabase();
  if (fromDb) return { entries: fromDb, fresh: true, source: 'supabase' };

  const configured = Boolean(getConfig().url);
  return { entries: configured ? [] : fallback, fresh: !configured, source: configured ? 'unavailable' : 'bundled' };
}

module.exports = async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  const { kind, slug } = req.query;
  const lang = req.query.lang === 'en' ? 'en' : 'ar';
  if (kind === 'static' && lang === 'en') {
    const id = req.query.page;
    if (typeof id !== 'string' || !Object.hasOwn(publicFiles, id)) return res.status(404).end();
    const file = publicFiles[id];
    let html = await readFile(join(process.cwd(), file), 'utf8');
    html = html.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">');
    if (file.startsWith('campaign/')) html = html.replace('href="style.css"', 'href="/campaign/style.css"').replace('src="lead.js"', 'src="/campaign/lead.js"').replace('href="./?utm_source=article"', 'href="/en/campaign/?utm_source=article"').replace('href="article.html"', 'href="/en/campaign/article"');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    return sendPage(res, html, lang);
  }
  const needsContent = !['institutes', 'companies'].includes(kind);
  const content = needsContent ? await readPublished() : { entries: [], fresh: true };
  if (!content.fresh) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).send('Content is temporarily unavailable.');
  }
  const entries = withPaths(content.entries, lang);

  if (kind === 'json') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).json({ ok: true, fresh: content.fresh, source: content.source, entries });
  }

  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');

  if (kind === 'llms') {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    return res.status(200).send(renderLlmsTxt(withPaths(content.entries, 'ar')));
  }

  if (kind === 'institutes') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const b2bConfig = await readB2BConfig();
    return sendPage(res, renderInstitutesPage(b2bConfig, lang), lang);
  }

  if (kind === 'companies') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const b2bConfig = await readB2BConfig();
    const gcc = new Set(['SA', 'AE', 'QA', 'KW', 'BH', 'OM']);
    const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
    const cookieHeader = String(req.headers.cookie || '');
    const prefMatch = cookieHeader.match(/(?:^|;\s*)nawaf_lang_pref=(ar|en)/);
    let compLang = req.query.lang === 'en' ? 'en' : prefMatch ? prefMatch[1] : (gcc.has(country) && process.env.DEEPL_API_KEY ? 'en' : 'ar');
    return sendPage(res, renderCompaniesPage(b2bConfig, compLang), compLang);
  }

  if (kind === 'sitemap') {
    const arStatic = ['/', '/institutes', '/companies', '/about', '/work-with-me', '/contact', '/programs', '/links/', '/learn/', '/courses/', '/courses/ai-for-teachers', '/tracks/marketers', '/campaign/', '/campaign/article.html', '/privacy.html', '/terms.html'];
    const enStatic = ['/en', '/en/institutes', '/en/companies', '/en/about', '/en/blog', '/en/courses'];
    const staticXml = [...arStatic, ...enStatic].map(path => `<url><loc>${origin}${path}</loc></url>`);
    const arEntries = withPaths(content.entries, 'ar');
    const enEntries = withPaths(content.entries, 'en');
    const staticPaths = new Set([...arStatic, ...enStatic]);
    const dynamicXml = [...arEntries, ...enEntries].filter(item => item.slug !== 'ai-for-teachers' && !staticPaths.has(item.path)).map(item => {
      const modified = item.updated_at || item.date;
      return `<url><loc>${origin}${item.path}</loc>${/^\d{4}-\d{2}-\d{2}$/.test(modified) ? `<lastmod>${modified}</lastmod>` : ''}</url>`;
    });
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      [...staticXml, ...dynamicXml].join('') + '</urlset>');
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (kind === 'courses') {
    const title = lang === 'en' ? 'Courses' : 'الكورسات';
    const desc = lang === 'en' ? 'Practical AI courses by Nawaf Albosta.' : 'كورسات نواف البوسطة في الذكاء الاصطناعي.';
    const path = lang === 'en' ? '/en/courses' : '/courses/';
    return sendPage(res, page(title, desc, path, cards(entries, 'course', lang), null, false, '', lang), lang);
  }
  if (kind === 'listing') return sendPage(res, listing(entries, lang), lang);
  if (kind === 'detail' && typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    const article = entries.find(item => item.slug === slug);
    if (article) return sendPage(res, detail(article, lang), lang);
    if (lang === 'en' && withPaths(content.entries).some(item => item.slug === slug)) {
      res.setHeader('Location', withPaths(content.entries).find(item => item.slug === slug).path);
      return res.status(302).end();
    }
  }
  return res.status(404).send(lang === 'en' ? 'Content not found.' : 'المادة غير موجودة.');
};
