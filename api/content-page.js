const fallback = require('../learn/content.json');
const { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderRssFeed, renderInstitutesPage, renderCompaniesPage } = require('../lib/content-render');
const { supabaseFetch } = require('../lib/supabase');


// Smart-assistant widget on the commercial pages (companies/courses), injected
// here so the large lib templates stay untouched. Idempotent.
function withAssistant(html) {
  const out = String(html || '');
  if (out.includes('assistant-widget.js')) return out;
  const tag = '<script src="/assets/assistant-widget.js?v=2.3.0" defer></script>';
  return out.includes('</body>') ? out.replace('</body>', tag + '</body>') : out + tag;
}

// Website-check tool card on the Arabic companies page (2026-12-29), injected
// here for the same reason as withAssistant. Sits inside .co2026 before the
// illustrative-examples section so it inherits the page identity (.btn/.sub).
// Idempotent; Arabic only — the tool UI is Arabic.
function withCheckTool(html, lang) {
  const out = String(html || '');
  if (lang !== 'ar' || out.includes('check.manasadigital.com')) return out;
  const card = '<section id="check-tool"><div class="sec-head">'
    + '<h2>جرّب موقعك كزبون</h2>'
    + '<p class="sub">أداة من Manasa Digital: وكيل ذكاء اصطناعي يجرّب مهمة زائر على موقعك في متصفح جوال حقيقي، ويتوقف قبل الإرسال أو الدفع، ويرجع لك بلقطات الشاشة ونقطة الاحتكاك التي تعيق الزائر.</p>'
    + '</div><a class="btn" href="https://check.manasadigital.com" target="_blank" rel="noopener">جرّب موقعك كزبون ←</a></section>\n';
  for (const anchor of ['<section id="demo">', '<section id="request">']) {
    if (out.includes(anchor)) return out.replace(anchor, card + anchor);
  }
  return out;
}


// Internal-linking block for Arabic article pages (2027-01-01): descriptive
// links to the companies and Homs landing pages, which Search Console showed
// as discovered-but-not-indexed. Idempotent; Arabic detail pages only.
function withRelatedLinks(html, lang) {
  const out = String(html || '');
  if (lang !== 'ar' || out.includes('id="related-services"')) return out;
  const block = '<section id="related-services"><h2>خطوتك التالية</h2>'
    + '<p>إذا كنت تدير شركة أو فريقاً وتريد تطبيق ما قرأته عملياً، اطّلع على '
    + '<a href="/companies">حلول تدريب وأتمتة الذكاء الاصطناعي للشركات</a>. '
    + 'وإذا كنت جهة أو فريقاً في حمص، فهذه صفحة '
    + '<a href="/homs">ورشات تدريب الذكاء الاصطناعي للجهات في حمص</a>.</p></section>\n';
  for (const anchor of ['</main>', '<footer']) {
    if (out.includes(anchor)) return out.replace(anchor, block + anchor);
  }
  return out.includes('</body>') ? out.replace('</body>', block + '</body>') : out + block;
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

// Bundled fallback (learn/content.json) is kept in sync with Supabase on
// every publish (api/publish-content.js) and mirrors the live entries, so a
// Supabase outage must degrade to it — never 503 the blog/sitemap/llms.txt
// in front of crawlers. Entries are normalised to the same shape as
// readFromSupabase so rendering is identical either way.
function fallbackEntries() {
  const list = Array.isArray(fallback) ? fallback : [];
  return list.filter(item => item && item.slug && item.title).map(item => ({
    type: item.type || 'article',
    slug: item.slug,
    title: item.title || '',
    description: item.description || '',
    body: item.body || '',
    link: item.link || '',
    cover_image: item.cover_image || '',
    cover_alt: item.cover_alt || '',
    og_image: item.og_image || '',
    meta_title: item.meta_title || '',
    meta_description: item.meta_description || '',
    tldr: item.tldr || '',
    faqs: Array.isArray(item.faqs) ? item.faqs : [],
    price: item.price || '',
    course_data: item.course_data && typeof item.course_data === 'object' ? item.course_data : {},
    en_data: item.en_data && typeof item.en_data === 'object' ? item.en_data : {},
    date: item.date || '',
    updated_at: item.updated_at || item.date || ''
  }));
}

// Supabase is the live source, but editorial enrichment that ships in code
// (article covers, EN translations, meta fields in learn/content.json) must
// still reach the page when the database row predates it. Fill only empty
// fields from the bundled copy, matched by slug — a value set in the admin
// panel always wins, and nothing here writes back to Supabase.
function enrichFromFallback(entries) {
  const bySlug = new Map(fallbackEntries().map(item => [item.slug, item]));
  return entries.map(entry => {
    const bundled = bySlug.get(entry.slug);
    if (!bundled) return entry;
    const merged = { ...entry };
    for (const field of ['cover_image', 'cover_alt', 'og_image', 'meta_title', 'meta_description', 'tldr']) {
      if (!merged[field] && bundled[field]) merged[field] = bundled[field];
    }
    if ((!merged.faqs || !merged.faqs.length) && bundled.faqs.length) merged.faqs = bundled.faqs;
    const en = merged.en_data && typeof merged.en_data === 'object' ? merged.en_data : {};
    if (!en.title && bundled.en_data && bundled.en_data.title) merged.en_data = bundled.en_data;
    return merged;
  });
}

async function readPublished() {
  const fromDb = await readFromSupabase();
  if (fromDb) return { entries: enrichFromFallback(fromDb), fresh: true, source: 'supabase' };

  const bundled = fallbackEntries();
  if (bundled.length) return { entries: bundled, fresh: false, source: 'fallback' };
  return { entries: [], fresh: false, source: 'unavailable' };
}

module.exports = async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  const { kind, slug } = req.query;
  const lang = req.query.lang === 'en' ? 'en' : 'ar';
  const needsContent = !['institutes', 'companies'].includes(kind);
  const content = needsContent ? await readPublished() : { entries: [], fresh: true, source: 'static' };
  if (needsContent && !content.entries.length) {
    // Only a truly empty fallback (no Supabase AND no bundled copy) is a 503.
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).send('Content is temporarily unavailable.');
  }
  if (content.source) res.setHeader('X-Content-Source', content.source);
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
    return res.status(200).send(withAssistant(renderInstitutesPage(b2bConfig, lang)));
  }

  if (kind === 'companies') {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const b2bConfig = await readB2BConfig();
    // The URL is the language contract. Country and cookies cannot change an explicitly opened URL.
    return res.status(200).send(withAssistant(withCheckTool(renderCompaniesPage(b2bConfig, lang), lang)));
  }

  if (kind === 'feed') {
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    return res.status(200).send(renderRssFeed(content.entries));
  }

  if (kind === 'sitemap') {
    // /blog is the single article index (T-02): /learn and /en/learn 308 to
    // it and are never listed here. Article URLs are the /blog/:slug form
    // (and /en/blog/:slug only where a real EN translation exists).
    // Per-page lastmod = the date that page's content last actually changed;
    // update the entry when you edit the page. Article lastmod comes from
    // the article record itself.
    // 2026-12-18: /programs and /work-with-me 301 to /institutes and
    // /companies; campaign pages stay live but are excluded from sitemap.
    const staticLastmod = {
      '/': '2027-01-01', '/institutes': '2026-12-15', '/companies': '2026-12-29',
      '/about': '2026-12-16', '/homs': '2026-12-15', '/works': '2026-12-16',
      '/contact': '2026-12-16',
      '/links': '2026-12-15', '/blog': '2026-12-16', '/services/ai-automation': '2026-12-16',
      '/courses': '2026-12-21', '/industries/real-estate': '2026-12-28', '/industries/ecommerce': '2026-12-21', '/services/whatsapp-customer-service': '2026-12-21', '/services/lead-qualification-sales': '2026-12-21', '/guides/10-agents': '2026-12-19', '/guides/10-employees': '2026-12-20', '/courses/ai-for-teachers': '2026-12-21', '/courses/ai-founder': '2026-12-24', '/courses/idea-to-dollar': '2026-12-24', '/courses/gen-ai-marketing': '2026-12-25', '/courses/ai-stack-for-ceos': '2026-12-25', '/courses/ai-automation-for-marketing': '2026-12-25', '/courses/agentic-ai-for-executives': '2026-12-25', '/courses/vibe-coding-mastery': '2026-12-25',
      '/tracks/marketers': '2026-12-16', '/privacy.html': '2026-12-16', '/terms.html': '2026-12-16',
      '/en': '2026-12-16', '/en/institutes': '2026-12-15', '/en/companies': '2026-12-15',
      '/en/about': '2026-12-16', '/en/works': '2026-12-16', '/en/blog': '2026-12-16',
      '/en/services/ai-automation': '2026-12-16', '/en/courses': '2026-12-16'
    };
    const arStatic = ['/', '/institutes', '/companies', '/industries/real-estate', '/industries/ecommerce', '/services', '/services/whatsapp-customer-service', '/services/lead-qualification-sales', '/about', '/homs', '/works', '/contact', '/links', '/blog', '/services/ai-automation', '/services/ai-agents', '/companies/decision-guide', '/guides/', '/guides/10-agents', '/guides/10-employees', '/guides/faceless-series', '/guides/first-campaign', '/courses', '/courses/ai-for-teachers', '/courses/ai-founder', '/courses/idea-to-dollar', '/courses/gen-ai-marketing', '/courses/ai-stack-for-ceos', '/courses/ai-automation-for-marketing', '/courses/agentic-ai-for-executives', '/courses/vibe-coding-mastery', '/tracks/marketers', '/privacy.html', '/terms.html'];
    const enStatic = ['/en', '/en/institutes', '/en/companies', '/en/about', '/en/works', '/en/blog', '/en/services/ai-automation', '/en/courses'];
    const staticXml = [...arStatic, ...enStatic].map(path =>
      `<url><loc>${origin}${path}</loc>${staticLastmod[path] ? `<lastmod>${staticLastmod[path]}</lastmod>` : ''}</url>`);
    const arEntries = withPaths(content.entries, 'ar');
    const enEntries = withPaths(content.entries, 'en');
    const staticPaths = new Set([...arStatic, ...enStatic]);
    const dynamicXml = [...arEntries, ...enEntries].filter(item => item.slug !== 'ai-for-teachers' && item.slug !== 'faceless-series' && !staticPaths.has(item.path)).map(item => {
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
    const desc = lang === 'en'
      ? 'Practical recorded AI courses in Arabic by Nawaf Albosta — starting with AI for Teachers: lesson prep, explanation, and assessment, with manual WhatsApp registration.'
      : 'كورسات عملية مسجلة بالعربية من نواف البوسطة في الذكاء الاصطناعي — أولها كورس الذكاء الاصطناعي للمعلمين: تحضير الدروس والشرح والتقييم، والتسجيل يدوياً عبر واتساب.';
    const path = lang === 'en' ? '/en/courses' : '/courses';
    return res.status(200).send(withAssistant(page(title, desc, path, cards(entries, 'course', lang), null, false, '', lang)));
  }
  if (kind === 'listing') return res.status(200).send(listing(entries, lang));
  if (kind === 'detail' && typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    const article = entries.find(item => item.slug === slug);
    if (article) return res.status(200).send(withRelatedLinks(detail(article, lang, entries), lang));
    if (lang === 'en' && withPaths(content.entries).some(item => item.slug === slug)) {
      res.setHeader('Location', withPaths(content.entries).find(item => item.slug === slug).path);
      return res.status(302).end();
    }
  }
  return res.status(404).send(lang === 'en' ? 'Content not found.' : 'المادة غير موجودة.');
};
