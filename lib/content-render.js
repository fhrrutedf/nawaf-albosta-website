const origin = 'https://www.manasadigital.com';
const authorAr = 'نواف البوسطة';
const authorEn = 'Nawaf Albosta';
const authorOf = lang => (lang === 'en' ? authorEn : authorAr);
const ogImageDefault = `${origin}/assets/nawaf-portrait.webp`;
const typeLabels = { article: 'مقال', guide: 'دليل', course: 'كورس' };
const typeLabelsEn = { article: 'Article', guide: 'Guide', course: 'Course' };
const readingTimeEn = text => {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return mins === 1 ? '1 min read' : `${mins} min read`;
};

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const readingTime = text => {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return mins === 1 ? 'دقيقة واحدة' : mins === 2 ? 'دقيقتان' : `${mins} دقائق`;
};

const { renderSiteHeader } = require('./site-header');

/* كيان العلامة الموحّد (SEO/AEO): Organization واحدة (Manasa Digital) وPerson
   واحد (نواف البوسطة) بمعرّفات ثابتة وsameAs موحّد، يُحقنان في كل صفحة
   تُصيَّر عبر page() حتى لا تتكرر تعريفات متضاربة بين الصفحات. */
const SAME_AS = [
  'https://www.instagram.com/noaf.ai',
  'https://www.facebook.com/noafai',
  'https://www.linkedin.com/in/noaf-albostaa-47691b425/',
  'https://x.com/noaf_ai'
];
const orgNode = lang => ({
  '@type': 'Organization',
  '@id': `${origin}/#organization`,
  name: 'Manasa Digital',
  alternateName: 'منصة مناسة الرقمية',
  url: `${origin}/`,
  logo: `${origin}/assets/favicon.svg`,
  founder: { '@id': `${origin}/#nawaf` },
  sameAs: SAME_AS
});
const personNode = lang => ({
  '@type': 'Person',
  '@id': `${origin}/#nawaf`,
  name: lang === 'en' ? 'Nawaf Albosta' : 'نواف البوسطة',
  alternateName: lang === 'en' ? 'Nawaf Ahmed Albostaa' : 'نواف أحمد الإبراهيم البوسطة',
  jobTitle: lang === 'en' ? 'AI systems trainer and business automation developer' : 'مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال',
  url: `${origin}${lang === 'en' ? '/en/about' : '/about'}`,
  image: `${origin}/assets/nawaf-portrait.webp`,
  worksFor: { '@id': `${origin}/#organization` },
  sameAs: SAME_AS
});
const withEntityGraph = (schema, lang) => {
  const nodes = !schema ? [] : Array.isArray(schema['@graph']) ? schema['@graph'] : [Object.fromEntries(Object.entries(schema).filter(([k]) => k !== '@context'))];
  const ids = new Set(nodes.map(n => n && n['@id']).filter(Boolean));
  const types = new Set(nodes.map(n => n && n['@type']));
  const extra = [];
  if (!ids.has(`${origin}/#organization`) && !types.has('Organization')) extra.push(orgNode(lang));
  if (!ids.has(`${origin}/#nawaf`) && !types.has('Person')) extra.push(personNode(lang));
  return { '@context': 'https://schema.org', '@graph': [...extra, ...nodes] };
};

const getFooter = (lang = 'ar') => {
  const isEn = lang === 'en';
  const p = isEn ? '/en' : '';
  return `<footer class="site-footer"><div class="wrap">
<nav class="md-footer" aria-label="${isEn ? 'Company' : 'الشركة'}"><a href="${p || '/'}"><b>Manasa Digital</b></a>
<a href="${p}/companies">${isEn ? 'Companies' : 'الشركات'}</a>
<a href="${p}/institutes">${isEn ? 'Institutes' : 'المعاهد'}</a>
<a href="${p}/works">${isEn ? 'Work' : 'الأعمال'}</a>
<a href="${p}/about">${isEn ? 'Founder' : 'المؤسس'}</a>
<a href="/contact">${isEn ? 'Contact' : 'تواصل معنا'}</a></nav>
<span>${isEn ? '© 2026 Nawaf Albosta — All rights reserved' : '© 2026 نواف البوسطة — جميع الحقوق محفوظة'}</span>
<span><a href="${isEn ? '/en/blog' : '/blog'}">${isEn ? 'Articles' : 'تعلّم مجاناً'}</a> · <a href="${p}/courses">${isEn ? 'Courses' : 'الكورسات'}</a> · <a href="/privacy.html">${isEn ? 'Privacy' : 'الخصوصية'}</a> · <a href="/terms.html">${isEn ? 'Terms' : 'الشروط'}</a> · <a href="https://wa.me/963985323170" target="_blank" rel="noopener">${isEn ? 'WhatsApp' : 'واتساب'}</a></span>
</div></footer>`;
};

const page = (title, description, path, body, schema, wide = false, customOgImage = '', lang = 'ar', publishedAt = '', hasAlternate = true) => {
  const isEn = lang === 'en';
  // WhatsApp/Facebook cached a broken preview for the vibe-coding cover URL
  // (first scraped while the PNG was missing, then oversized), and og:url
  // canonicalisation makes ?v= on the shared link reuse that cache. Serve
  // og:image from a fresh JPEG filename (131KB, 1200x630) that no crawler
  // has fetched before; the in-page cover and CMS fields stay untouched.
  const socialImgRaw = customOgImage && /^https:\/\//.test(customOgImage) ? customOgImage : ogImageDefault;
  const socialImg = socialImgRaw.replace(/\/assets\/article-cover-vibe-coding-honestly\.png(?:\?.*)?$/, '/assets/article-cover-vibe-coding-honestly-v2.jpg?v=2');
  const arPath = path.startsWith('/en') ? (path.slice(3) || '/') : path;
  const enPath = path === '/blog' ? '/en/blog' : path.startsWith('/en') ? path : ('/en' + (path === '/' ? '' : path.replace(/\/$/, '')));
  const canonicalAr = path === '/en/blog' ? '/blog' : arPath;
  return `<!doctype html>
<html lang="${isEn ? 'en' : 'ar'}" dir="${isEn ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><script>window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});</script><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MBJLWZSD"></script><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<script>try{document.documentElement.setAttribute('data-theme',localStorage.getItem('nawaf_theme')||'light')}catch(e){document.documentElement.setAttribute('data-theme','light')}</script>
<title>${escape(title)} | ${authorOf(lang)}</title><meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="canonical" href="${origin}${path}">
<link rel="alternate" hreflang="ar" href="${origin}${canonicalAr}">
${hasAlternate ? `<link rel="alternate" hreflang="en" href="${origin}${enPath}">` : ''}
<link rel="alternate" hreflang="x-default" href="${origin}${canonicalAr}">
<link rel="alternate" type="application/rss+xml" title="${isEn ? 'Nawaf Albosta — Articles' : 'نواف البوسطة — المقالات'}" href="${origin}/feed.xml">
<link rel="stylesheet" href="/assets/design-system.css">
<link rel="stylesheet" href="/campaign/style.css">
<link rel="stylesheet" href="/assets/site-header.css">
<meta property="og:type" content="${publishedAt ? 'article' : 'website'}">${publishedAt && publishedAt !== 'article' ? '<meta property="article:published_time" content="' + escape(publishedAt) + '">' : ''}<meta property="og:url" content="${origin}${path}"><meta property="og:locale" content="${isEn ? 'en_US' : 'ar_SY'}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:image" content="${escape(socialImg)}"><meta property="og:image:secure_url" content="${escape(socialImg)}">${/\.png(?:\?|$)/i.test(socialImg) ? '<meta property="og:image:type" content="image/png">' : /\.jpe?g(?:\?|$)/i.test(socialImg) ? '<meta property="og:image:type" content="image/jpeg">' : /\.webp(?:\?|$)/i.test(socialImg) ? '<meta property="og:image:type" content="image/webp">' : ''}${/article-cover-[a-z0-9-]+\.(?:png|jpe?g)(?:\?|$)/i.test(socialImg) ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}<meta property="og:image:alt" content="${escape(title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(socialImg)}">
${'<script type="application/ld+json">' + JSON.stringify(withEntityGraph(schema, lang)).replace(/</g, '\\u003c') + '</script>'}
<link rel="stylesheet" href="/assets/release-polish.css">
<link rel="stylesheet" href="/assets/redesign-2026.css">
<link rel="stylesheet" href="/assets/deep-a.css">
<link rel="stylesheet" href="/assets/courses-2026.css">
${['/institutes','/en/institutes','/courses','/en/courses'].includes(path) ? '<link rel="stylesheet" href="/assets/institutes-courses-2026.css">' : ''}
${['/blog','/en/blog'].includes(path) ? '<link rel="stylesheet" href="/assets/deepen-works.css">' : ''}
<script src="/assets/site-prefs.js" defer></script><link rel="stylesheet" href="/assets/manasa.css"></head><body>${renderSiteHeader(lang, path, hasAlternate ? (isEn ? canonicalAr : enPath) : "")}<main${wide ? ' class="wide' + (['/institutes','/en/institutes','/courses','/en/courses'].includes(path) ? ' ic-page' : '') + '"' : (['/institutes','/en/institutes','/courses','/en/courses'].includes(path) ? ' class="ic-page"' : '')}>${wide ? body : `<h1>${escape(title)}</h1>${body}`}${(path==='/companies'||path==='/institutes')?`<section class="da" dir="rtl"><div class="da-decision"><div><b>المشكلة</b><span>عملية متكررة تستهلك وقت الفريق</span></div><div><b>الحل</b><span>تشخيص ثم نظام أو تدريب مخصص</span></div><div><b>المخرجات</b><span>نظام يعمل وفريق يعرف تشغيله</span></div><div><b>القياس</b><span>مؤشرات قبل وبعد خلال 30 يوماً</span></div><div><b>الخطوة التالية</b><span>طلب حل مخصص من النموذج في هذه الصفحة</span></div></div></section>`:''}</main>${getFooter(lang)}<script src="/assets/deep-a.js" defer></script>${['/blog','/en/blog'].includes(path) ? '<script src="/assets/deepen-works.js" defer></script>' : ''}</body></html>`;
};

const card = item => `<article><div><span class="badge">${escape(typeLabels[item.type] || 'محتوى')}</span><h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3><p>${escape(item.description)}</p></div>${item.date ? `<small style="color:var(--faint);">${escape(item.date)}</small>` : ''}</article>`;

const featured = [
  { type: 'article', title: 'كيف تحوّل المنشور إلى فرصة تواصل؟', path: '/campaign/article.html', description: 'من المنشور إلى التسجيل وقياس الاهتمام.', date: '2026-11-28', body: '' },
  { type: 'guide', title: 'دليل تخطيط أول حملة', path: '/campaign/', description: 'ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.', date: '2026-11-28', body: '' },
  { type: 'course', title: 'الذكاء الاصطناعي للمعلمين', path: '/courses/ai-for-teachers', description: 'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم.', date: '2026-11-25', body: '',
    course_data: { audience: 'المعلمون والمعلمات من جميع التخصصات والمراحل', level: 'مبتدئ — لا يشترط خبرة تقنية', method: 'مسجّل بالكامل عبر Telegram — بلا جلسات مباشرة', duration: 'نحو 4.5 ساعات عملية', status: 'التسجيل مفتوح', cover: '/assets/digital-teacher-01.webp' },
    en_card: { title: 'AI for Teachers', description: 'A recorded course on applying AI to lesson prep, explanation, and assessment.', audience: 'Teachers of all subjects and stages', level: 'Beginner — no technical background needed', method: 'Fully recorded via Telegram — no live sessions', duration: 'About 4.5 practical hours', status: 'Registration open' } }
];

// Keep the teacher course's registration/payment destinations intact, but do
// not expose its prices in public cards, metadata, or the published JSON feed.
function teacherCoursePublicView(item) {
  if (item.type !== 'course' || item.slug !== 'ai-for-teachers') return item;
  const priceKeys = new Set(['price', 'compare_price', 'priceCurrency', 'offers']);
  const stripAmounts = str => str
    .replace(/\s*\(\s*(?:[$＄]\s*[0-9٠-٩]+(?:[.,٫][0-9٠-٩]+)?|[0-9٠-٩]+(?:[.,٫][0-9٠-٩]+)?\s*(?:[$＄]|USD|دولار(?:ات)?(?:\s+أمريكي(?:ة)?)?|ر[.٫ ]*س\.?|ريال(?:ات)?(?:\s+سعودي(?:ة)?)?|SAR\b))\s*\)/giu, '')
    .replace(/(?:[$＄]|\bUSD)\s*[0-9٠-٩]+(?:[.,٫][0-9٠-٩]+)?|[0-9٠-٩]+(?:[.,٫][0-9٠-٩]+)?\s*(?:[$＄]|USD\b|دولار(?:ات)?(?:\s+أمريكي(?:ة)?)?|ر[.٫ ]*س\.?|ريال(?:ات)?(?:\s+سعودي(?:ة)?)?|SAR\b)/giu, '')
    .replace(/(?:[—–]|:)\s*(?=[.,،؛!?؟)]|$)/gu, '')
    .replace(/[ \t]+(?=[.,،؛!?؟)])/gu, '').trim();
  const forView = (value, key) => {
    if (typeof value === 'string') {
      if (/^(?:link|cta_href|url)$/i.test(key || '')) {
        try {
          const u = new URL(value);
          if (!['wa.me','api.whatsapp.com'].includes(u.hostname)) return value;
          const original = u.searchParams.get('text');
          if (original === null) return value;
          const edited = stripAmounts(original);
          if (edited === original) return value;
          u.searchParams.set('text', edited);
          return u.toString();
        } catch { return value; }
      }
      return stripAmounts(value);
    }
    if (Array.isArray(value)) return value.map(v => forView(v, key));
    if (value && typeof value === 'object') return Object.fromEntries(
      Object.entries(value).filter(([k]) => !priceKeys.has(k)).map(([k,v]) => [k, forView(v, k)]));
    return value;
  };
  return forView(item);
}

const localizeItem = (item, lang = 'ar') => {
  if (lang !== 'en' || !item.en_data || typeof item.en_data !== 'object') return item;
  const en = item.en_data;
  return {
    ...item,
    title: en.title || item.title,
    description: en.description || item.description,
    meta_title: en.meta_title || item.meta_title,
    meta_description: en.meta_description || item.meta_description,
    tldr: en.tldr || '',
    body: en.body || item.body,
    cover_alt: en.cover_alt || item.cover_alt,
    faqs: Array.isArray(en.faqs) ? en.faqs : [],
    course_data: en.course_data && Object.keys(en.course_data).length ? en.course_data : item.course_data
  };
};

const hasTranslation = item => Boolean(item.en_data?.title && item.en_data?.description && item.en_data?.body);
const withPaths = (entries, lang = 'ar') => (lang === 'en' ? entries.filter(hasTranslation) : entries).map(raw => {
  const item = teacherCoursePublicView(localizeItem(raw, lang));
  const prefix = lang === 'en' ? '/en' : '';
  return {
    ...item,
    path: item.type === 'article' ? `${prefix}/blog/${item.slug}` : item.type === 'course' ? `${prefix}/courses/${item.slug}` : `${prefix}/blog/${item.slug}`
  };
});

const thumbOf = item => {
  if (item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image)) return item.cover_image.startsWith(origin + '/assets/') ? item.cover_image.slice(origin.length) : item.cover_image;
  return item.type === 'guide' ? '/assets/nawaf-portrait.webp' : '/assets/nawaf-hero.webp';
};

// Inline Markdown-lite for article bodies: **bold**, [text](url) links and
// ![alt](src "caption") images. Text is escaped FIRST, then only allow-listed
// targets become markup: internal paths (/blog/..., /companies, /assets/...)
// and https:// URLs. Anything else (javascript:, data:, http:, protocol-
// relative //, quote-breakout attempts) stays plain text, so existing
// articles render unchanged unless they use the new syntax. Images REQUIRE a
// non-empty alt (accessibility gate): ![ ](https://…) stays literal text so
// the editor sees the mistake instead of publishing an undescribed image.
const SAFE_HREF = /^(?:https:\/\/[^\s"'<>]+|\/(?![\/\s"'<>])[^\s"'<>]*)$/;
const SAFE_IMG_SRC = /^(?:https:\/\/[^\s"'<>]+|\/assets\/[^\s"'<>]+)$/;
const isSafeHref = href => SAFE_HREF.test(href) && !/&(?:quot|#39|lt|gt);/.test(href);
const isSafeImgSrc = src => SAFE_IMG_SRC.test(src) && !/&(?:quot|#39|lt|gt);/.test(src);

function renderInline(text) {
  const stash = [];
  const keep = html => `\u0001${stash.push(html) - 1}\u0002`;
  let out = escape(text)
    // Images first, so the link rule below never eats the ![..](..) syntax.
    .replace(/!\[([^\]]*)\]\(([^\s)]+)(?:\s+&quot;([^&]*?)&quot;)?\)/g, (match, alt, src, caption) => {
      if (!alt.trim() || !isSafeImgSrc(src)) return match;
      const cap = caption && caption.trim()
        ? `<figcaption>${caption.trim()}</figcaption>` : '';
      return keep(`<figure class="article-figure"><img src="${src}" alt="${alt.trim()}" loading="lazy" decoding="async">${cap}</figure>`);
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (match, label, href) => {
      if (!isSafeHref(href)) return match;
      const external = href.startsWith('https://');
      return `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
    });
  return out.replace(/\u0001(\d+)\u0002/g, (_, i) => stash[Number(i)]);
}

// --- Pipe tables (GFM-lite): | a | b | / |---|---| / | 1 | 2 | -----------
// Cells go through renderInline (same sanitisation). Alignment markers
// :--- / :---: / ---: map to text-align; default follows page direction.
// The wrapper scrolls horizontally on phones instead of breaking RTL layout.
const splitTableRow = line => {
  const cells = [];
  let cur = '';
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\\' && t[i + 1] === '|') { cur += '|'; i++; }
    else if (t[i] === '|') { cells.push(cur.trim()); cur = ''; }
    else cur += t[i];
  }
  cells.push(cur.trim());
  return cells;
};
const isTableRow = line => /^\s*\|.*\|\s*$/.test(line);
const tableAligns = line => {
  if (!isTableRow(line)) return null;
  const cells = splitTableRow(line);
  if (!cells.length || !cells.every(c => /^:?-{3,}:?$/.test(c))) return null;
  return cells.map(c => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : ''));
};
function renderTable(header, aligns, rows, label) {
  const cols = header.length;
  const align = i => (aligns[i] ? ` style="text-align:${aligns[i]}"` : '');
  const cell = (tag, value, i) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}${align(i)}>${renderInline(value ?? '')}</${tag}>`;
  const head = `<thead><tr>${header.map((h, i) => cell('th', h, i)).join('')}</tr></thead>`;
  const bodyRows = rows.map(r => `<tr>${Array.from({ length: cols }, (_, i) => cell('td', r[i], i)).join('')}</tr>`).join('');
  return `<div class="article-table-wrap" tabindex="0" role="region" aria-label="${escape(label)}"><table class="article-table">${head}<tbody>${bodyRows}</tbody></table></div>`;
}

// --- De-duplication between body and structured fields --------------------
// The template renders the byline/author card, the TLDR box and the FAQ
// section from fields. Bodies authored for the old template often repeat
// them inline; prepareArticleBody removes ONLY those repeats:
//  1. a leading byline line (بقلم [نواف البوسطة](/about) …) — template now
//     renders «بقلم نواف البوسطة» + author card itself;
//  2. a body FAQ section (## الأسئلة الشائعة …) when the faqs field is
//     non-empty — the field is canonical (structured + FAQPage schema);
//  3. the TLDR box is suppressed (showTldr=false) when the body already
//     opens with a direct-answer/summary section whose text substantially
//     overlaps the tldr field — the richer body text stays, shown once.
const normTokens = text => new Set(String(text || '').toLowerCase()
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*#>|`]/g, ' ')
  .split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2));
function prepareArticleBody(item) {
  let body = String(item.body || '');
  const faqs = Array.isArray(item.faqs) ? item.faqs.filter(f => f && f.q && f.a) : [];
  // 1. leading byline (first non-empty line only)
  body = body.replace(/^\s*(?:بقلم|By)[:：]?\s+\[?(?:نواف البوسطة|Nawaf Albosta)\]?\([^)]*\)[^\n]*\n?/i, '');
  // \b never matches after an Arabic letter in JS (\w is ASCII-only), so a
  // plain «بقلم نواف البوسطة — …» line survived; use an explicit lookahead.
  body = body.replace(/^\s*(?:بقلم|By)[:：]?\s+(?:نواف البوسطة|Nawaf Albosta)(?=[\s—–\-:،.]|$)[^\n]*\n?/i, '');
  // 2. body FAQ section when field FAQs exist
  if (faqs.length) {
    body = body.replace(/^##\s+(?:الأسئلة الشائعة|أسئلة شائعة|FAQ|Frequently asked questions)\s*$[\s\S]*?(?=^##\s+|(?![\s\S]))/im, '');
  }
  // 3. TLDR box vs direct-answer section overlap
  let showTldr = Boolean(item.tldr && String(item.tldr).trim());
  if (showTldr) {
    const m = body.match(/^##\s+(?:الإجابة المباشرة|الخلاصة(?: المباشرة)?|Direct answer|Summary|TL;DR)\s*$([\s\S]*?)(?=^##\s+|(?![\s\S]))/im);
    if (m) {
      const t = normTokens(item.tldr); const sec = normTokens(m[1]);
      const hit = [...t].filter(w => sec.has(w)).length;
      if (t.size && hit / t.size >= 0.25) showTldr = false;
    }
  }
  return { body: body.trim(), showTldr };
}

function renderArticleBody(rawBody, lang = 'ar') {
  const lines = String(rawBody || '').split(/\r?\n/);
  const toc = [];
  const blocks = [];
  let para = [];
  let list = null; // { tag: 'ul'|'ol', items: [] }
  let secNo = 0; let subNo = 0;

  const flushPara = () => {
    if (!para.length) return;
    // A paragraph that is only an image renders as a bare <figure>, never
    // <p><figure> (invalid nesting, breaks screen-reader order).
    const joined = para.join('\n');
    const onlyImg = joined.trim().match(/^!\[([^\]]+)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)$/);
    if (onlyImg && onlyImg[1].trim() && isSafeImgSrc(onlyImg[2])) {
      const cap = onlyImg[3] && onlyImg[3].trim() ? `<figcaption>${escape(onlyImg[3].trim())}</figcaption>` : '';
      blocks.push(`<figure class="article-figure"><img src="${escape(onlyImg[2])}" alt="${escape(onlyImg[1].trim())}" loading="lazy" decoding="async">${cap}</figure>`);
    } else {
      blocks.push(`<p>${para.map(renderInline).join('<br>')}</p>`);
    }
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    blocks.push(`<${list.tag}>${list.items.map(item => `<li>${renderInline(item)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  const flushAll = () => { flushPara(); flushList(); };
  const plainHeading = h => h.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').trim();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Table: header row + separator row + >=1 body row
    if (isTableRow(line) && i + 1 < lines.length) {
      const aligns = tableAligns(lines[i + 1]);
      if (aligns && isTableRow(lines[i + 2] || '')) {
        flushAll();
        const header = splitTableRow(line);
        const rows = [];
        i += 2;
        while (i < lines.length && isTableRow(lines[i])) { rows.push(splitTableRow(lines[i])); i++; }
        i--;
        blocks.push(renderTable(header, aligns, rows, lang === 'en' ? 'Data table' : 'جدول بيانات'));
        continue;
      }
    }
    const h3 = line.match(/^###\s+(.+)$/);
    const h2 = !h3 && line.match(/^##\s+(.+)$/);
    const ul = line.match(/^\s*[-*]\s+(.+)$/);
    const ol = !ul && line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (h3) {
      flushAll();
      subNo++;
      const id = `sec-${secNo || 1}-${subNo}`;
      const heading = h3[1].trim();
      toc.push({ id, heading: plainHeading(heading), level: 3 });
      blocks.push(`<h3 id="${id}">${renderInline(heading)}</h3>`);
    } else if (h2) {
      flushAll();
      secNo++; subNo = 0;
      const id = `sec-${secNo}`;
      const heading = h2[1].trim();
      toc.push({ id, heading: plainHeading(heading), level: 2 });
      blocks.push(`<h2 id="${id}">${renderInline(heading)}</h2>`);
    } else if (ul || ol) {
      flushPara();
      const tag = ul ? 'ul' : 'ol';
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push((ul || ol)[1].trim());
    } else if (!line.trim()) {
      flushAll();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushAll();

  return { html: blocks.join('\n'), toc };
}

function renderFaqSection(faqs, lang = 'ar') {
  if (!Array.isArray(faqs) || !faqs.length) return '';
  const seen = new Set();
  const valid = faqs.filter(f => f && f.q && f.a && !seen.has(String(f.q).trim()) && seen.add(String(f.q).trim()));
  if (!valid.length) return '';
  const label = lang === 'en' ? 'Frequently asked questions' : 'الأسئلة الشائعة';
  return `<section class="faq-box" aria-label="${label}"><h2>${label}</h2>${valid.map(f => `<details><summary>${escape(f.q)}</summary><p>${renderInline(f.a)}</p></details>`).join('')}</section>`;
}

function buildFaqSchema(faqs) {
  if (!Array.isArray(faqs) || !faqs.length) return null;
  const seen = new Set();
  const valid = faqs.filter(f => f && f.q && f.a && !seen.has(String(f.q).trim()) && seen.add(String(f.q).trim()));
  if (!valid.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: valid.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: String(f.a).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') }
    }))
  };
}

function embedVideoHtml(url, fallbackImg, alt) {
  if (url && /^https:\/\//.test(url)) {
    const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (yt) return `<iframe class="video-frame" src="https://www.youtube.com/embed/${escape(yt[1])}" title="${escape(alt)}" allowfullscreen loading="lazy"></iframe>`;
    const vm = url.match(/vimeo\.com\/(\d+)/);
    if (vm) return `<iframe class="video-frame" src="https://player.vimeo.com/video/${escape(vm[1])}" title="${escape(alt)}" allowfullscreen loading="lazy"></iframe>`;
  }
  return `<img class="product-cover" src="${escape(fallbackImg)}" alt="${escape(alt)}" loading="eager">`;
}

function renderCourseLanding(item, lang = 'ar') {
  const fullUrl = origin + item.path;
  const thumb = thumbOf(item);
  const absImg = thumb.startsWith('http') ? thumb : origin + thumb;
  const ogImg = item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image) ? absImg : (item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg);
  const cd = item.course_data && typeof item.course_data === 'object' ? item.course_data : {};
  const seoTitle = item.meta_title || item.title;
  const seoDesc = item.meta_description || item.description;
  const ctaText = cd.cta_text || 'ابدأ التعلم الآن';
  const ctaHref = item.link && /^https:\/\//.test(item.link) ? item.link : '/#/courses';
  const ctaTarget = item.link && /^https:\/\//.test(item.link) ? ' target="_blank" rel="noopener"' : '';
  const priceLabel = item.price ? `${escape(item.price)}$` : 'مجاني / التفاصيل بالداخل';
  const compareHtml = cd.compare_price ? `<span class="compare-price">${escape(cd.compare_price)}$</span>` : '';

  const statsHtml = Array.isArray(cd.quick_stats) && cd.quick_stats.length
    ? `<div class="kit-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin-bottom:24px;">${cd.quick_stats.map(s => `<div style="background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:16px;text-align:center;"><b style="display:block;font-family:var(--head);font-size:1.55rem;color:var(--red);">${escape(s.value)}</b><span style="font-size:13.5px;color:var(--muted);font-weight:700;">${escape(s.label)}</span></div>`).join('')}</div>`
    : '';

  const painHtml = Array.isArray(cd.pain_points) && cd.pain_points.length
    ? `<article class="course-section"><h2>هل تواجه هذه المشاكل؟</h2><ul class="check-list">${cd.pain_points.map(p => `<li>${escape(p)}</li>`).join('')}</ul></article>`
    : '';

  const audienceHtml = (Array.isArray(cd.who_for) && cd.who_for.length) || (Array.isArray(cd.who_not_for) && cd.who_not_for.length)
    ? `<div class="cards-grid course-section">
        ${cd.who_for?.length ? `<article><h3>لمن هذا الكورس؟</h3><ul class="check-list">${cd.who_for.map(x => `<li>${escape(x)}</li>`).join('')}</ul></article>` : ''}
        ${cd.who_not_for?.length ? `<article><h3>لمن ليس هذا الكورس؟</h3><ul style="margin:12px 0 0;padding-inline-start:18px;color:var(--muted);">${cd.who_not_for.map(x => `<li>${escape(x)}</li>`).join('')}</ul></article>` : ''}
      </div>`
    : '';

  const outcomesHtml = Array.isArray(cd.outcomes) && cd.outcomes.length
    ? `<article class="course-section"><h2>ماذا ستحقق بعد الكورس؟</h2><ul class="check-list">${cd.outcomes.map(o => `<li>${escape(o)}</li>`).join('')}</ul></article>`
    : '';

  const curriculumHtml = Array.isArray(cd.curriculum) && cd.curriculum.length
    ? `<article class="course-section"><h2>منهج الكورس</h2>${cd.curriculum.map((m, idx) => `<details class="curr-mod"${idx === 0 ? ' open' : ''}><summary>${escape(m.title)}</summary><ul class="curr-lessons">${(m.lessons || []).map(l => `<li><span>${escape(l.title)}</span>${l.free_preview ? '<span class="free-pill">معاينة مجانية</span>' : ''}</li>`).join('')}</ul></details>`).join('')}</article>`
    : '';

  const testiHtml = Array.isArray(cd.testimonials) && cd.testimonials.length
    ? `<section class="course-section"><h2>آراء الطلاب</h2><div class="testi-grid">${cd.testimonials.map(t => `<div class="testi-card"><p style="color:var(--ink);margin-bottom:10px;">«${escape(t.quote)}»</p><div class="author-mini">${t.avatar && /^https:\/\//.test(t.avatar) ? `<img src="${escape(t.avatar)}" alt="${escape(t.name)}">` : ''}<div><b>${escape(t.name)}</b><span style="font-size:13px;color:var(--faint);">${escape(t.role)}</span></div></div></div>`).join('')}</div></section>`
    : '';

  const offerHtml = `<article class="course-section" id="offer">
    <h2>اشترك الآن</h2>
    ${Array.isArray(cd.included) && cd.included.length ? `<ul class="check-list">${cd.included.map(i => `<li>${escape(i)}</li>`).join('')}</ul>` : ''}
    <div class="price-box">
      <div><small style="display:block;color:var(--faint);font-weight:700;">الاستثمار</small>${compareHtml}<span class="price-tag">${priceLabel}</span></div>
      <a class="button" style="margin:0;" href="${escape(ctaHref)}"${ctaTarget}>${escape(ctaText)}</a>
    </div>
    ${cd.guarantee ? `<div class="guarantee-badge">🛡️ ${escape(cd.guarantee)}</div>` : ''}
  </article>`;

  /* أقسام صفحة تفاصيل الدورة — تُبنى من course_data؛ ما غاب منها يُحذف
     القسم لا أن يُخترع. آلية التسجيل والدفع لا تتغير هنا: زر الاشتراك هو
     ctaHref نفسه، وقسم «آلية التسجيل» يشرحها فقط. */
  const CL = lang === 'en' ? {
    trainerH: 'About the Trainer', formatH: 'Format & Duration', samplesH: 'Sample Outputs',
    regH: 'How to Register', supportH: 'Support & Terms', samplesLink: 'View the sample',
    trainerBio: 'AI systems trainer and business automation developer from Syria, working in AI since 2023. He has trained 800+ trainees across about 90 courses and 130 workshops.',
    trainerLink: 'Read his full story',
    regDefault: 'To register, press the enrolment button — it takes you to complete your registration. If anything goes wrong, message us on WhatsApp and we will help you right away.'
  } : {
    trainerH: 'معلومات المدرب', formatH: 'طريقة التدريب ومدة المحتوى', samplesH: 'نماذج من مخرجات الكورس',
    regH: 'آلية التسجيل', supportH: 'الدعم والشروط', samplesLink: 'استعراض النموذج',
    trainerBio: 'مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا، متخصص في الذكاء الاصطناعي منذ 2023. درّب +800 متدرب ومتدربة في 90 دورة و130 ورشة تقريباً.',
    trainerLink: 'اقرأ قصته كاملة',
    regDefault: 'للتسجيل اضغط زر الاشتراك — ينقلك لإتمام التسجيل. وإن واجهت أي مشكلة راسلنا واتساب وسنساعدك فوراً.'
  };
  const trainerHtml = `<article class="course-section"><h2>${escape(CL.trainerH)}</h2><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;"><img src="/assets/nawaf-portrait.webp" alt="${escape(authorOf(lang))}" width="120" height="120" style="width:120px;height:120px;border-radius:16px;object-fit:cover;border:1px solid var(--line);" loading="lazy"><div style="flex:1;min-width:220px;"><p style="margin-bottom:10px;"><b>${escape(cd.trainer_name || authorOf(lang))}</b> — ${escape(cd.trainer_bio || CL.trainerBio)}</p><p style="margin:0;"><a href="${lang === 'en' ? '/en/about' : '/about'}">${escape(CL.trainerLink)} ${lang === 'en' ? '→' : '←'}</a></p></div></div></article>`;
  const formatHtml = (cd.method || cd.duration_label)
    ? `<article class="course-section"><h2>${escape(CL.formatH)}</h2>${cd.method ? `<p>${escape(cd.method)}</p>` : ''}${cd.duration_label ? `<p style="margin:0;">${escape(cd.duration_label)}</p>` : ''}</article>`
    : '';
  const samplesHtml = Array.isArray(cd.sample_outputs) && cd.sample_outputs.length
    ? `<article class="course-section"><h2>${escape(CL.samplesH)}</h2><div class="cards-grid">${cd.sample_outputs.map(s => `<article><h3>${escape(s.title)}</h3>${s.desc ? `<p style="margin:0 0 12px;">${escape(s.desc)}</p>` : ''}${s.link && /^https:\/\//.test(s.link) ? `<a class="button secondary" href="${escape(s.link)}" target="_blank" rel="noopener">${escape(CL.samplesLink)}</a>` : ''}</article>`).join('')}</div></article>`
    : '';
  const regHtml = `<article class="course-section"><h2>${escape(CL.regH)}</h2><p>${escape(cd.registration || CL.regDefault)}</p><p style="margin:0;"><a class="button" style="margin:0;" href="${escape(ctaHref)}"${ctaTarget}>${escape(ctaText)}</a></p></article>`;
  const supportHtml = (cd.support || cd.terms)
    ? `<article class="course-section"><h2>${escape(CL.supportH)}</h2>${cd.support ? `<p>${escape(cd.support)}</p>` : ''}${cd.terms ? `<p style="margin:0;">${escape(cd.terms)}</p>` : ''}</article>`
    : '';

  const tldrHtml = item.tldr ? `<div class="tldr-box"><b>الخلاصة المباشرة</b><p>${escape(item.tldr)}</p></div>` : '';
  const { html: bodyHtml } = renderArticleBody(item.body);

  const body = `
  <nav aria-label="مسار الصفحة"><ol class="breadcrumb">
    <li><a href="/">الرئيسية</a></li><li>/</li>
    <li><a href="/courses/">الكورسات</a></li><li>/</li>
    <li aria-current="page">${escape(item.title)}</li>
  </ol></nav>

  <header class="product-hero">
    <div>
      <span class="kicker">كورس تدريبي عملي</span>
      <h1 style="font-size:clamp(1.75rem,4vw,2.5rem);">${escape(item.title)}</h1>
      <p style="font-size:17.5px;">${escape(cd.subtitle || item.description)}</p>
      <div class="price-box">
        <div><small style="display:block;color:var(--faint);font-weight:700;">السعر</small>${compareHtml}<span class="price-tag">${priceLabel}</span></div>
        <a class="button" style="margin:0;" href="${escape(ctaHref)}"${ctaTarget}>${escape(ctaText)}</a>
      </div>
    </div>
    <div>${embedVideoHtml(cd.promo_video, thumb, item.cover_alt || item.title)}</div>
  </header>

  ${statsHtml}
  ${tldrHtml}
  ${painHtml}
  ${audienceHtml}
  ${outcomesHtml}
  ${curriculumHtml}
  ${bodyHtml ? `<article class="course-section"><div class="article-text">${bodyHtml}</div></article>` : ''}
  ${testiHtml}
  ${trainerHtml}
  ${formatHtml}
  ${samplesHtml}
  ${offerHtml}
  ${regHtml}
  ${supportHtml}
  ${renderFaqSection(item.faqs)}

  <div class="sticky-cta">
    <div>${compareHtml}<b style="font-family:var(--head);color:var(--red);font-size:1.15rem;">${priceLabel}</b></div>
    <a class="button" style="margin:0;padding:9px 18px;font-size:14.5px;" href="${escape(ctaHref)}"${ctaTarget}>${escape(ctaText)}</a>
  </div>
  <script>document.body.classList.add('has-sticky-cta');</script>`;

  const courseEntity = {
    '@type': 'Course',
    name: item.title,
    description: seoDesc,
    image: ogImg,
    provider: { '@id': `${origin}/#organization` },
    offers: item.price ? { '@type': 'Offer', price: String(item.price), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: fullUrl } : undefined,
    url: fullUrl
  };
  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema ? { '@context': 'https://schema.org', '@graph': [courseEntity, faqSchema] } : { '@context': 'https://schema.org', ...courseEntity };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, '', hasTranslation(item));
}

function renderProductDetail(item, lang = 'ar') {
  if (item.type === 'course') return renderCourseLanding(item, lang);
  const fullUrl = origin + item.path;
  const thumb = thumbOf(item);
  const absImg = thumb.startsWith('http') ? thumb : origin + thumb;
  const ogImg = item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image) ? absImg : (item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg);
  const isGuide = item.type === 'guide';
  const { html: bodyHtml } = renderArticleBody(item.body);
  const hasExternalLink = item.link && /^https:\/\//.test(item.link);
  const seoTitle = item.meta_title || item.title;
  const seoDesc = item.meta_description || item.description;

  const tldrHtml = item.tldr
    ? `<div class="tldr-box"><b>الإجابة المباشرة / الخلاصة</b><p>${escape(item.tldr)}</p></div>`
    : '';

  const actionArea = isGuide
    ? `<div id="download" style="margin-top:26px;">
        <form id="productLeadForm">
          <h2 style="margin-top:0;">حمّل «${escape(item.title)}» مجاناً</h2>
          <p>أدخل اسمك وبريدك ليصلك رابط التحميل مباشرة على إيميلك:</p>
          <label for="plName">الاسم</label><input id="plName" name="name" required minlength="2" maxlength="100" placeholder="اسمك الكريم">
          <label for="plEmail">البريد الإلكتروني</label><input id="plEmail" name="email" type="email" dir="ltr" required maxlength="254" placeholder="you@example.com">
          <label for="plRole">مجالك</label><select id="plRole" name="role" required><option value="">اختر مجالك</option><option>معلّم</option><option>مسوّق</option><option>صاحب مشروع</option><option>صانع محتوى</option><option>أخرى</option></select>
          <button type="submit" id="plBtn">أرسل لي الدليل الآن</button>
          <p id="plStatus" role="status" style="margin-top:12px;font-weight:700;"></p>
          <div hidden><label>الموقع الإلكتروني <input name="website" tabindex="-1" autocomplete="off"></label></div>
          <a id="plDownload" class="button" target="_blank" rel="noopener" hidden>فتح / تحميل الدليل الآن</a>
        </form>
        <script>
        (function(){
          var f=document.getElementById('productLeadForm'),b=document.getElementById('plBtn'),s=document.getElementById('plStatus'),d=document.getElementById('plDownload');
          f.addEventListener('submit',async function(e){
            e.preventDefault();b.disabled=true;s.textContent='جاري التسجيل…';
            try{
              var r=await fetch('/api/campaign-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name.value.trim(),email:f.email.value.trim(),role:f.role.value,website:f.elements.website.value,consent:true,source:'website',campaign:'${escape(item.slug)}'})});
              var receipt=await r.json();
              if(!r.ok||!receipt.download)throw new Error((receipt&&receipt.error)||'تعذّر التسجيل حالياً. حاول مرة أخرى.');
              d.href=receipt.download;
              s.textContent='تم التسجيل. يمكنك التحميل من الزر بالأسفل.';
              d.hidden=false;
            }catch(err){s.textContent=(err&&err.message)||'تعذّر التسجيل حالياً. حاول مرة أخرى.';b.disabled=false;}
          });
        })();
        </script>
      </div>`
    : `<div id="download" style="margin-top:24px;"><article><h2>التسجيل في الكورس</h2><p>ابدأ الآن بالوصول الفوري لجميع الدروس والتطبيقات العملية.</p>${hasExternalLink ? `<a class="button" href="${escape(item.link)}" target="_blank" rel="noopener">التفاصيل والتسجيل الآن</a>` : '<a class="button" href="/#/courses">عرض تفاصيل التسجيل</a>'}</article></div>`;

  const body = `
  <nav aria-label="مسار الصفحة"><ol class="breadcrumb">
    <li><a href="/blog">المحتوى والمنتجات</a></li><li>/</li>
    <li><a href="${isGuide ? '/blog' : '/courses/'}">${isGuide ? 'الأدلة المجانية' : 'الكورسات'}</a></li><li>/</li>
    <li aria-current="page">${escape(item.title)}</li>
  </ol></nav>

  <header class="product-hero">
    <div>
      <span class="kicker">${isGuide ? 'دليل عملي مجاني' : 'كورس تدريبي'}</span>
      <h1 style="font-size:clamp(1.75rem,4vw,2.5rem);">${escape(item.title)}</h1>
      <p style="font-size:17.5px;">${escape(item.description)}</p>
      <div class="price-box">
        <div>
          <small style="display:block;color:var(--faint);font-weight:700;">السعر</small>
          <span class="price-tag">${isGuide ? 'مجاني' : (item.price ? escape(item.price) + '$' : 'التفاصيل بالداخل')}</span>
        </div>
        <a class="button" style="margin:0;" href="#download">${isGuide ? 'حمّله مجاناً ↓' : 'سجّل الآن ↓'}</a>
      </div>
    </div>
    <div>
      <img class="product-cover" src="${escape(thumb)}" alt="${escape(item.cover_alt || item.title)}" loading="eager">
    </div>
  </header>

  <article>
    ${tldrHtml}
    <h2>شو بتلاقي جوّا؟</h2>
    <div class="article-text">${bodyHtml}</div>
    ${renderFaqSection(item.faqs)}
  </article>

  ${actionArea}`;

  const mainEntity = isGuide
    ? { '@type': 'CreativeWork', name: item.title, description: seoDesc, image: ogImg, author: { '@id': `${origin}/#nawaf` }, url: fullUrl }
    : {
        '@type': 'Course',
        name: item.title,
        description: seoDesc,
        image: ogImg,
        provider: { '@id': `${origin}/#nawaf` },
        offers: item.price ? { '@type': 'Offer', price: String(item.price), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: fullUrl } : undefined,
        url: fullUrl
      };

  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema
    ? { '@context': 'https://schema.org', '@graph': [mainEntity, faqSchema] }
    : { '@context': 'https://schema.org', ...mainEntity };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, '', hasTranslation(item));
}

// Article-end request form (2026-12-15): fields adapt to the article's
// audience — individual / company / institute — detected from the article's
// own title, description, slug and link; the reader can switch type, and the
// fields follow. Submissions POST to /api/article-request and land in the
// admin dashboard (workshop_requests).
function articleAudience(item) {
  const hay = `${item.slug || ''} ${item.title || ''} ${item.description || ''} ${item.link || ''}`;
  if (/معهد|معاهد|institute|مدارس|مدرسة/.test(hay)) return 'institute';
  if (/شرك|فرق العمل|أتمتة الأعمال|موظف|companies|business|automation/.test(hay)) return 'company';
  return 'individual';
}

function renderArticleForm(item) {
  const audience = articleAudience(item);
  const sel = type => (audience === type ? ' selected' : '');
  return `<section class="article-request" aria-label="اطلب الخدمة" style="margin-top:26px;padding:22px;border:1px solid var(--line);border-radius:16px;">
          <h2 style="margin:0 0 8px;">اطلب الخدمة مباشرة</h2>
          <p style="margin:0 0 16px;color:var(--muted);">عبّي النموذج وبيوصلنا طلبك للوحة التحكم، ومنتواصل معك بأقرب وقت.</p>
          <form id="articleRequestForm">
            <label for="arAudience">أنت تمثل</label>
            <select id="arAudience" name="audience" required>
              <option value="individual"${sel('individual')}>فرد</option>
              <option value="company"${sel('company')}>شركة</option>
              <option value="institute"${sel('institute')}>معهد / جهة تعليمية</option>
            </select>
            <label for="arName">الاسم</label>
            <input id="arName" name="name" required minlength="2" maxlength="120" placeholder="اسمك الكريم">
            <div data-aud="company institute">
              <label for="arOrg" data-org-label>اسم الشركة</label>
              <input id="arOrg" name="organization" maxlength="150" placeholder="اسم الجهة">
            </div>
            <label for="arContact">وسيلة التواصل (واتساب أو بريد)</label>
            <input id="arContact" name="contact" required maxlength="150" placeholder="+963 … أو you@example.com">
            <div data-aud="company">
              <label for="arTeam">حجم الفريق تقريباً</label>
              <input id="arTeam" name="team_size" maxlength="60" placeholder="مثال: 10–20 موظفاً">
            </div>
            <div data-aud="institute">
              <label for="arTeachers">عدد المعلمين / المتدربين تقريباً</label>
              <input id="arTeachers" name="teachers_count" type="number" min="1" max="10000" placeholder="مثال: 25">
              <label for="arCity">المدينة / الدولة</label>
              <input id="arCity" name="city" maxlength="80" placeholder="المدينة">
            </div>
            <label for="arService">الخدمة المطلوبة</label>
            <select id="arService" name="service" required></select>
            <label for="arNeed">وصف الاحتياج</label>
            <textarea id="arNeed" name="need" rows="4" maxlength="800" placeholder="شو بدك تحقق بالضبط؟"></textarea>
            <label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;"><input type="checkbox" name="consent" required style="width:auto;margin-top:4px;"> أوافق على استخدام بيانات التواصل للرد على طلبي.</label>
            <div hidden><label>الموقع الإلكتروني <input name="website" tabindex="-1" autocomplete="off"></label></div>
            <button type="submit" id="arBtn" style="margin-top:14px;">أرسل الطلب</button>
            <p id="arStatus" role="status" style="margin-top:12px;font-weight:700;"></p>
          </form>
          <script>
          (function(){
            var f=document.getElementById('articleRequestForm'),b=document.getElementById('arBtn'),s=document.getElementById('arStatus');
            var services={individual:['استشارة','تواصل عام'],company:['تدريب شركة','أتمتة','استشارة'],institute:['الذكاء الاصطناعي للمعلمين','تدريب معلمين','استشارة']};
            function sync(){
              var type=f.audience.value;
              f.querySelectorAll('[data-aud]').forEach(function(el){el.hidden=el.getAttribute('data-aud').split(' ').indexOf(type)===-1;});
              f.organization.required=(type!=='individual');
              var lbl=f.querySelector('[data-org-label]');
              if(lbl)lbl.textContent=(type==='institute'?'اسم المعهد / الجهة التعليمية':'اسم الشركة');
              f.service.innerHTML=services[type].map(function(v){return '<option>'+v+'</option>';}).join('');
            }
            f.audience.addEventListener('change',sync);sync();
            f.addEventListener('submit',async function(e){
              e.preventDefault();b.disabled=true;s.textContent='جاري إرسال الطلب…';
              try{
                var payload={audience:f.audience.value,name:f.name.value.trim(),contact:f.contact.value.trim(),organization:f.organization.value.trim(),service:f.service.value,need:f.need.value.trim(),team_size:f.team_size.value.trim(),teachers_count:f.teachers_count.value,city:f.city.value.trim(),consent:f.consent.checked,website:f.elements.website.value,article_slug:'${escape(item.slug)}',article_title:${JSON.stringify(String(item.title || ''))}};
                var r=await fetch('/api/article-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
                var receipt=await r.json().catch(function(){return {};});
                if(!r.ok||!receipt.ok)throw new Error(receipt.error||'تعذّر إرسال الطلب حالياً. حاول مرة أخرى أو تواصل واتساب.');
                s.textContent='وصلنا طلبك، شكراً إلك. منتواصل معك بأقرب وقت.';
                f.reset();f.audience.value=payload.audience;sync();
              }catch(err){s.textContent=(err&&err.message)||'تعذّر إرسال الطلب حالياً.';}
              b.disabled=false;
            });
          })();
          </script>
        </section>`;
}


/* CTA نهاية المقال حسب تصنيفه (2026-12-15) — قابل لإعادة الاستخدام:
   مقال شركات → صفحة الشركات مع تحديد الخدمة، معهد → صفحة المعاهد،
   فرد → الكورسات. لا يغيّر نص المقال نفسه. */
function renderArticleCta(item, lang = 'ar') {
  const audience = articleAudience(item);
  const hay = `${item.slug || ''} ${item.title || ''}`;
  const isAutomation = /أتمتة|automation/.test(hay);
  const C = lang === 'en' ? {
    h: 'Want to apply this in your company?',
    p: 'Book a free 30-minute online consultation in Arabic, or explore company team training, process automation, and the integrated solution.',
    btn: 'Book a free consultation', href: '/en/companies#companies-form',
    btn2: isAutomation ? 'AI automation & WhatsApp agent service' : 'Explore company solutions',
    href2: isAutomation ? '/en/services/ai-automation' : '/en/companies'
  } : audience === 'company' ? {
    h: 'بدك تطبّق هاد بشركتك؟',
    p: 'احجز استشارة مجانية 30 دقيقة أونلاين بالعربية، أو استكشف حلول تدريب فرق الشركات وأتمتة العمليات والحل المتكامل.',
    btn: 'احجز استشارة مجانية لشركتك',
    href: `/companies?service=${encodeURIComponent(isAutomation ? 'أتمتة العمليات والأنظمة الذكية' : 'تدريب الموظفين والقيادات')}#companies-form`,
    btn2: isAutomation ? 'خدمة أتمتة الأعمال ووكيل واتساب' : 'استكشف حلول الشركات', href2: isAutomation ? '/services/ai-automation' : '/companies'
  } : audience === 'institute' ? {
    h: 'بدك تقدّم هاد لمعلمي معهدك؟',
    p: 'برنامج «الذكاء الاصطناعي للمعلمين» يُقدَّم عبر المعاهد والمدارس ببرنامج مباشر بالعربية.',
    btn: 'ناقش شراكة تدريبية لمعهدك', href: '/institutes',
    btn2: 'تفاصيل برنامج المعاهد', href2: '/institutes'
  } : {
    h: 'بدك تطبّق هاد بشغلك؟',
    p: 'تصفّح الكورسات العملية بالعربية، أو تواصل واتساب لأي استفسار.',
    btn: 'تصفّح الكورسات', href: '/courses',
    btn2: 'تواصل واتساب', href2: 'https://wa.me/963985323170'
  };
  return `<section class="article-cta" aria-label="الخطوة التالية" style="margin-top:26px;padding:22px;border:1px solid var(--line);border-radius:16px;text-align:center;">
          <h2 style="margin:0 0 8px;">${escape(C.h)}</h2>
          <p style="margin:0 0 16px;color:var(--muted);">${escape(C.p)}</p>
          <p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:0 0 18px;">
            <a class="button" style="margin:0;" href="${escape(C.href)}">${escape(C.btn)}</a>
            <a class="button secondary" style="margin:0;" href="${escape(C.href2)}"${C.href2.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${escape(C.btn2)}</a>
          </p>
          <p style="margin:0 0 14px;color:var(--muted);">${lang === 'en' ? 'To request team training or process automation, message on WhatsApp:' : 'لطلب تدريب فريقك أو أتمتة عملية بشركتك، تواصل واتساب:'} <a href="https://wa.me/963985323170" target="_blank" rel="noopener" dir="ltr" style="font-weight:800;">+963 985 323 170</a></p>`;
}

function detail(item, lang = 'ar', entries = []) {
  item = teacherCoursePublicView(item);
  const isEn = lang === 'en';
  const T = isEn ? {
    summary: 'At a glance', contents: 'In this article', published: 'Published', read: '', faq: 'Article tools',
    guide: 'Get the free prompt guide (Arabic)', external: 'Visit the linked resource', hub: 'All articles & guides', hubPath: '/en/blog',
    share: 'Share this article', copy: 'Copy link', copied: 'Link copied', whatsapp: 'WhatsApp', telegram: 'Telegram',
    author: 'About the author', authorDesc: 'AI systems trainer and business automation developer, founder of Manasa Digital.', about: 'About Nawaf →', related: 'Related articles'
  } : {
    summary: 'الخلاصة', contents: 'محتويات المقال', published: 'نُشر في', read: ' قراءة', faq: 'أدوات المقال',
    guide: 'حمّل دليل البرومبتات المجاني', external: 'افتح المرجع المرتبط', hub: 'كل المقالات والأدلة', hubPath: '/blog',
    share: 'شارك المقال', copy: 'نسخ الرابط', copied: 'تم النسخ', whatsapp: 'واتساب', telegram: 'تيليغرام',
    author: 'عن الكاتب', authorDesc: 'مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال، ومؤسس Manasa Digital.', about: 'عن نواف ←', related: 'مقالات ذات صلة'
  };
  if (item.type === 'guide' || item.type === 'course') {
    return renderProductDetail(item, lang);
  }
  const fullUrl = origin + item.path;
  const thumb = thumbOf(item);
  const absImg = thumb.startsWith('http') ? thumb : origin + thumb;
  const ogImg = item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image) ? absImg : (item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg);
  const shareText = encodeURIComponent(`${item.title} — ${authorOf(lang)}`);
  const shareUrl = encodeURIComponent(fullUrl);
  const prepared = prepareArticleBody(item);
  const { html: bodyHtml, toc } = renderArticleBody(prepared.body, lang);
  const seoTitle = item.meta_title || item.title;
  const seoDesc = item.meta_description || item.description;

  const tldrHtml = prepared.showTldr
    ? `<div class="tldr-box"><b>${T.summary}</b><p>${renderInline(item.tldr)}</p></div>`
    : '';

  const tocCard = toc.length
    ? `<div class="side-card"><h3>${T.contents}</h3><ul class="toc-list">${toc.map(t => `<li${t.level === 3 ? ' class="toc-sub"' : ''}><a href="#${t.id}">${escape(t.heading)}</a></li>`).join('')}</ul></div>`
    : '';

  const related = entries.filter(entry => entry.type === 'article' && entry.slug !== item.slug)
    .map(entry => ({ entry, rank: entry.slug.split('-').filter(w => w !== 'ai' && item.slug.split('-').includes(w)).length }))
    .filter(({ rank }) => rank > 0).sort((a, b) => b.rank - a.rank).slice(0, 3).map(({ entry }) => entry);
  const relatedHtml = related.length ? `<section class="article-related"><h2>${T.related}</h2><ul class="article-related-list">${related.map(link => `<li><a href="${escape(link.path)}">${escape(link.title)}</a></li>`).join('')}</ul></section>` : '';
  const body = `
  <div class="article-layout">
    <div>
      <header class="article-header">
        <h1>${escape(item.title)}</h1>
        <p class="article-lead">${escape(item.description)}</p>
        <div class="article-meta">
          <span class="article-byline">${isEn ? 'By' : 'بقلم'} <a href="${isEn ? '/en/about' : '/about'}" rel="author">${authorOf(lang)}</a></span>
          <span>·</span>
          <span>${T.published} <time datetime="${escape(item.date)}">${escape(item.date)}</time></span>
          <span>·</span>
          <span>${isEn ? readingTimeEn(item.body) : readingTime(item.body) + T.read}</span>
          <span>·</span>
          <span class="badge">#${escape((isEn ? typeLabelsEn : typeLabels)[item.type] || (isEn ? 'Content' : 'محتوى'))}</span>
        </div>
      </header>
      <article>
        <div class="article-cover-frame"><img src="${escape(thumb)}" alt="${escape(item.cover_alt || item.title)}"${/article-cover-[a-z0-9-]+\.png(?:\?|$)/i.test(thumb) ? ' width="1200" height="630"' : ''} fetchpriority="high"></div>
        ${tldrHtml}
        <div class="article-text">${bodyHtml}</div>
        ${renderFaqSection(item.faqs, lang)}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px;padding-top:16px;border-top:1px solid var(--line);">
          ${item.slug === 'ai-lesson-plan' ? `<a class="button" href="/#guide">${T.guide}</a>` : ''}
          ${item.link && /^https:\/\//.test(item.link) ? `<a class="button" href="${escape(item.link)}" target="_blank" rel="noopener">${T.external}</a>` : ''}
          <a class="button secondary" href="${T.hubPath}">${T.hub}</a>
        </div>
        ${relatedHtml}
        ${isEn ? '' : renderArticleForm(item)}
        ${renderArticleCta(item, lang)}
          <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap;">
            <a href="https://www.instagram.com/noaf.ai" target="_blank" rel="noopener" aria-label="إنستغرام نواف البوسطة" title="إنستغرام" style="display:inline-flex;width:48px;height:48px;border-radius:50%;align-items:center;justify-content:center;border:1px solid var(--line);color:inherit;"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
            <a href="https://www.facebook.com/noafai" target="_blank" rel="noopener" aria-label="فيسبوك نواف البوسطة" title="فيسبوك" style="display:inline-flex;width:48px;height:48px;border-radius:50%;align-items:center;justify-content:center;border:1px solid var(--line);color:inherit;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5z"/></svg></a>
            <a href="https://www.linkedin.com/in/noaf-albostaa-47691b425/" target="_blank" rel="noopener" aria-label="لينكدإن نواف البوسطة" title="لينكدإن" style="display:inline-flex;width:48px;height:48px;border-radius:50%;align-items:center;justify-content:center;border:1px solid var(--line);color:inherit;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.7 4.8 6.1V21h-4v-5.5c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9z"/></svg></a>
            <a href="https://wa.me/963985323170" target="_blank" rel="noopener" aria-label="واتساب نواف البوسطة" title="واتساب" style="display:inline-flex;width:48px;height:48px;border-radius:50%;align-items:center;justify-content:center;border:1px solid var(--line);color:inherit;"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg></a>
          </div>
          <p style="margin:14px 0 0;color:var(--muted);">تابعني: noaf.ai</p>
        </section>
      </article>
    </div>

    <aside class="article-sidebar" aria-label="${T.faq}">
      <div class="side-card">
        <h3>${T.share}</h3>
        <div class="share-row">
          <a class="share-btn" href="https://wa.me/?text=${shareText}%20${shareUrl}" target="_blank" rel="noopener">${T.whatsapp}</a>
          <a class="share-btn" href="https://t.me/share/url?url=${shareUrl}&text=${shareText}" target="_blank" rel="noopener">${T.telegram}</a>
          <a class="share-btn" href="https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}" target="_blank" rel="noopener">X</a>
          <a class="share-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noopener">LinkedIn</a>
          <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener">Facebook</a>
          <button type="button" class="share-btn" onclick="navigator.clipboard&&navigator.clipboard.writeText('${escape(fullUrl)}').then(()=>{this.textContent='${T.copied} ✓'})">${T.copy}</button>
        </div>
      </div>

      ${tocCard}

      <div class="side-card">
        <h3>${T.author}</h3>
        <div class="author-mini">
          <img src="/assets/nawaf-portrait.webp" alt="${authorOf(lang)}" width="52" height="52">
          <div>
            <b>${authorOf(lang)}</b>
            <p>${T.authorDesc}</p>
            <a href="${isEn ? '/en/about' : '/about'}" style="font-size:13.5px;font-weight:800;">${T.about}</a>
          </div>
        </div>
      </div>
    </aside>
  </div>`;

  const articleSchema = {
    '@type': 'BlogPosting',
    headline: seoTitle,
    description: seoDesc,
    datePublished: item.date,
    dateModified: item.updated_at || item.date,
    image: ogImg,
    author: { '@id': `${origin}/#nawaf` },
    mainEntityOfPage: fullUrl
  };
  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: isEn ? 'Home' : 'الرئيسية', item: `${origin}${isEn ? '/en' : '/'}` },
      { '@type': 'ListItem', position: 2, name: isEn ? 'Articles' : 'المقالات', item: `${origin}${isEn ? '/en/blog' : '/blog'}` },
      { '@type': 'ListItem', position: 3, name: item.title, item: fullUrl }
    ]
  };
  const faqSchema = buildFaqSchema(item.faqs);
  const schema = { '@context': 'https://schema.org', '@graph': [articleSchema, breadcrumbSchema, ...(faqSchema ? [faqSchema] : [])] };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, item.date || 'article', hasTranslation(item));
}

/* بطاقة كورس غنية — صورة غلاف أصلية + الجمهور + المستوى + طريقة التدريب
   + المدة + السعر المعتمد + حالة التسجيل + زر التفاصيل. تُقرأ البيانات من
   course_data (لوحة الإدارة / Supabase)؛ والكورس المميز الوحيد الحي
   (الذكاء الاصطناعي للمعلمين) يحمل بياناته في `featured` أعلاه.
   بلا فلاتر — عدد الكورسات قليل. بطاقة بلا غلاف أصلي تُبنى نصية
   (لا صورة احتياطية عامة ولا Placeholder). */
const COURSE_COVER = '/assets/digital-teacher-01.webp'; // صورة ورشة المعلم الرقمي الحقيقية — غلاف كورس المعلمين
const courseCoverOf = item => {
  const cd = item.course_data && typeof item.course_data === 'object' ? item.course_data : {};
  if (item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image)) return { src: item.cover_image, dims: '' };
  if (cd.cover && /^(?:https:\/\/|\/assets\/)/.test(cd.cover)) return { src: cd.cover, dims: cd.cover === COURSE_COVER ? ' width="945" height="516"' : '' };
  if (item.slug === 'ai-for-teachers') return { src: COURSE_COVER, dims: ' width="945" height="516"' };
  return null;
};

const courseCard = (item, lang = 'ar') => {
  item = teacherCoursePublicView(item);
  const isEn = lang === 'en';
  const cd = item.course_data && typeof item.course_data === 'object' ? item.course_data : {};
  const en = isEn && item.en_card && typeof item.en_card === 'object' ? item.en_card : null;
  const title = en?.title || item.title;
  const desc = en?.description || item.description;
  const cover = courseCoverOf(item);
  const meta = [
    [isEn ? 'Audience' : 'الجمهور', en?.audience || cd.audience],
    [isEn ? 'Level' : 'المستوى', en?.level || cd.level],
    [isEn ? 'Format' : 'طريقة التدريب', en?.method || cd.method],
    [isEn ? 'Duration' : 'المدة', en?.duration || cd.duration]
  ].filter(([, v]) => v);
  const price = item.price ? `${escape(item.price)}$` : '';
  const compare = cd.compare_price ? `<span class="compare-price">${escape(cd.compare_price)}$</span>` : '';
  const status = en?.status || cd.status;
  return `<article class="academy-card">
    ${cover ? `<div class="card-media"><img src="${escape(cover.src)}"${cover.dims} alt="${escape(item.cover_alt || title)}" loading="lazy"></div>` : ''}
    <div>
      <span class="badge">${escape(isEn ? 'Course' : 'كورس')}</span>
      <h3><a href="${escape(item.path)}">${escape(title)}</a></h3>
      <p>${escape(desc)}</p>
      ${meta.length ? `<dl style="margin:14px 0 0;display:grid;gap:6px;font-size:14.5px;">${meta.map(([k, v]) => `<div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">${escape(k)}:</dt><dd style="margin:0;color:var(--ink);font-weight:600;">${escape(v)}</dd></div>`).join('')}</dl>` : ''}
    </div>
    <div style="margin-top:18px;">
      ${price ? `<p style="margin:0 0 4px;"><small style="display:block;color:var(--faint);font-weight:700;">${escape(isEn ? 'Price' : 'السعر')}</small>${compare}<span class="price-tag">${price}</span></p>` : ''}
      ${status ? `<p style="margin:0 0 12px;"><span class="status-pill">${escape(status)}</span></p>` : ''}
      <a class="button" style="margin:0;" href="${escape(item.path)}">${escape(isEn ? 'View Details →' : 'عرض التفاصيل ←')}</a>
    </div>
  </article>`;
};

const cards = (entries, type, lang = 'ar') => {
  const isEn = lang === 'en';
  const items = [...entries.filter(entry => entry.slug !== 'ai-for-teachers'), ...featured.filter(item => !entries.some(entry => entry.path === item.path && entry.slug !== 'ai-for-teachers'))].filter(item => item.type === type);
  const intro = isEn
    ? `<p style="color:var(--muted);max-width:720px;">Practical recorded courses in Arabic — every course ends with ready outputs you use in your daily work. Registration is manual via WhatsApp, with a 7-day refund guarantee.</p>`
    : `<p style="color:var(--muted);max-width:720px;">كورسات مسجلة بالعربية، تطبيقية من أول درس — كل كورس ينتهي بمخرجات جاهزة تستخدمها في عملك اليومي. التسجيل يدوياً عبر واتساب، مع ضمان استرجاع خلال 7 أيام.</p>`;
  const empty = items.length ? '' : `<div class="empty-state"><b>${escape(isEn ? 'No courses yet' : 'لا توجد كورسات بعد')}</b>${escape(isEn ? 'New courses will appear here as soon as they launch.' : 'ستظهر الكورسات الجديدة هنا فور إطلاقها.')}</div>`;
  const proof = isEn
    ? `<div class="ic-proof" aria-label="Training record"><div><b>+800</b><span>trainees</span></div><div><b>~90</b><span>courses</span></div><div><b>~130</b><span>workshops</span></div></div><p class="ic-note">We do not publish unverified testimonials or ratings — judge the course by its curriculum and sample outputs.</p>`
    : `<div class="ic-proof" aria-label="سجل التدريب"><div><b>+800</b><span>متدرب ومتدربة</span></div><div><b>~90</b><span>كورساً</span></div><div><b>~130</b><span>ورشة</span></div></div><p class="ic-note">لا نعرض شهادات أو تقييمات غير موثقة — احكم على الكورس من منهجه ونماذج مخرجاته.</p>`;
  const academy = isEn
    ? `<section class="academy-intro"><span class="kicker">Manasa Digital Academy — led by Nawaf Albosta</span><h2>Learn AI by building real outputs</h2>${intro}${proof}</section>`
    : `<section class="academy-intro"><span class="kicker">أكاديمية Manasa Digital بقيادة نواف البوسطة</span><h2>تعلّم الذكاء الاصطناعي بمخرجات حقيقية</h2>${intro}${proof}</section>`;
  const future = isEn ? '' : `<h2 style="margin:36px 0 4px;">مسارات قادمة</h2><p style="color:var(--muted);margin:0;">ليست متاحة للبيع بعد — سجّل اهتمامك وسنعلمك عند الإطلاق.</p><div class="future-tracks"><article class="future-track"><span class="badge">قادم</span><h3>منهجية AI Founder</h3><p>بناء منتج ذكاء اصطناعي من الفكرة إلى الإطلاق.</p><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد تسجيل اهتمامي بمسار AI Founder عند إطلاقه.')}" target="_blank" rel="noopener">سجّل اهتمامك عبر واتساب ←</a></article><article class="future-track"><span class="badge">قادم</span><h3>من الفكرة للدولار</h3><p>مسار عملي لتحويل الفكرة إلى دخل.</p><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد تسجيل اهتمامي بمسار من الفكرة للدولار عند إطلاقه.')}" target="_blank" rel="noopener">سجّل اهتمامك عبر واتساب ←</a></article></div>`;
  return `${academy}<div class="academy-grid">${items.map(item => courseCard(item, lang)).join('')}</div>${empty}${future}`;
};

function listing(entries, lang = 'ar') {
  const isEn = lang === 'en';
  // EN list shows only translated entries — never Arabic-only hardcoded cards as if translated.
  const allItems = isEn ? [...entries] : [...entries, ...featured.filter(f => f.type !== 'course')];
  const L = isEn ? {
    kicker: 'Content Hub',
    h1: 'Articles & Guides',
    desc: 'Practical articles and guides on using AI in daily work — for teachers, marketers, and content creators.',
    guideBtn: 'Get the free 5-prompt guide (Arabic)',
    byline: 'By <b>Nawaf Albosta</b> — founder of Manasa Digital',
    listH: 'Articles and guides list',
    filterLabel: 'Filter by topic',
    all: 'All topics',
    articles: '#Articles',
    guides: '#Guides & Templates',
    searchLabel: 'Search articles & guides',
    searchPh: 'Search articles & guides…',
    clear: 'Clear search and filter',
    emptyH: 'No results match your search.',
    emptyP: 'Try a shorter word, or clear the search and filter to show everything.',
    showAll: 'Show all',
    noscript: 'Search and filtering need JavaScript; the full list above works without it.',
    enNote: 'More articles are published in Arabic first; English versions appear here only when a full translation exists — nothing is machine-labelled as translated. See the <a href="/blog">Arabic articles hub</a>.',
    readMore: 'Read more →',
    authorLabel: 'Author card',
    authorH: 'About the author',
    authorRole: 'Nawaf Albosta — founder of Manasa Digital',
    authorBio: 'AI systems trainer and business automation developer. He writes from real training and building work: +800 trainees, ~90 courses, ~130 workshops. Delivered work is labelled delivered; experimental work is labelled experimental.',
    authorAlt: 'Nawaf Albosta — founder of Manasa Digital',
    authorLinks: '<a href="/en/about">Story and bio</a> · <a href="/en/works">Works</a> · <a href="/contact">Contact Manasa Digital</a>',
    nextH: 'From reading to applying',
    nextP: 'If you want to apply what you read to your team or business, these are the direct paths — no public service prices and no promised results.',
    nextLinks: [
      ['/en/services/ai-automation', 'AI business automation & WhatsApp agent', 'The automation service and WhatsApp customer-service assistant.'],
      ['/en/institutes', 'For institutes and schools', 'The AI for Teachers program as a training partnership.'],
      ['/industries/real-estate', 'Real estate sector (Arabic)', 'Lead qualification, viewing bookings, and sales-team training.'],
      ['/industries/ecommerce', 'E-commerce sector (Arabic)', 'Sorting customer conversations and following up orders.']
    ],
    ctaH: 'Want to apply what you read to your team or business?',
    ctaP: 'Start with a short consultation with Manasa Digital to define the need and the next step, with no obligation.',
    ctaBtn: 'Request a consultation'
  } : {
    kicker: 'مركز المحتوى والمقالات',
    h1: 'المقالات والأدلة',
    desc: 'مقالات وأدلة عملية عن توظيف الذكاء الاصطناعي في الشغل اليومي للمعلمين، المسوّقين، وصنّاع المحتوى.',
    guideBtn: 'حمّل دليل ٥ برومبتات مجاني',
    byline: 'بقلم <b>نواف البوسطة</b> — مؤسس Manasa Digital',
    listH: 'قائمة المقالات والأدلة',
    filterLabel: 'تصفية المواضيع',
    all: 'الكل',
    articles: 'مقالات',
    guides: 'أدلة',
    searchLabel: 'ابحث في المقالات والأدلة',
    searchPh: 'ابحث في المقالات والأدلة…',
    clear: 'مسح البحث والتصفية',
    emptyH: 'لا توجد نتائج مطابقة لبحثك.',
    emptyP: 'جرّب كلمة أقصر، أو امسح البحث والتصفية لعرض كل المقالات والأدلة.',
    showAll: 'عرض الكل',
    noscript: 'البحث والتصفية يحتاجان جافاسكربت؛ القائمة كاملة معروضة أعلاه وروابطها تعمل دونها.',
    enNote: '',
    readMore: 'اقرأ المقال ←',
    authorLabel: 'بطاقة المؤلف',
    authorH: 'عن الكاتب',
    authorRole: 'نواف البوسطة — مؤسس Manasa Digital',
    authorBio: 'مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال. يكتب من تدريب وبناء فعليين: +800 متدرب ومتدربة، ~90 دورة، ~130 ورشة. ما هو منفّذ يُوصف منفّذاً، وما هو تجريبي يُوصف تجريبياً.',
    authorAlt: 'نواف البوسطة — مؤسس Manasa Digital',
    authorLinks: '<a href="/about">السيرة والقصة</a> · <a href="/works">معرض الأعمال</a> · <a href="/contact">تواصل مع Manasa Digital</a>',
    nextH: 'من القراءة إلى التطبيق',
    nextP: 'إذا أردت تطبيق ما تقرأه على فريقك أو عملك، فهذه المسارات المباشرة — دون أسعار علنية ودون وعود نتائج.',
    nextLinks: [
      ['/companies', 'حلول الشركات', 'تدريب فرق العمل وأتمتة العمليات وحل متكامل.'],
      ['/services/ai-automation', 'أتمتة الأعمال ووكيل واتساب', 'خدمة الأتمتة ومساعد خدمة العملاء على واتساب.'],
      ['/services/whatsapp-customer-service', 'خدمة عملاء واتساب', 'فرز المحادثات وردود معتمدة وإسناد للمختص.'],
      ['/services/lead-qualification-sales', 'تأهيل العملاء والمبيعات', 'تصنيف أولوية العملاء ومتابعة الفرص.'],
      ['/industries/real-estate', 'قطاع العقارات', 'تأهيل العملاء وحجز المعاينات وتدريب فرق المبيعات.'],
      ['/industries/ecommerce', 'قطاع التجارة الإلكترونية', 'فرز محادثات العملاء ومتابعة الطلبات.'],
      ['/institutes', 'للمعاهد والمدارس', 'برنامج الذكاء الاصطناعي للمعلمين بصيغة شراكة تدريبية.'],
      ['/courses/ai-for-teachers', 'كورس الذكاء الاصطناعي للمعلمين', 'كورس مسجّل للتحضير والشرح والتقييم.']
    ],
    ctaH: 'تريد تطبيق ما قرأته على فريقك أو عملك؟',
    ctaP: 'ابدأ باستشارة قصيرة مع Manasa Digital نحدد فيها الاحتياج والخطوة التالية، دون أي التزام.',
    ctaBtn: 'اطلب استشارة'
  };

  // Category comes from the CMS `category` field only (string or array of
  // strings). No category on an entry = it is classified by content type
  // alone; a category is never guessed from title, slug, or audience.
  const catsOf = item => {
    const raw = item.category;
    const list = Array.isArray(raw) ? raw : (typeof raw === 'string' && raw.trim() ? [raw] : []);
    return [...new Set(list.map(c => String(c).trim()).filter(Boolean))];
  };
  const catToken = new Map(); // category label -> filter token
  const usedTokens = new Set(['all', 'article', 'guide']);
  const tokenOf = label => {
    if (!catToken.has(label)) {
      let token = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      if (!token || usedTokens.has(token)) token = 'cat-' + (catToken.size + 1);
      while (usedTokens.has(token)) token += '-x';
      usedTokens.add(token);
      catToken.set(label, token);
    }
    return catToken.get(label);
  };
  const catCounts = new Map();
  allItems.forEach(item => catsOf(item).forEach(label => {
    tokenOf(label);
    catCounts.set(label, (catCounts.get(label) || 0) + 1);
  }));
  const counts = {
    all: allItems.length,
    article: allItems.filter(i => i.type === 'article').length,
    guide: allItems.filter(i => i.type === 'guide').length
  };
  const pill = (filter, label, count, active) =>
    `<li><button type="button" class="dp-pill${active ? ' active' : ''}" data-filter="${escape(filter)}" aria-pressed="${active ? 'true' : 'false'}">${escape(label)} (${count})</button></li>`;
  const pills = [
    pill('all', L.all, counts.all, true),
    counts.article ? pill('article', L.articles, counts.article, false) : '',
    counts.guide ? pill('guide', L.guides, counts.guide, false) : '',
    ...[...catCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([label, count]) => pill(tokenOf(label), label, count, false))
  ].join('');

  const typeLabel = item => isEn ? (typeLabelsEn[item.type] || 'Content') : (typeLabels[item.type] || 'محتوى');
  const cards = allItems.map(item => {
    const cats = catsOf(item);
    const searchText = (item.title + ' ' + item.description + (cats.length ? ' ' + cats.join(' ') : '')).toLowerCase();
    return `
    <article class="dp-card" data-type="${escape(item.type)}" data-cat="${escape(cats.map(tokenOf).join(' '))}" data-search="${escape(searchText)}">
      ${item.type === 'article' && item.cover_image ? `<img class="md-cover" loading="lazy" width="1200" height="630" src="${escape(thumbOf(item))}" alt="${escape(item.cover_alt || item.title)}">` : ''}
      <div class="dp-card-top"><span class="dp-badge">${escape(typeLabel(item))}</span>${cats.map(c => `<span class="dp-cat">${escape(c)}</span>`).join('')}</div>
      <h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3>
      <p>${escape(item.description)}</p>
      <div class="dp-card-foot"><span class="dp-byline">${L.byline.split(' — ')[0]}</span>${item.date ? `<span class="dp-date">${escape(item.date)}</span>` : ''}</div>
      <a class="dp-read" href="${escape(item.path)}">${escape(L.readMore)}</a>
    </article>`;
  }).join('');

  const body = `
  <div class="page-intro">
    <span class="kicker">${escape(L.kicker)}</span>
    <h1>${escape(L.h1)}</h1>
    <p>${escape(L.desc)}</p>
    <p class="dp-byline">${L.byline}</p>
    <a class="button" href="/#guide">${escape(L.guideBtn)}</a>
  </div>

  <section aria-labelledby="dp-list-h">
    <h2 id="dp-list-h" class="dp-sr">${escape(L.listH)}</h2>
    <div class="dp-filterbar">
      <ul class="dp-pills" aria-label="${escape(L.filterLabel)}">${pills}</ul>
      <div class="dp-searchwrap">
        <label for="dpSearch">${escape(L.searchLabel)}</label>
        <input type="search" id="dpSearch" class="dp-search" placeholder="${escape(L.searchPh)}" autocomplete="off">
        <button type="button" id="dpClear" class="dp-clear" hidden>${escape(L.clear)}</button>
      </div>
    </div>
    <p id="dpCount" class="dp-count" role="status" aria-live="polite"></p>
    <div class="dp-grid" id="dpGrid">${cards}
    </div>
    <div id="dpEmpty" class="dp-empty" hidden>
      <h3>${escape(L.emptyH)}</h3>
      <p>${escape(L.emptyP)}</p>
      <button type="button" id="dpEmptyClear" class="dp-clear">${escape(L.showAll)}</button>
    </div>
    <noscript><p class="dp-note">${escape(L.noscript)}</p></noscript>
    ${L.enNote ? `<p class="dp-note">${L.enNote}</p>` : ''}
  </section>

  <aside class="dp-author" aria-label="${escape(L.authorLabel)}">
    <img src="/assets/nawaf-portrait.webp" alt="${escape(L.authorAlt)}" width="112" height="112" loading="lazy">
    <div>
      <h2>${escape(L.authorH)}</h2>
      <p class="dp-role">${escape(L.authorRole)}</p>
      <p>${escape(L.authorBio)}</p>
      <p class="dp-author-links">${L.authorLinks}</p>
    </div>
  </aside>

  <section class="dp-next" aria-labelledby="dp-next-h">
    <h2 id="dp-next-h">${escape(L.nextH)}</h2>
    <p>${escape(L.nextP)}</p>
    <div class="dp-linkgrid">
      ${L.nextLinks.map(([href, title, text]) => `<a href="${escape(href)}"><b>${escape(title)}</b><span>${escape(text)}</span></a>`).join('\n      ')}
    </div>
  </section>

  <section class="cta-block" aria-labelledby="dp-blog-cta-h">
    <h2 id="dp-blog-cta-h">${escape(L.ctaH)}</h2>
    <p>${escape(L.ctaP)}</p>
    <a class="btn cta-primary" href="/contact">${escape(L.ctaBtn)}</a>
  </section>`;

  return page(lang === 'en' ? 'Articles & Guides' : 'المقالات والأدلة', lang === 'en' ? 'Practical AI articles and guides for daily work: lesson prep, exams, presentations, team training, and business automation — written from real practice.' : 'مقالات وأدلة عملية عن الذكاء الاصطناعي في الشغل اليومي: تحضير الدروس، الاختبارات، العروض، تدريب فرق العمل، وأتمتة الأعمال — من ممارسة حقيقية.', lang === 'en' ? '/en/blog' : '/blog', body, null, true, '', lang);
}

function renderLlmsTxt(entries) {
  entries = entries.map(teacherCoursePublicView);
  const articles = entries.filter(e => e.type === 'article');
  const guides = entries.filter(e => e.type === 'guide');
  const courses = entries.filter(e => e.type === 'course');

  return [
    '# نواف البوسطة — الذكاء الاصطناعي في الشغل اليومي',
    '',
    '> موقع نواف أحمد الإبراهيم البوسطة، مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا — متخصص في الذكاء الاصطناعي منذ 2023، و+800 متدرب ومتدربة، و90 دورة و130 ورشة تقريباً. يقدم محتوى عملياً بالعربية، وأدلة برومبتات مجانية، وتدريب للأفراد من صنّاع محتوى وروّاد أعمال ومعلمين، وبرامج شراكة تدريبية للمعاهد، وتدريب وأتمتة للشركات.',
    '',
    '## الصفحات الأساسية',
    `- [الرئيسية](${origin}/): تدريب فرق المعاهد والشركات على الذكاء الاصطناعي وأتمتة العمل.`,
    `- [للمعاهد والمدارس](${origin}/institutes): شراكة تدريبية للمعاهد — برنامج الذكاء الاصطناعي للمعلمين، مع دليل PDF.`,
    `- [تدريب الذكاء الاصطناعي للشركات وأتمتة الأعمال](${origin}/companies): تدريب الموظفين والقيادات، أتمتة العمليات والأنظمة الذكية، أو حل متكامل يبني النظام ويدرّب الفريق على استخدامه. استشارة مجانية 30 دقيقة.`,
    `- [من أنا](${origin}/about): قصة نواف البوسطة ورسالته في التدريب العملي.`,
    `- [المقالات والأدلة](${origin}/blog): مركز المحتوى والمقالات.`,
    `- [أتمتة الأعمال ووكيل واتساب الذكي](${origin}/services/ai-automation): خدمة أتمتة العمليات ومساعد خدمة العملاء على واتساب للشركات، تبدأ باستشارة مجانية 30 دقيقة.`,
    `- [حلول الشركات العقارية](${origin}/industries/real-estate): تأهيل العملاء ومتابعة الفرص وحجز المعاينات وتدريب فرق المبيعات العقارية.`,
    `- [حلول المتاجر الإلكترونية](${origin}/industries/ecommerce): فرز محادثات العملاء ومتابعة الطلبات والجملة للمتاجر الإلكترونية.`,
    `- [أتمتة واتساب وخدمة العملاء](${origin}/services/whatsapp-customer-service): فرز المحادثات وردود معتمدة وإسناد للمختص مع قياس زمن الرد.`,
    `- [تأهيل العملاء والمبيعات](${origin}/services/lead-qualification-sales): تصنيف أولوية العملاء ومتابعة الفرص وتدريب فرق المبيعات.`,
    `- [الكورسات](${origin}/courses): الكورسات التدريبية المسجلة.`,
    `- [التواصل والحجز](${origin}/contact): حجز الاستشارات والتدريب.`,
    '',
    '## الكورسات والبرامج',
    `- [كورس الذكاء الاصطناعي للمعلمين](${origin}/courses/ai-for-teachers): تدريب تطبيقي لتحضير الدروس والشرح والتقييم.`,
    `- [مسار المسوقين وصنّاع المحتوى](${origin}/tracks/marketers): أدلة وحملات ومحتوى تسويقي بالذكاء الاصطناعي.`,
    `- [برنامج الذكاء الاصطناعي للمعلمين للمعاهد](${origin}/institutes): شراكة تدريبية للمعاهد — برنامج الذكاء الاصطناعي للمعلمين (6 جلسات مباشرة).`,
    ...courses.map(c => `- [${c.title}](${origin}${c.path}): ${c.description}`),
    '',
    '## الأدلة المجانية',
    `- [دليل تخطيط أول حملة](${origin}/campaign/): ورقة عمل لتحديد الجمهور وقياس النتائج.`,
    ...guides.map(g => `- [${g.title}](${origin}${g.path}): ${g.description}`),
    '',
    '## أحدث المقالات',
    ...articles.map(a => `- [${a.title}](${origin}${a.path}): ${a.description}`),
    `- [كيف تحوّل المنشور إلى فرصة تواصل؟](${origin}/campaign/article.html): من كتابة المنشور إلى قياس التسجيلات.`,
    '',
    '# Nawaf Albosta — AI Training & Workflow Automation (English)',
    `> Bilingual AI training hub by Nawaf Ahmed Albostaa — AI systems trainer and business automation developer (800+ trainees, 90 courses, 130 workshops since 2023).`,
    `- [English Home](${origin}/en)`,
    `- [For Institutes & Schools](${origin}/en/institutes)`,
    `- [For Companies & Automation](${origin}/en/companies)`,
    `- [Courses](${origin}/en/courses)`,
    `- [AI for Teachers Course](${origin}/en/courses/ai-for-teachers)`,
    ...withPaths(entries, 'en').map(item => `- [${item.title}](${origin}${item.path}): ${item.description}`)
  ].join('\n');
}

const INSTITUTE_PROGRAM = 'الذكاء الاصطناعي للمعلمين';
const INSTITUTE_BATCHES = ['دفعة داخلية', 'دفعة خارجية', 'دفعة مختلطة'];
const createCompaniesRenderer = require('./companies-page');
const COMPANY_SERVICES = createCompaniesRenderer.COMPANY_SERVICES;
const COMPANY_CONSULTATION = COMPANY_SERVICES[0].value;
/* نموذج طلب مشترك: المعاهد كما هي دون تغيير؛ الشركات بحقول موسعة
   (دولة، وسيلة مفضلة، حقول اختيارية) تُحفظ عبر api/workshop-request.js
   نفسه في workshop_requests. نوع الخدمة يُحدد تلقائياً من أزرار الأقسام
   (data-service) ومن روابط مباشرة ?service= عبر assets/sector-request.js. */
function renderSectorRequest(kind, heading, intro, button, lang) {
  const institute = kind === 'institute', en = lang === 'en';
  const id = institute ? 'b2b-form' : 'companies-form', tr = (ar,eng) => en ? eng : ar;
  const input=(key,label,name,extra='')=>`<div><label for="${id}-${key}">${label}</label><input id="${id}-${key}" name="${name}" ${extra}></div>`;
  const companyFields = `
    <div class="sector-fields">
      ${input('country',tr('الدولة','Country'),'country','required maxlength="80" autocomplete="country-name"')}
      <div><label for="coService">${tr('نوع الخدمة','Service type')}</label><select id="coService" name="service_type" required>${COMPANY_SERVICES.map(s=>`<option value="${escape(s.value)}"${s.value===COMPANY_CONSULTATION?' selected':''}>${escape(en?s.en:s.value)}</option>`).join('')}</select></div>
    </div>
    <fieldset class="sector-contact" aria-describedby="${id}-contact-help"><legend>${tr('وسيلة التواصل المفضلة','Preferred contact method')}</legend>
      <p id="${id}-contact-help">${tr('اختر الوسيلة المفضلة وأدخل بياناتها؛ يمكنك إدخال الوسيلتين معاً.','Choose your preferred method and enter its details; you may enter both.')}</p>
      <div class="sector-pref" role="radiogroup" aria-label="${tr('وسيلة التواصل المفضلة','Preferred contact method')}">
        <label><input type="radio" name="preferred_contact" value="whatsapp" checked> ${tr('واتساب','WhatsApp')}</label>
        <label><input type="radio" name="preferred_contact" value="email"> ${tr('البريد الإلكتروني','Email')}</label>
      </div>
      <div class="sector-fields">
        ${input('phone',tr('رقم واتساب','WhatsApp number'),'phone','type="tel" dir="ltr" maxlength="40" autocomplete="tel" placeholder="+963 …"')}
        ${input('email',tr('البريد الإلكتروني','Email'),'email','type="email" dir="ltr" maxlength="150" autocomplete="email" placeholder="you@company.com"')}
      </div>
    </fieldset>
    <div><label for="${id}-notes">${tr('وصف الاحتياج (اختياري)','Describe your need (optional)')}</label><textarea id="${id}-notes" name="notes" rows="3" maxlength="1000" placeholder="${tr('مثال: نريد أتمتة متابعة العملاء وتقارير المبيعات الأسبوعية…','e.g. We want to automate customer follow-up and weekly sales reports…')}"></textarea></div>
    <details class="sector-more"><summary>${tr('تفاصيل إضافية اختيارية تساعدنا قبل أول مكالمة','Optional extra details that help us before the first call')}</summary>
      <div class="sector-fields">
        ${input('employees',tr('عدد الموظفين تقريباً (اختياري)','Approximate number of employees (optional)'),'employees','maxlength="60"')}
        ${input('department',tr('القسم المعني (اختياري)','Department concerned (optional)'),'department','maxlength="80"')}
        ${input('sector',tr('قطاع الشركة (اختياري)','Company sector (optional)'),'sector','maxlength="80"')}
        ${input('preferred-time',tr('الموعد المفضل للتواصل (اختياري)','Preferred contact time (optional)'),'preferred_time','maxlength="80"')}
      </div>
      <div><label for="${id}-systems">${tr('الأنظمة والأدوات الحالية (اختياري)','Current systems and tools (optional)')}</label><textarea id="${id}-systems" name="systems" rows="2" maxlength="500" placeholder="${tr('مثال: CRM حالي، متجر إلكتروني، ملفات Excel…','e.g. current CRM, online store, Excel files…')}"></textarea></div>
    </details>
    <p><label class="sector-consent"><input type="checkbox" name="consent" required> ${tr('أوافق على استخدام بياناتي للرد على هذا الطلب وتنسيق الخطوة التالية.','I agree to my details being used to reply to this request and arrange the next step.')}</label></p>
    <p class="sector-private">${tr('تُحفظ بياناتك للرد على طلبك فقط، ولا تُباع ولا تُشارك لأغراض تسويقية.','Your details are saved only to reply to your request, and are never sold or shared for marketing.')} <a href="/privacy.html">${tr('سياسة الخصوصية','Privacy policy (Arabic)')}</a></p>`;
  return `<form class="sector-request" id="${id}" data-sector-request="${kind}" method="post" action="/api/workshop-request" aria-labelledby="${id}-heading">
    <div hidden><label>${tr('الموقع الإلكتروني','Website')} <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <h2 id="${id}-heading" tabindex="-1">${escape(heading)}</h2><p>${escape(intro)}</p>
    <div class="sector-fields">
      ${input('contact',tr('الاسم','Name'),'contact_name','required minlength="2" maxlength="120" autocomplete="name"')}
      ${input('org',institute?tr('اسم المعهد أو الجهة','Institute or organization'):tr('اسم الشركة','Company name'),'organization_name','required minlength="2" maxlength="150" autocomplete="organization"')}
    </div>
    ${institute ? `<fieldset class="sector-contact" aria-describedby="${id}-contact-help"><legend>${tr('وسيلة التواصل','Contact details')}</legend>
      <p id="${id}-contact-help">${tr('يكفي رقم الهاتف أو البريد الإلكتروني.','A phone number or email is enough.')}</p>
      <div class="sector-fields">
        ${input('phone',tr('الهاتف أو واتساب','Phone or WhatsApp'),'phone','type="tel" dir="ltr" maxlength="40" autocomplete="tel"')}
        ${input('email',tr('البريد الإلكتروني','Email'),'email','type="email" dir="ltr" maxlength="150" autocomplete="email"')}
      </div>
    </fieldset>
    <input type="hidden" name="service_type" value="${INSTITUTE_PROGRAM}"><div class="sector-fields">
      <div><label for="b2bBatch">${tr('نوع الدفعة (اختياري)','Cohort type (optional)')}</label><select id="b2bBatch" name="batch_type"><option value="">${tr('غير محدد بعد','Not decided yet')}</option>${INSTITUTE_BATCHES.map((v,i)=>`<option value="${escape(v)}">${escape(en?['Internal cohort','External cohort','Mixed cohort'][i]:v)}</option>`).join('')}</select></div>
      ${input('country',tr('الدولة (اختياري)','Country (optional)'),'country','maxlength="80" autocomplete="country-name"')}
    </div>
    <div><label for="${id}-notes">${tr('تفاصيل الاحتياج (اختياري)','What you need (optional)')}</label><textarea id="${id}-notes" name="notes" rows="3" maxlength="1000"></textarea></div>
    <p><label class="sector-consent"><input type="checkbox" name="consent" required> ${tr('أوافق على استخدام بياناتي للرد على الطلب.','I agree to my contact details being used to reply to this request.')}</label></p>
    <p class="sector-private"><a href="/privacy.html">${tr('سياسة الخصوصية','Privacy policy (Arabic)')}</a></p>` : companyFields}
    <button class="button" type="submit">${escape(button)}</button><p role="status" aria-atomic="true"></p>
    <p data-sector-alt hidden></p>
    <p><a href="mailto:info@manasadigital.com" dir="ltr">info@manasadigital.com</a> · <a href="https://wa.me/963985323170" target="_blank" rel="noopener">${tr('واتساب مباشر','Direct WhatsApp')}</a></p>
  </form><script src="/assets/sector-request.js" defer></script>`;
}

function renderInstitutesPage(b2bConfig = {}, lang = 'ar') {
  const isEn = lang === 'en';
  // Default PDF is the real partnerships guide in the repo; the dashboard
  // setting (site_settings.b2b_config.institutes_pdf_url) may override it.
  // The file must exist at assets/saudi-partnerships.pdf or the button 404s.
  const pdfUrl = b2bConfig.institutes_pdf_url && /^(?:https:\/\/|\/assets\/)/.test(b2bConfig.institutes_pdf_url)
    ? b2bConfig.institutes_pdf_url
    : '/assets/saudi-partnerships.pdf';
  const T = isEn ? {
    kicker: 'Training Partnership · B2B',
    h1: 'A practical AI program for your institute’s teachers',
    intro: 'Live training in Arabic. Each teacher builds materials for a lesson they actually teach, receives individual feedback, and can revise them when needed.',
    heroFacts: '12 live hours · 6 sessions · Two months of follow-up within an agreed scope',
    cta: 'Discuss a Training Partnership',
    pdf: 'Download the Partnership Guide',
    whyH: 'What does the institute gain?',
    whyLead: 'Choose how to form your cohort and which teaching subjects to use. The institute and trainer agree the schedule and scope together.',
    whyNote: 'No revenue guarantee: the outcome depends on the institute’s outreach and enrolment.',
    modelsH: 'Three partnership options',
    modelsSub: 'Choose a cohort model or leave it undecided until our discussion.',
    m1H: 'Internal cohort — your institute’s teachers',
    m1P: 'Your institute nominates its teachers, and pays for their seats or the teacher pays, as agreed.',
    m1Btn: 'Discuss an internal cohort',
    m2H: 'External cohort — teachers from outside',
    m2P: 'Your institute recruits teachers from outside it, and handles registration and collection.',
    m2Btn: 'Discuss an external cohort',
    m3H: 'Mixed cohort',
    m3P: 'Your institute brings its own teachers together with external teachers in the same group.',
    m3Btn: 'Discuss a mixed cohort',
    mainBadge: 'The Program',
    mainH: 'AI for Teachers: From Preparation to Assessment',
    mainP: 'A practical live program that teaches teachers to use AI in their daily tasks — from preparing a lesson to building and grading an exam — in Arabic, with no prior technical experience required. Some tasks need a computer.',
    mainAud: 'Who it is for: teachers · trainers · educational supervisors · education professionals',
    mainOutH: 'What does a teacher produce in the program?',
    axesH: 'Program content — six sessions, every session ends with a ready output',
    axesNote: 'Structure and duration are proposed; the final format is fixed in the agreement, according to your institute’s needs and timetables.',
    rolesH: 'Partnership roles',
    rolesNote: 'Details are fixed in a private agreement before marketing begins. We discuss cooperation with institutes in Saudi Arabia, Kuwait, and Bahrain — as discussion markets, without claiming proven accreditation in any of them.',
    roleInstH: 'The institute',
    roleInstP: 'Marketing, recruitment, registration, collection, and organization.',
    roleTrH: 'The trainer',
    roleTrP: 'Content, training, review, assessment, and follow-up.',
    bioH: 'About the trainer',
    bio: 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer from Syria, working in AI since 2023. He has trained 800+ trainees across about 90 courses and 130 workshops: at Hama and Homs Universities with the National Union of Syrian Students, the ICT Incubator in Homs, Sawaed Center, the First Opportunity Project in Latakia, Khibra Training Company, and Syrian government teams. He launched the course “AI for Teachers” (about 4.5 recorded hours, no live sessions). Practical training in Arabic, live and online — some tasks need a computer.',
    bioLink: 'Read his full story',
    photo1Cap: 'Digital Teacher workshop — hands-on training for teachers on AI applications in education.',
    photo2Cap: 'Agricultural task-automation workshop — ICT Incubator, Homs, 6 July 2025.',
    hamaItem: 'Hama University workshop — 29 November 2026: “How to Study with AI” for university students (40–50 students) — direct hands-on application of studying with AI.',
    howH: 'Steps to start cooperating',
    howNote: 'Suggested steps to start cooperating — not a final contractual commitment. Details are fixed in writing in the agreement before marketing begins.',
    formH: 'Discuss a training partnership',
    formSub: 'Leave one contact method so we can follow up. Submitting the form does not schedule an appointment.',
    formBtn: 'Send the Cooperation Request',
    galleryH: 'Original teaching samples',
    galleryIntro: 'Examples from the Syrian educational context. We adapt the activities to the curriculum and needs agreed with your institute.',
    galleryNote: 'Original teaching samples from the Syrian context, adaptable to your institute’s curricula and teachers’ needs.',
    galleryDisclaimer: 'These are teaching samples, not a numeric measure of training impact, and they do not indicate prior delivery of the program in Gulf curricula.',
    galleryView: 'View the original sample',
    custImpactH: 'Customization & measuring impact',
    custH: 'Customization',
    custIntro: 'One framework, with examples adapted to the institute’s curricula — without claiming proven expertise in every Gulf curriculum.',
    impactH: 'Measuring impact',
    impactIntro: 'We measure progress by comparing before-and-after performance — with no claim of past numeric results, and no assumed improvement or time-saving percentages published as real results.',
    supportH: 'Support & follow-up',
    supportIntro: 'Support and follow-up are part of the program, not an add-on: after the six sessions, the teacher stays in touch with the trainer and the cohort.',
    sciH: 'Scientific participation',
    sciIntro: 'Participation in professional development and scientific research — with no claim of training accreditation.',
    sciForumH: 'Scientific Forum 2026 — Northern Border University, Saudi Arabia',
    sciForumP: 'Team member of the “Pulse Ring (presented as Smart Rescuer Ring)” project (الخاتم الذكي للإنقاذ — Pulse Ring), with a certificate of appreciation for the participation, issued by the University Agency for Graduate Studies and Scientific Research. Team members: Malak Allah Ali Alsadi, Nawaf Ahmed Albostaa, and Mazen Esam Abd Albr. A group innovation project that uses AI and wearables to monitor vital signs, alert to health risks, and support emergency response. Presented as an innovation participation; the presentation makes no claim of proven medical effectiveness.',
    sciForumCap: 'Scientific Forum 2026 board: the project name — “Pulse Ring (presented as Smart Rescuer Ring)” (الخاتم الذكي للإنقاذ) — and the three team members.',
    sciPulseCap: 'Display board of the “Pulse Ring (presented as Smart Rescuer Ring)” project (الخاتم الذكي للإنقاذ) at the Scientific Forum 2026 (documentary photo of the display; the board text was prepared by the team and is not adopted as fact on this site).',
    sciRobotH: 'Rehabilitation Robotics and Motion Analysis Workshop — 14 June 2026',
    sciRobotP: 'Attendance certificate for the workshop “Rehabilitation Robotics and Motion Analysis: AI-Driven Approaches for Health & Pilgrimage Assistance” — King Salman Center for Disability Research, part of the professional-development program accompanying the AI Hackathon for Persons with Disabilities.',
    dlH: 'Profile files',
    dlCv: 'Download CV (PDF)',
    dlPortfolio: 'Download Portfolio (PDF)',
    dlGuide: 'Public partnership guide (Arabic PDF)',
    dlNote: 'General guide. Partnership details are set in a tailored proposal and written agreement.',
    faqH: 'Frequently Asked Questions',
    waLabel: 'Chat on WhatsApp',
    waText: 'How can I help?'
  } : {
    kicker: 'شراكة تدريبية للمعاهد · B2B',
    h1: 'برنامج عملي للذكاء الاصطناعي لمعلّمي معهدك',
    intro: 'تدريب مباشر بالعربية. كل معلّم يجهّز حقيبة تطبيقية لدرس يدرّسه ويحصل على مراجعة فردية، مع إعادة التسليم عند الحاجة.',
    heroFacts: '12 ساعة مباشرة · 6 جلسات · متابعة شهرين ضمن نطاق متفق عليه',
    cta: 'ناقش شراكة تدريبية',
    pdf: 'تحميل دليل الشراكة',
    whyH: 'ماذا يستفيد المعهد؟',
    whyLead: 'اختَر طريقة تشكيل الدفعة والمواد التي يطبّق عليها المعلمون. يُتفق مع المعهد على الجدول والنطاق قبل البدء.',
    whyNote: 'لا ضمان إيراد: النتيجة تعتمد على استقطاب المعهد والتسجيل.',
    modelsH: 'خيارات الشراكة الثلاثة',
    modelsSub: 'اختَر نوع الدفعة أو اتركه مفتوحاً إلى حين المناقشة.',
    m1H: 'دفعة داخلية — معلمو المعهد',
    m1P: 'يرشّح المعهد معلميه، ويدفع عن مقاعدهم أو يدفع المعلم وفق الاتفاق.',
    m1Btn: 'ناقش الدفعة الداخلية',
    m2H: 'دفعة خارجية — معلمون من خارج المعهد',
    m2P: 'يستقطب المعهد معلمين من خارجه، ويتولى التسجيل والتحصيل.',
    m2Btn: 'ناقش الدفعة الخارجية',
    m3H: 'دفعة مختلطة',
    m3P: 'يجمع المعهد معلميه ومعلمين خارجيين في المجموعة نفسها.',
    m3Btn: 'ناقش الدفعة المختلطة',
    mainBadge: 'البرنامج',
    mainH: 'الذكاء الاصطناعي للمعلمين: من التحضير إلى التقييم',
    mainP: 'برنامج عملي مباشر يعلّم المعلمين توظيف الذكاء الاصطناعي في مهامهم اليومية — من تحضير الدرس إلى بناء الاختبار وتقييمه — بالعربية، ولا يشترط خبرة تقنية سابقة. بعض المهام تحتاج حاسوباً.',
    mainAud: 'الفئة المستهدفة: المعلمون والمعلمات · المدربون · المشرفون التربويون · العاملون في التعليم',
    mainOutH: 'ماذا ينجز المعلم في البرنامج؟',
    axesH: 'محتوى البرنامج — ست جلسات، كل جلسة تنتهي بمخرج جاهز',
    axesNote: 'الهيكل والمدة مقترحان، وتُثبَّت الصيغة النهائية في الاتفاق حسب احتياج المعهد وجداوله.',
    rolesH: 'أدوار الشراكة',
    rolesNote: 'تُحدَّد التفاصيل في اتفاق خاص قبل بدء التسويق. نناقش التعاون مع المعاهد في السعودية والكويت والبحرين — كأسواق نقاش، دون ادعاء اعتماد مثبَت في أي منها.',
    roleInstH: 'المعهد',
    roleInstP: 'التسويق والاستقطاب والتسجيل والتحصيل والتنظيم.',
    roleTrH: 'المدرب',
    roleTrP: 'المحتوى والتدريب والمراجعة والتقييم والمتابعة.',
    bioH: 'عن المدرب',
    bio: 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا، متخصص في الذكاء الاصطناعي منذ 2023. درّب +800 متدرب ومتدربة في 90 دورة و130 ورشة تقريباً: في جامعتي حماة وحمص بالتعاون مع الاتحاد الوطني لطلبة سوريا، وفي حاضنة تقانة المعلومات والاتصالات في حمص، ومركز سواعد، ومشروع فرصة الأولى في اللاذقية، وشركة خبرة للتدريب، وكوادر حكومية سورية. أطلق كورس «الذكاء الاصطناعي للمعلمين» (نحو 4.5 ساعات مسجلة، بلا جلسات مباشرة). تدريب عملي بالعربية، مباشر وعن بُعد — بعض المهام تحتاج حاسوباً.',
    bioLink: 'اقرأ قصته كاملة',
    photo1Cap: 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.',
    photo2Cap: 'ورشة أتمتة المهام الزراعية — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.',
    hamaItem: 'ورشة جامعة حماة — 29 تشرين الثاني 2026: ورشة «كيف تدرس بالذكاء الاصطناعي» لطلاب جامعيين (40–50 طالباً) — تطبيق عملي مباشر على الدراسة بالذكاء الاصطناعي.',
    howH: 'خطوات بدء التعاون',
    howNote: 'خطوات مقترحة لبدء التعاون، وليست التزاماً تعاقدياً — تُثبَّت التفاصيل كتابياً في الاتفاق قبل بدء التسويق.',
    formH: 'ناقش شراكة تدريبية',
    formSub: 'اترك وسيلة تواصل واحدة لنردّ عليك. إرسال الطلب لا يعني حجز موعد.',
    formBtn: 'إرسال طلب التعاون',
    galleryH: 'نماذج تعليمية أصلية',
    galleryIntro: 'نماذج من السياق التعليمي السوري، ويمكن تكييف أنشطتها وفق المنهج واحتياجات المعهد.',
    galleryNote: 'نماذج تعليمية أصلية من السياق السوري، قابلة للتكييف مع مناهج المؤسسة واحتياجات معلميها.',
    galleryDisclaimer: 'هذه نماذج تعليمية وليست قياساً رقمياً لأثر التدريب، ولا تدل على تنفيذ سابق للبرنامج في المناهج الخليجية.',
    galleryView: 'استعراض النموذج الأصلي',
    custImpactH: 'التخصيص وقياس الأثر',
    custH: 'التخصيص',
    custIntro: 'إطار موحد، والأمثلة تتكيف مع مناهج المؤسسة — دون ادعاء خبرة مثبتة في جميع المناهج الخليجية.',
    impactH: 'قياس الأثر',
    impactIntro: 'نقيس التطور بالمقارنة بين الأداء القبلي والبعدي — دون ادعاء نتائج رقمية سابقة، ولا نشر نسب تحسّن أو توفير وقت افتراضية كنتائج حقيقية.',
    supportH: 'الدعم والمتابعة',
    supportIntro: 'الدعم والمتابعة جزء من البرنامج، لا إضافة لاحقة: بعد الجلسات الست يبقى المعلم على تواصل مع المدرب ومع زملائه في الدفعة.',
    sciH: 'المشاركات العلمية',
    sciIntro: 'مشاركات ضمن التطوير المهني والبحث العلمي — بلا ادعاء اعتماد تدريبي.',
    sciForumH: 'الملتقى العلمي 2026 — جامعة الحدود الشمالية، السعودية',
    sciForumP: 'عضو فريق مشروع «الخاتم الذكي للإنقاذ — Pulse Ring»، مع شهادة شكر وتقدير عن المشاركة صادرة عن وكالة الجامعة للدراسات العليا والبحث العلمي. أعضاء الفريق: Malak Allah Ali Alsadi، وNawaf Ahmed Albostaa، وMazen Esam Abd Albr. مشروع ابتكاري جماعي يوظف الذكاء الاصطناعي والأجهزة القابلة للارتداء لمراقبة المؤشرات الحيوية والتنبيه للمخاطر الصحية ودعم الاستجابة للحالات الطارئة. المشروع معروض بصفته مشاركة ابتكارية؛ لا يتضمن العرض ادعاءً بفعالية طبية مثبتة.',
    sciForumCap: 'لوحة الملتقى العلمي 2026: اسم المشروع «الخاتم الذكي للإنقاذ — Pulse Ring» وأسماء أعضاء الفريق الثلاثة.',
    sciPulseCap: 'لوحة عرض مشروع «الخاتم الذكي للإنقاذ — Pulse Ring» في الملتقى العلمي 2026 (صورة توثيقية للعرض؛ نص اللوحة من إعداد الفريق ولا يُتبنى كحقائق في هذا الموقع).',
    sciRobotH: 'ورشة الروبوتات التأهيلية وتحليل الحركة — 14 حزيران 2026',
    sciRobotP: 'شهادة حضور ورشة «الروبوتات التأهيلية وتحليل الحركة: منهجيات مدعومة بالذكاء الاصطناعي لخدمات الرعاية الصحية ومساندة الحجاج» — مركز الملك سلمان لأبحاث الإعاقة، ضمن البرنامج التدريبي المصاحب لهاكاثون الذكاء الاصطناعي للأشخاص ذوي الإعاقة.',
    dlH: 'الملفات التعريفية',
    dlCv: 'تحميل السيرة الذاتية (PDF)',
    dlPortfolio: 'تحميل ملف الأعمال (PDF)',
    dlGuide: 'دليل الشراكات العام (PDF)',
    dlNote: 'دليل عام. تُحدّد تفاصيل شراكتكم في العرض المخصص والاتفاق المكتوب.',
    faqH: 'الأسئلة الشائعة',
    waLabel: 'تواصل عبر واتساب',
    waText: 'كيف أستطيع مساعدتك؟'
  };
  const whyList = isEn ? [
    { t: 'Develop your institute’s staff', p: 'A practical program that builds your teachers’ skills in their daily tasks, without your institute building the content from scratch.' },
    { t: 'Reach a new teaching audience', p: 'A chance to attract teachers from outside your institute and build a new education audience for your offers.' },
    { t: 'A specialist trainer, without the build burden', p: 'A ready program delivered by a specialist trainer — you carry no cost of preparing a new program or searching for a trainer.' }
  ] : [
    { t: 'تطوير كوادر المعهد', p: 'برنامج عملي يطوّر مهارات معلمي معهدك في مهامهم اليومية، دون أن يبني المعهد المحتوى من الصفر.' },
    { t: 'جمهور تعليمي جديد', p: 'فرصة لاستقطاب معلمين من خارج المعهد، وبناء جمهور تعليمي جديد لعروضك.' },
    { t: 'مدرب متخصص دون عبء الإعداد', p: 'برنامج جاهز يقدمه مدرب متخصص، فلا تتحمل كلفة إعداد برنامج جديد أو البحث عن مدرب.' }
  ];
  const outcomesList = isEn ? [
    'A complete lesson plan for their own subject.',
    'A presentation and a visual explanation suited to the stage.',
    'A classroom activity ready to run and assess.',
    'An exam or worksheet with answers and a marking scale.',
    'A final teaching portfolio for one lesson, after correction and resubmission.'
  ] : [
    'خطة درس كاملة لمادته.',
    'عرض تقديمي وشرح بصري مناسب للمرحلة.',
    'نشاط تعليمي قابل للتنفيذ والتقييم.',
    'اختبار أو ورقة عمل مع إجابات وسلّم تصحيح.',
    'حقيبة تعليمية نهائية لدرس واحد، بعد التصحيح وإعادة التسليم.'
  ];
  // Approved six axes only (task spec): basics/prompts/verification;
  // lesson planning; presentations/visual aids; activities/interaction;
  // exams/worksheets/assessment; final project/review.
  const axesList = isEn ? [
    { n: '1', t: 'Basics, prompt writing and verification', p: 'The basics, writing prompts, checking accuracy and privacy.', out: 'A prompt for a real task, comparing outputs and checking them' },
    { n: '2', t: 'Lesson planning and learning objectives', p: 'Planning a lesson and its learning objectives.', out: 'A lesson plan linked to the teacher’s subject' },
    { n: '3', t: 'Presentations and visual aids', p: 'Presentations and visual explanations.', out: 'A presentation and visual aid suited to the stage' },
    { n: '4', t: 'Activities and interaction', p: 'Classroom activities and interaction.', out: 'An activity ready to run and assess' },
    { n: '5', t: 'Exams, worksheets and assessment', p: 'Exams and worksheets with grading.', out: 'An exam or worksheet with answers, a marking scale, and a scientific check' },
    { n: '6', t: 'Final project and review', p: 'Bringing the outputs together into a final portfolio and reviewing them.', out: 'A complete teaching portfolio, with correction and resubmission when needed' }
  ] : [
    { n: '١', t: 'الأساسيات وصياغة التعليمات والتحقق', p: 'الأساسيات، وصياغة التعليمات، والتحقق من الدقة والخصوصية.', out: 'تعليمات لمهمة حقيقية، مع مقارنة المخرجات والتحقق منها' },
    { n: '٢', t: 'تخطيط الدروس وأهداف التعلم', p: 'تخطيط الدرس وأهداف التعلم.', out: 'خطة درس مرتبطة بمادة المعلم' },
    { n: '٣', t: 'العروض والوسائل البصرية', p: 'العروض والوسائل البصرية.', out: 'عرض تقديمي ووسيلة شرح مناسبة للمرحلة' },
    { n: '٤', t: 'الأنشطة والتفاعل', p: 'الأنشطة والتفاعل داخل الصف.', out: 'نشاط تعليمي قابل للتطبيق والتقييم' },
    { n: '٥', t: 'الاختبارات وأوراق العمل والتقييم', p: 'الاختبارات وأوراق العمل والتقييم.', out: 'اختبار أو ورقة عمل مع إجابات ومعايير تصحيح' },
    { n: '٦', t: 'المشروع النهائي والمراجعة', p: 'دمج المخرجات في حقيبة نهائية ومراجعتها.', out: 'حقيبة تعليمية متكاملة، مع تصحيح وإعادة تسليم عند الحاجة' }
  ];
  const stepsList = isEn ? [
    { n: '1', t: 'Introductory meeting', p: 'We learn about your institute’s needs, audience, and timetables — with no obligation.' },
    { n: '2', t: 'Define the audience and the regulatory track', p: 'We set the batch type and the target audience, and check the regulatory track for remote training and a non-resident external trainer.' },
    { n: '3', t: 'Agreement', p: 'We fix the program, duration, group size, and responsibilities in writing before marketing begins.' },
    { n: '4', t: 'Registration', p: 'Your institute recruits and registers the teachers, collects fees, and organizes the cohort.' },
    { n: '5', t: 'Delivery', p: 'Live training applied to your institute’s materials, with a final project and review of the trainees’ outputs.' },
    { n: '6', t: 'Report and follow-up', p: 'A completion report for the institute, and two months of follow-up within an agreed scope.' }
  ] : [
    { n: '١', t: 'لقاء تعريفي', p: 'نتعرف على احتياج المعهد وجمهوره وجداوله — دون التزام.' },
    { n: '٢', t: 'تحديد الجمهور والمسار النظامي', p: 'نحدد نوع الدفعة والجمهور المستهدف، ونتأكد من المسار النظامي للتدريب عن بُعد وإدراج مدرب خارجي.' },
    { n: '٣', t: 'الاتفاق', p: 'نثبّت البرنامج والمدة وحجم المجموعة والمسؤوليات كتابياً قبل بدء التسويق.' },
    { n: '٤', t: 'التسجيل', p: 'يستقطب المعهد المعلمين ويسجّلهم ويحصّل الرسوم وينظّم المجموعة.' },
    { n: '٥', t: 'التنفيذ', p: 'تدريب مباشر وتطبيق على مواد المعهد، مع مشروع نهائي ومراجعة لمخرجات المتدربين.' },
    { n: '٦', t: 'التقرير والمتابعة', p: 'تقرير إنجاز للمعهد، ومتابعة شهرين بنطاق متفق عليه.' }
  ];
  // 5 documented samples only. The «history lesson plan» sample is excluded
  // from the public page (Berlin Conference dated 1878 in the original;
  // correct: 1884–1885) — the original file itself is NOT deleted.
  // Grouping by output type, with the classifications corrected against the
  // old HTML mockups, which had mislabelled them (Time Detective as
  // «history», Hungry Factory as «science», Sequences as «preparation &
  // assessment», Verses Map as «text analysis»).
  const galleryGroups = isEn ? [
    { g: 'Presentations & stories', items: [
      { img: '/assets/gallery-time-detective.webp', w: 900, h: 506, alt: 'The Time Detective — Present Simple vs Present Continuous', tag: 'English · 9 slides', t: 'The Time Detective', d: 'A nine-slide presentation explaining the difference between Present Simple and Present Continuous through investigation, with examples and practice questions.', link: 'https://drive.google.com/file/d/1rrAzoYm7co-u4rFnqWaBjlTE-CjpPUrZ/view', kind: 'PPTX' },
      { img: '/assets/gallery-hungry-factory.webp', w: 637, h: 900, alt: 'The Hungry Factory — illustrated history story', tag: 'History · Illustrated story', t: 'The Hungry Factory', d: 'An illustrated story linking the Industrial Revolution and colonial expansion in simple narration, with discussion questions and learning activities.', link: 'https://drive.google.com/file/d/1vUXQXil-bDbnJwJpd_QF9_9s8ByJSOI8/view', kind: 'PDF' }
    ] },
    { g: 'Visual aids', items: [
      { img: '/assets/gallery-sequences.webp', w: 900, h: 502, alt: 'Sequences monotonicity guide — maths', tag: 'Maths · Visual guide', t: 'Sequences Guide', d: 'A teaching visual comparing monotonicity cases and showing how to study a sequence through difference, ratio, and the associated function.', link: 'https://drive.google.com/file/d/11a52KqaQTnRsKaTg25a15OodmQWe86Ht/view', kind: 'WEBP' },
      { img: '/assets/gallery-verses-map.webp', w: 900, h: 450, alt: 'Mind map of the first three verses — Arabic', tag: 'Arabic · Mind map', t: 'Verse Meaning Map', d: 'A mind map clarifying the central meanings of the first three verses, linking vocabulary to connotations and ideas.', link: 'https://drive.google.com/file/d/1v7wFvwNXd2LfGRTjmIlp6OdzVi9KdL2y/view', kind: 'PNG' }
    ] },
    { g: 'Preparation & assessment', items: [
      { img: '/assets/gallery-sentence-lab.webp', w: 636, h: 900, alt: 'The Sentence Lab — sentence correction exercises', tag: 'English · Exercises + answer key', t: 'The Sentence Lab', d: 'Exercises for correcting sentences and choosing the right tense, with an answer key for review.', link: 'https://drive.google.com/file/d/1WiWd_ioW7WPiiUIoy8M99RAVJWGMKN2u/view', kind: 'PDF' }
    ] }
  ] : [
    { g: 'عروض وقصص', items: [
      { img: '/assets/gallery-time-detective.webp', w: 900, h: 506, alt: 'محقق الزمن — المضارع البسيط والمستمر', tag: 'اللغة الإنجليزية · 9 شرائح', t: 'محقق الزمن', d: 'عرض من تسع شرائح يشرح الفرق بين المضارع البسيط والمستمر بأسلوب استقصائي، مع أمثلة وأسئلة تطبيقية.', link: 'https://drive.google.com/file/d/1rrAzoYm7co-u4rFnqWaBjlTE-CjpPUrZ/view', kind: 'PPTX' },
      { img: '/assets/gallery-hungry-factory.webp', w: 637, h: 900, alt: 'المصنع الجائع — قصة مصورة في التاريخ', tag: 'التاريخ · قصة مصورة', t: 'المصنع الجائع', d: 'قصة مصورة تربط الثورة الصناعية والتوسع الاستعماري بسرد مبسط، مع أسئلة للنقاش وأنشطة تعليمية.', link: 'https://drive.google.com/file/d/1vUXQXil-bDbnJwJpd_QF9_9s8ByJSOI8/view', kind: 'PDF' }
    ] },
    { g: 'وسائل بصرية', items: [
      { img: '/assets/gallery-sequences.webp', w: 900, h: 502, alt: 'دليل دراسة اطراد المتتاليات — رياضيات', tag: 'الرياضيات · رسم تعليمي', t: 'دليل المتتاليات', d: 'رسم تعليمي يقارن حالات الاطراد ويعرض طرق دراسة المتتالية من خلال الفرق والنسبة والتابع المرتبط.', link: 'https://drive.google.com/file/d/11a52KqaQTnRsKaTg25a15OodmQWe86Ht/view', kind: 'WEBP' },
      { img: '/assets/gallery-verses-map.webp', w: 900, h: 450, alt: 'خريطة فهم الأبيات الثلاثة الأولى — اللغة العربية', tag: 'اللغة العربية · خريطة ذهنية', t: 'خريطة فهم الأبيات', d: 'خريطة ذهنية توضح المعاني المحورية للأبيات الثلاثة الأولى، وتربط المفردات بالدلالات والأفكار.', link: 'https://drive.google.com/file/d/1v7wFvwNXd2LfGRTjmIlp6OdzVi9KdL2y/view', kind: 'PNG' }
    ] },
    { g: 'تحضير وتقويم', items: [
      { img: '/assets/gallery-sentence-lab.webp', w: 636, h: 900, alt: 'مختبر الجملة — تدريبات تصحيح الجمل', tag: 'الإنجليزية · تدريبات + مفتاح إجابات', t: 'مختبر الجملة', d: 'تدريبات لتصحيح الجمل واختيار الزمن المناسب، مع مفتاح إجابات للمراجعة.', link: 'https://drive.google.com/file/d/1WiWd_ioW7WPiiUIoy8M99RAVJWGMKN2u/view', kind: 'PDF' }
    ] }
  ];
  const custList = isEn ? [
    'A free diagnostic meeting to learn the institute’s needs, plus a teachers’ survey.',
    'Analysis of teachers’ levels and specializations, setting priorities, and requesting samples of the curricula or materials.',
    'Detailed customization begins after the commercial agreement.'
  ] : [
    'اجتماع تشخيصي مجاني للتعرّف على احتياجات المعهد، واستبيان للمعلمين.',
    'تحليل مستويات المعلمين وتخصصاتهم، وتحديد الأولويات، وطلب نماذج من المناهج أو المواد.',
    'يبدأ التخصيص التفصيلي بعد الاتفاق التجاري.'
  ];
  const impactList = isEn ? [
    'Pre- and post-training assessment with equivalent, comparable tasks.',
    'Review of output quality against scientific accuracy, educational fit, information safety, and applicability.',
    'An overall report for the institute (no student data), with the option to invite an institute representative to the final project presentations.'
  ] : [
    'تقييم قبلي وبعدي بمهمات متكافئة قابلة للمقارنة.',
    'مراجعة جودة المخرجات وفق الدقة العلمية والملاءمة التعليمية وسلامة المعلومات وإمكانية التطبيق.',
    'تقرير إجمالي للمؤسسة (بلا بيانات طلاب)، مع إمكانية دعوة ممثل المؤسسة لحضور عرض المشاريع النهائية.'
  ];
  const supportList = isEn ? [
    'Session recordings for enrolled teachers, plus review files to return to after training.',
    'An editable prompt library the teacher uses in daily preparation.',
    'Correction of the final project and review of outputs, with resubmission when needed.',
    'Two months of follow-up within an agreed scope: group support and individual review.',
    'A direct channel to the trainer for application questions during the follow-up period.'
  ] : [
    'تسجيلات الجلسات للمسجلين، وملفات مراجعة يعود إليها المعلم بعد التدريب.',
    'مكتبة تعليمات قابلة للتعديل يستخدمها المعلم في تحضيره اليومي.',
    'تصحيح المشروع النهائي ومراجعة المخرجات، مع إعادة تسليم عند الحاجة.',
    'متابعة لمدة شهرين ضمن نطاق متفق عليه: دعم جماعي ومراجعة فردية.',
    'قناة تواصل مع المدرب لأسئلة التطبيق خلال فترة المتابعة.'
  ];
  const faqList = isEn ? [
    { q: 'How long is the program and how are the sessions organized?', a: '12 live hours: 6 sessions × 2 hours, delivered remotely in Arabic (one hour of teaching and one hour of application and review per session). The final duration and schedule are fixed in the agreement.' },
    { q: 'Do teachers need technical experience or a computer?', a: 'No prior technical experience is required. Many tasks can be done on a phone, and some applications need a computer.' },
    { q: 'How many teachers are in a group?', a: 'Group size is set by agreement.' },
    { q: 'What does a teacher produce in the program?', a: 'A teaching portfolio for one lesson: a lesson plan, a presentation, a visual explanation, an activity, and an exam or worksheet — with individual feedback, resubmission when needed, and two months of follow-up within an agreed scope.' },
    { q: 'Is the program accredited?', a: 'No Saudi or Gulf accreditation is claimed for the trainer or the program without proof; requirements are checked with the institute before contracting.' },
    { q: 'Is there a free introductory workshop?', a: 'A free 60-minute introductory workshop on one practical topic is possible; its details are set by agreement — request an introductory meeting to discuss it.' },
    { q: 'What does an institute need to start?', a: 'A free diagnostic meeting to learn the institute’s needs, audience, and timetables, then choosing the batch type and a preferred start date. Details are fixed in a written agreement before marketing begins.' }
  ] : [
    { q: 'كم مدة البرنامج وكيف تُنظَّم الجلسات؟', a: '12 ساعة مباشرة: 6 جلسات × ساعتين، عن بُعد بالعربية (ساعة شرح وساعة تطبيق ومراجعة في كل جلسة). تُثبَّت المدة والجدول النهائي في الاتفاق.' },
    { q: 'هل يحتاج المعلمون خبرة تقنية أو حاسوباً؟', a: 'لا يشترط خبرة تقنية سابقة؛ كثير من المهام يمكن تنفيذها بالهاتف، وبعض التطبيقات تحتاج حاسوباً.' },
    { q: 'كم عدد المعلمين في المجموعة؟', a: 'حجم المجموعة يحدد بالاتفاق.' },
    { q: 'ماذا يخرج المعلم من البرنامج؟', a: 'حقيبة تعليمية لدرس واحد: خطة درس وعرض تقديمي وشرح بصري ونشاط واختبار أو ورقة عمل — مع مراجعة فردية، وإعادة تسليم عند الحاجة، ومتابعة شهرين ضمن نطاق متفق عليه.' },
    { q: 'هل البرنامج معتمد؟', a: 'لا يُدَّعى اعتماد سعودي أو خليجي للمدرب أو البرنامج دون إثبات؛ يُتحقق مع المؤسسة من المتطلبات قبل التعاقد.' },
    { q: 'هل توجد ورشة تعريفية مجانية؟', a: 'يمكن تقديم ورشة تعريفية مجانية لمدة 60 دقيقة بموضوع تطبيقي واحد؛ تُحدَّد تفاصيلها بالاتفاق — اطلب اجتماعاً تعريفياً لمناقشتها.' },
    { q: 'ماذا يحتاج المعهد ليبدأ؟', a: 'اجتماع تشخيصي مجاني نتعرّف فيه على احتياج المعهد وجمهوره وجداوله، ثم تحديد نوع الدفعة والموعد المفضل، وتثبيت التفاصيل في اتفاق مكتوب قبل بدء التسويق.' }
  ];
  const galleryCard = x => `<article><div class="card-media ratio-4-3"><img src="${escape(x.img)}" width="${x.w}" height="${x.h}" alt="${escape(x.alt)}" loading="lazy"></div><p style="margin:10px 0 4px;"><span class="badge">${escape(x.tag)}</span> <span style="color:var(--faint);font-size:13.5px;">${escape(x.kind)}</span></p><h3>${escape(x.t)}</h3><p style="margin:0 0 12px;">${escape(x.d)}</p><a class="button secondary" style="margin-top:auto;" href="${escape(x.link)}" target="_blank" rel="noopener">${escape(T.galleryView)}</a></article>`;
  const firstExample = galleryGroups[0].items[0];
  const body = `
  <div class="sector-hero sector-institute">
    <div><span class="sector-kicker">${escape(T.kicker)}</span>
      <h1>${escape(T.h1)}</h1><p>${escape(T.intro)}</p><p class="sector-facts">${escape(T.heroFacts)}</p>
      <div class="sector-actions"><a class="button" href="#b2b-form">${escape(T.cta)}</a>
      <a class="button secondary" href="#models">${isEn?'Explore teaching samples':'شاهد النماذج التعليمية'}</a></div>
    </div>
    <figure><img src="${escape(firstExample.img)}" width="${firstExample.w}" height="${firstExample.h}" alt="${escape(firstExample.alt)}" decoding="async">
      <figcaption><strong>${escape(firstExample.t)}</strong> · ${isEn?'Teaching example from the Syrian curriculum':'نموذج تعليمي من السياق السوري'}</figcaption></figure>
  </div>
  ${isEn ? `<div class="ic-proof" aria-label="Training record"><div><b>+800</b><span>trainees</span></div><div><b>~90</b><span>courses</span></div><div><b>~130</b><span>workshops</span></div></div>` : `<div class="ic-proof" aria-label="سجل التدريب"><div><b>+800</b><span>متدرب ومتدربة</span></div><div><b>~90</b><span>كورساً</span></div><div><b>~130</b><span>ورشة</span></div></div>`}
  <section id="models" style="margin-bottom:24px;"><span id="teacher-gallery" aria-hidden="true"></span>
    <h2>${escape(T.galleryH)}</h2>
    <p style="color:var(--muted);">${escape(T.galleryIntro)}</p>
    ${galleryGroups.map(gr => `<h3 style="margin-top:20px;">${escape(gr.g)}</h3><div class="cards-grid">${gr.items.map(galleryCard).join('')}</div>`).join('')}
    <p style="color:var(--muted);margin-top:14px;">${escape(T.galleryNote)}</p>
    <p style="color:var(--muted);margin-top:6px;">${escape(T.galleryDisclaimer)}</p>
  </section>

  <section id="why" style="margin-bottom:24px;">
    <h2>${escape(T.whyH)}</h2>
    <p>${escape(T.whyLead)}</p>
    <div class="cards-grid">
      ${whyList.map(x => `<article><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.whyNote)}</p>
  </section>

  <section id="options" style="margin-bottom:24px;">
    <h2>${escape(T.modelsH)}</h2>
    <p style="color:var(--muted);">${escape(T.modelsSub)}</p>
    <div class="cards-grid">
      <article style="border:2px solid var(--red);">
        <div>
          <h3>${escape(T.m1H)}</h3>
          <p>${escape(T.m1P)}</p>
        </div>
        <a class="button" href="#b2b-form" data-batch="دفعة داخلية">${escape(T.m1Btn)}</a>
      </article>
      <article>
        <div>
          <h3>${escape(T.m2H)}</h3>
          <p>${escape(T.m2P)}</p>
        </div>
        <a class="button secondary" href="#b2b-form" data-batch="دفعة خارجية">${escape(T.m2Btn)}</a>
      </article>
      <article>
        <div>
          <h3>${escape(T.m3H)}</h3>
          <p>${escape(T.m3P)}</p>
        </div>
        <a class="button secondary" href="#b2b-form" data-batch="دفعة مختلطة">${escape(T.m3Btn)}</a>
      </article>
    </div>
  </section>

  <section id="program" style="margin-bottom:24px;">
    <span class="badge">${escape(T.mainBadge)}</span>
    <h2 style="margin-top:10px;">${escape(T.mainH)}</h2>
    <p>${escape(T.mainP)}</p>
    <p><b>${escape(T.mainAud)}</b></p>
    <h3>${escape(T.mainOutH)}</h3>
    <ul class="check-list">
      ${outcomesList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
    <h3 style="margin-top:20px;">${escape(T.axesH)}</h3>
    <div class="cards-grid">
      ${axesList.map(x => `<article><span class="badge">${escape(isEn ? 'Session ' + x.n : 'الجلسة ' + x.n)}</span><h3>${escape(x.t)}</h3><p>${escape(x.p)}</p><p style="margin:0;"><b>${escape(x.out)}</b></p></article>`).join('')}
    </div>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.axesNote)}</p>
  </section>

  <section id="custom-impact" style="margin-bottom:24px;">
    <h2>${escape(T.custImpactH)}</h2>
    <h3>${escape(T.custH)}</h3>
    <ul class="check-list">
      ${custList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.custIntro)}</p>
    <h3 style="margin-top:20px;">${escape(T.impactH)}</h3>
    <ul class="check-list">
      ${impactList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.impactIntro)}</p>
  </section>

  <section id="support" style="margin-bottom:24px;">
    <h2>${escape(T.supportH)}</h2>
    <p>${escape(T.supportIntro)}</p>
    <ul class="check-list">
      ${supportList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
  </section>

  <section id="trainer" style="margin-bottom:24px;">
    <h2>${escape(T.bioH)}</h2>
    <article>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;">
        <img src="/assets/nawaf-portrait.webp" alt="${escape(isEn ? 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer' : 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال')}" width="120" height="120" style="width:120px;height:120px;border-radius:16px;object-fit:cover;border:1px solid var(--line);" loading="lazy">
        <div style="flex:1;min-width:220px;">
          <p style="margin-bottom:10px;">${escape(T.bio)}</p>
          <p style="margin:0;"><a href="${isEn ? '/en/about' : '/about'}">${escape(T.bioLink)} ${isEn ? '→' : '←'}</a></p>
        </div>
      </div>
    </article>
    <div class="cards-grid" style="margin-top:16px;">
      <article>
        <div class="card-media ratio-4-3"><img src="/assets/digital-teacher-01.webp" width="945" height="516" alt="${escape(isEn ? 'Digital Teacher workshop — hands-on training for teachers on AI applications in education' : 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم')}" loading="lazy"></div>
        <p style="margin:12px 0 0;">${escape(T.photo1Cap)}</p>
      </article>
      <article>
        <div class="card-media ratio-4-3"><img src="/assets/agri-automation-01.webp" width="1080" height="810" alt="${escape(isEn ? 'Task-automation training at Homs University (2025)' : 'تدريب أتمتة المهام في جامعة حمص (2025)')}" loading="lazy"></div>
        <p style="margin:12px 0 0;">${escape(T.photo2Cap)}</p>
      </article>
    </div>
    <p style="margin-top:14px;">${escape(T.hamaItem)}</p>
  </section>

  <section id="scientific" style="margin-bottom:24px;">
    <h2>${escape(T.sciH)}</h2>
    <p style="color:var(--muted);">${escape(T.sciIntro)}</p>
    <article>
      <h3>${escape(T.sciForumH)}</h3>
      <p>${escape(T.sciForumP)}</p>
      <div class="cards-grid" style="margin-top:16px;">
        <article>
          <div class="card-media ratio-4-3"><img src="/assets/forum-board.webp" width="1200" height="675" alt="${escape(T.sciForumCap)}" loading="lazy"></div>
          <p style="margin:12px 0 0;">${escape(T.sciForumCap)}</p>
        </article>
        <article>
          <div class="card-media ratio-4-3"><img src="/assets/pulse-ring.webp" width="1200" height="1600" alt="${escape(T.sciPulseCap)}" loading="lazy"></div>
          <p style="margin:12px 0 0;">${escape(T.sciPulseCap)}</p>
        </article>
      </div>
      <h3 style="margin-top:20px;">${escape(T.sciRobotH)}</h3>
      <p style="margin:0;">${escape(T.sciRobotP)}</p>
    </article>
  </section>

  <section id="steps" style="margin-bottom:24px;">
    <h2>${escape(T.howH)}</h2>
    <h3>${escape(T.rolesH)}</h3>
    <div class="cards-grid">
      <article>
        <h3>${escape(T.roleInstH)}</h3>
        <p style="margin:0;">${escape(T.roleInstP)}</p>
      </article>
      <article>
        <h3>${escape(T.roleTrH)}</h3>
        <p style="margin:0;">${escape(T.roleTrP)}</p>
      </article>
    </div>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.rolesNote)}</p>
    <p style="color:var(--muted);">${escape(T.howNote)}</p>
    <div class="cards-grid">
      ${stepsList.map(x => `<article><span class="badge">${escape(x.n)}</span><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
  </section>

  <section id="downloads" style="margin-bottom:24px;">
    <h2>${escape(T.dlH)}</h2>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="button" href="/assets/nawaf-cv.pdf" target="_blank" rel="noopener">${escape(T.dlCv)}</a>
      <a class="button secondary" href="/assets/nawaf-portfolio.pdf" target="_blank" rel="noopener">${escape(T.dlPortfolio)}</a>
      <a class="button secondary" href="${escape(pdfUrl)}" target="_blank" rel="noopener">${escape(T.dlGuide)}</a>
    </div>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.dlNote)}</p>
  </section>

  <section id="faq" style="margin-bottom:24px;">
    <h2>${escape(T.faqH)}</h2>
    <div class="faq">
      ${faqList.map(x => `<details class="faq-item"><summary>${escape(x.q)}<span class="plus">+</span></summary><div class="ans">${escape(x.a)}</div></details>`).join('')}
    </div>
  </section>

  <section id="request" style="margin-bottom:24px;" aria-label="${escape(T.formH)}">
  ${renderSectorRequest('institute', T.formH, T.formSub, T.formBtn, lang)}
  </section>

`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: lang === 'en' ? 'Deliver the AI for Teachers Program Through Your Institute' : 'قدّم برنامج الذكاء الاصطناعي للمعلمين عبر معهدك',
    provider: { '@id': `${origin}/#nawaf` },
    areaServed: lang === 'en' ? 'Saudi Arabia, Kuwait, Bahrain' : 'المملكة العربية السعودية والكويت والبحرين',
    audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
    description: lang === 'en' ? 'A practical training partnership to build your institute teachers’ skills and attract teachers from outside it — in a live Arabic program that helps them prepare a teaching portfolio from their own subjects.' : 'شراكة تدريبية تطبيقية لتطوير مهارات معلمي معهدك واستقطاب معلمين من خارجه، ضمن برنامج عربي مباشر يساعدهم على إعداد حقيبة تعليمية من موادهم الدراسية.',
    url: `${origin}${isEn ? '/en/institutes' : '/institutes'}`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lang === 'en' ? 'AI training program for institutes' : 'برنامج الذكاء الاصطناعي للمعلمين للمعاهد',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'en' ? 'AI for Teachers: From Preparation to Assessment' : 'الذكاء الاصطناعي للمعلمين: من التحضير إلى التقييم' } }
      ]
    }
  };
  return page(lang === 'en' ? 'Deliver the AI for Teachers Program Through Your Institute' : 'قدّم برنامج الذكاء الاصطناعي للمعلمين عبر معهدك', lang === 'en' ? 'A practical training partnership to build your institute teachers’ skills and attract teachers from outside it — in a live Arabic program that helps them prepare a teaching portfolio from their own subjects.' : 'شراكة تدريبية تطبيقية لتطوير مهارات معلمي معهدك واستقطاب معلمين من خارجه، ضمن برنامج عربي مباشر يساعدهم على إعداد حقيبة تعليمية من موادهم الدراسية.', lang === 'en' ? '/en/institutes' : '/institutes', body, schema, true, '', lang);
}
const renderCompaniesPage = createCompaniesRenderer({ page, escape, renderSectorRequest, origin, authorOf });

/* RSS 2.0 feed of published articles (/feed.xml). Dates come from the
   article record; items without a valid date are listed without pubDate
   rather than with an invented one. */
const renderRssFeed = entries => {
  const items = entries
    .filter(e => e.type === 'article' && e.slug && e.title)
    .slice()
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .map(e => {
      const link = `${origin}/blog/${e.slug}`;
      const d = /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') ? new Date(`${e.date}T00:00:00Z`) : null;
      return `<item><title>${escape(e.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid>${d ? `<pubDate>${d.toUTCString()}</pubDate>` : ''}<description>${escape(e.description || '')}</description></item>`;
    }).join('');
  const newest = entries.map(e => e.updated_at || e.date || '').filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().pop();
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>نواف البوسطة — المقالات والأدلة</title><link>${origin}/blog</link><atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/><description>مقالات وأدلة عملية عن الذكاء الاصطناعي في الشغل اليومي: تحضير الدروس، تدريب فرق العمل، وأتمتة الأعمال.</description><language>ar</language>${newest ? `<lastBuildDate>${new Date(`${newest}T00:00:00Z`).toUTCString()}</lastBuildDate>` : ''}${items}</channel></rss>`;
};

module.exports = { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderRssFeed, renderInstitutesPage, renderCompaniesPage, renderArticleBody, renderInline, prepareArticleBody };
