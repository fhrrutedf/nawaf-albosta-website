const fallback = require('../learn/content.json');
const { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderInstitutesPage, renderCompaniesPage } = require('../lib/content-render');
const { supabaseFetch, getConfig } = require('../lib/supabase');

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
    return res.status(200).send(renderInstitutesPage(b2bConfig, lang));
  }

  if (kind === 'companies') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const b2bConfig = await readB2BConfig();
    const gcc = new Set(['SA', 'AE', 'QA', 'KW', 'BH', 'OM']);
    const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
    const cookieHeader = String(req.headers.cookie || '');
    const prefMatch = cookieHeader.match(/(?:^|;\s*)nawaf_lang_pref=(ar|en)/);
    let compLang = req.query.lang === 'en' ? 'en' : prefMatch ? prefMatch[1] : (gcc.has(country) ? 'en' : 'ar');
    return res.status(200).send(renderCompaniesPage(b2bConfig, compLang));
  }

  if (kind === 'sitemap') {
    const arStatic = ['/', '/institutes', '/companies', '/about', '/work-with-me', '/contact', '/programs', '/links/', '/learn/', '/courses/', '/courses/ai-for-teachers', '/tracks/marketers', '/campaign/', '/campaign/article.html', '/privacy.html', '/terms.html'];
    const enStatic = ['/en', '/en/institutes', '/en/companies', '/en/about', '/en/blog', '/en/courses'];
    // Static pages carry no per-page updated date, so they share the newest
    // content update as the site's last-update signal (approximation: the
    // static pages themselves change rarely, but the site as a whole was last
    // updated when its newest content changed). Omitted entirely if the site
    // has no dated content yet.
    const siteLastmod = content.entries
      .map(item => (item.updated_at || item.date || '').slice(0, 10))
      .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
      .sort()
      .pop() || '';
    const lastmodXml = siteLastmod ? `<lastmod>${siteLastmod}</lastmod>` : '';
    const staticXml = [...arStatic, ...enStatic].map(path => `<url><loc>${origin}${path}</loc>${lastmodXml}</url>`);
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
    return res.status(200).send(page(title, desc, path, cards(entries, 'course', lang), null, false, '', lang));
  }
  if (kind === 'listing') return res.status(200).send(listing(entries, lang));
  if (kind === 'detail' && typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    const article = entries.find(item => item.slug === slug);
    if (article) return res.status(200).send(detail(article, lang));
    if (lang === 'en' && withPaths(content.entries).some(item => item.slug === slug)) {
      res.setHeader('Location', withPaths(content.entries).find(item => item.slug === slug).path);
      return res.status(302).end();
    }
  }
  return res.status(404).send(lang === 'en' ? 'Content not found.' : 'المادة غير موجودة.');
};
