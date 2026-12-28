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
  'https://x.com/noaf_ai',
  'https://t.me/Noafalbosta'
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
<script src="/assets/site-prefs.js" defer></script><link rel="stylesheet" href="/assets/manasa.css"></head><body>${renderSiteHeader(lang, path, hasAlternate ? (isEn ? canonicalAr : enPath) : "")}<main${wide ? ' class="wide' + (['/institutes','/en/institutes','/courses','/en/courses'].includes(path) ? ' ic-page' : '') + '"' : (['/institutes','/en/institutes','/courses','/en/courses'].includes(path) ? ' class="ic-page"' : '')}>${wide ? body : `<h1>${escape(title)}</h1>${body}`}</main>${getFooter(lang)}<script src="/assets/deep-a.js" defer></script>${['/blog','/en/blog'].includes(path) ? '<script src="/assets/deepen-works.js" defer></script>' : ''}</body></html>`;
};

const card = item => `<article><div><span class="badge">${escape(typeLabels[item.type] || 'محتوى')}</span><h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3><p>${escape(item.description)}</p></div>${item.date ? `<small style="color:var(--faint);">${escape(item.date)}</small>` : ''}</article>`;

const featured = [
  { type: 'article', title: 'كيف تحوّل المنشور إلى فرصة تواصل؟', path: '/campaign/article.html', description: 'من المنشور إلى التسجيل وقياس الاهتمام.', date: '2026-11-28', body: '' },
  { type: 'guide', title: '10 وكلاء ذكاء اصطناعي تبنيهم قبل ما توظّف', excerpt: 'دليل عملي لبناء 10 وكلاء ذكاء اصطناعي لأعمالك قبل التوظيف.', href: '/guides/10-agents', date: '2026-12-24', read: 'دليل مجاني' },
    { type: 'guide', title: '10 موظفين ذكاء اصطناعي لشركتك', excerpt: 'دليل عملي لتوظيف 10 موظفين ذكاء اصطناعي داخل شركتك.', href: '/guides/10-employees', date: '2026-12-24', read: 'دليل مجاني' },
    { type: 'guide', title: 'دليل تخطيط أول حملة', path: '/guides/first-campaign', description: 'ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.', date: '2026-11-28', body: '' },
  { type: 'course', title: 'الذكاء الاصطناعي للمعلمين', path: '/courses/ai-for-teachers', description: 'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم.', date: '2026-11-25', body: '',
    course_data: { audience: 'المعلمون والمعلمات من جميع التخصصات والمراحل', level: 'مبتدئ — لا يشترط خبرة تقنية', method: 'مسجّل بالكامل عبر Telegram — بلا جلسات مباشرة', duration: 'نحو 4.5 ساعات عملية', status: 'التسجيل مفتوح', cover: '/assets/ai-teachers-cover-20261228.svg' },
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
    meta_title: en.meta_title || en.title || item.meta_title,
    meta_description: en.meta_description || en.description || item.meta_description,
    tldr: en.tldr || '',
    body: en.body || item.body,
    cover_alt: en.cover_alt || en.title || item.cover_alt,
    faqs: Array.isArray(en.faqs) ? en.faqs : [],
    course_data: en.course_data && Object.keys(en.course_data).length ? en.course_data : item.course_data
  };
};

const hasTranslation = item => Boolean(item.en_data?.title && item.en_data?.description && item.en_data?.body);
const withPaths = (entries, lang = 'ar') => (lang === 'en' ? entries.filter(hasTranslation) : entries).map(raw => {
  const item = applyArticleCover(teacherCoursePublicView(localizeItem(raw, lang)), lang);
  const prefix = lang === 'en' ? '/en' : '';
  return {
    ...item,
    path: item.type === 'article' ? `${prefix}/blog/${item.slug}` : item.type === 'course' ? `${prefix}/courses/${item.slug}` : `${prefix}/blog/${item.slug}`
  };
});


// أغلفة المقالات والأدلة المنشورة — نسخة 2026-12-27 المعتمدة من نواف.
// تربط كل slug بغلافه الجديد في lib/article-covers.js حتى تتحدث البطاقة
// وصفحة المقالة وog:image معاً دون تغيير العناوين أو المحتوى أو الروابط.
const ARTICLE_COVER_ALTS = {
  "whatsapp-claude-code-chatgpt": "غلاف دليل اربط واتساب بالذكاء الاصطناعي: هاتف عملاق وعدسة تبحث في فقاعات المحادثة",
  "faceless-series": "غلاف دليل السلسلة بلا وجه: كلاكيت وبكرة فيلم وكرسي مخرج فارغ",
  "diffit-for-teachers-review": "غلاف مقال Diffit للمعلمين: دائرة كسور حجرية فوق كتاب",
  "one-person-company-ai-system": "غلاف مقال شركة كاملة بشخص واحد: ملك شطرنج حجري فوق تروس",
  "teacher-ai-question-bank-review": "غلاف مقال بنك أسئلة يُفحص قبل الاعتماد: خزنة تنفتح ودرع علامة صح",
  "vibe-coding-honestly": "غلاف مقال Vibe Coding بصدق: قوسا كود كجسر نصف صلب نصف منهار",
  "ai-automation-where-to-start": "غلاف مقال أتمتة الأعمال من أين تبدأ: ترس عملاق يدير ناقل صناديق",
  "ai-team-training-program": "غلاف مقال تدريب فريقك بالمخرجات لا المحاضرات: قطع شطرنج تصعد درجاً",
  "ai-lesson-plan": "غلاف مقال برومبت يعطيك خطة درس واضحة: ريشة ترسم مسار درس على كتاب حجري",
  "ai-lesson-prep-workflow": "غلاف مقال اختصر تحضيرك اليومي: ساعة حجرية دوّارة وصفحات تتطاير",
  "ai-printable-exams": "غلاف مقال اختبار جاهز للطباعة: طابعة حجرية تخرج ورقة اختبار متوهجة",
  "ai-teacher-common-mistakes": "غلاف مقال أخطاء المبتدئ مع الذكاء الاصطناعي: عدسة متشققة فوق مثلث تحذير",
  "ai-lesson-slides": "غلاف مقال من نص الدرس إلى عرض تقديمي: شاشة تنبثق من كتاب مفتوح",
  "campaign-article": "غلاف مقال من المنشور إلى فرصة تواصل: ميغافون ومسار ضوئي لمصافحة",
  "10-agents": "غلاف دليل وكلاء ذكاء اصطناعي قبل ما توظّف: نواة متوهجة وكرات روبوت حولها",
  "10-employees": "غلاف دليل موظفون ذكاء اصطناعي لشركتك: صف روبوتات حجرية كفريق",
  "first-campaign": "غلاف دليل خطّط أول حملة: هدف حجري وسهم بالمركز"
};
const applyArticleCover = (item, lang = 'ar') => {
  if (!item || typeof item !== 'object') return item;
  const rawPath = String(item.path || item.href || '');
  const key = item.slug || (rawPath === '/campaign/article.html' ? 'campaign-article' : rawPath.replace(/\/+$/, '').split('/').pop());
  if (!key || !ARTICLE_COVER_ALTS[key]) return item;
  const cover = `/assets/article-cover-${key}-20261227.jpg`;
  return { ...item, cover_image: cover, og_image: origin + cover, cover_alt: lang === 'en' && item.cover_alt ? item.cover_alt : ARTICLE_COVER_ALTS[key] };
};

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
    : `<div id="download" style="margin-top:24px;"><article><h2>التسجيل في الكورس</h2><p>أكمل التسجيل وفق تعليمات الكورس.</p>${hasExternalLink ? `<a class="button" href="${escape(item.link)}" target="_blank" rel="noopener">التفاصيل والتسجيل الآن</a>` : '<a class="button" href="/#/courses">عرض تفاصيل التسجيل</a>'}</article></div>`;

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
    p: 'We review your request first. If it is a fit, we offer a free 30-minute introductory consultation to assess your needs. It does not include implementation or a detailed technical study.',
    btn: 'Request an introductory consultation', href: '/en/companies#companies-form',
    btn2: isAutomation ? 'AI automation & WhatsApp agent service' : 'Explore company solutions',
    href2: isAutomation ? '/en/services/ai-automation' : '/en/companies'
  } : audience === 'company' ? {
    h: 'بدك تطبّق هاد بشركتك؟',
    p: 'الاستشارة التعريفية مجانية لمدة 30 دقيقة، بعد مراجعة الطلب. نحدد خلالها مدى ملاءمة خدماتنا لاحتياجات مؤسستك، ولا تشمل تنفيذاً مجانياً أو دراسة تقنية تفصيلية.',
    btn: 'اطلب استشارة تعريفية',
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
  item = applyArticleCover(item, lang);
  item = teacherCoursePublicView(item);
  const isEn = lang === 'en';
  const T = isEn ? {
    summary: 'At a glance', contents: 'In this article', published: 'Published', read: '', faq: 'Article tools',
    guide: 'Get the free prompt guide (Arabic)', external: 'Visit the linked resource', hub: 'All articles & guides', hubPath: '/en/blog',
    share: 'Share this article', copy: 'Copy link', copied: 'Link copied', whatsapp: 'WhatsApp', telegram: 'Telegram',
    author: 'About the author', authorDesc: 'AI systems trainer and business automation developer, founder of Manasa Digital.', about: 'About Nawaf →', related: 'Related articles'
  } : {
    summary: 'الخلاصة', contents: 'محتويات المقال', published: 'نُشر في', read: ' قراءة', faq: 'أدوات المقال',
    guide: 'تصفّح الأدلة المجانية', external: 'افتح المرجع المرتبط', hub: 'كل المقالات والأدلة', hubPath: '/blog',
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
          ${item.slug === 'ai-lesson-plan' ? `<a class="button" href="/guides/">${T.guide}</a>` : ''}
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
const COURSE_COVER = '/assets/ai-teachers-cover-20261228.svg'; // الغلاف الإعلاني المعتمد — نفس غلاف صفحة الكورس من بره ومن جوه
const courseCoverOf = item => {
  if (item.slug === 'ai-for-teachers') return { src: COURSE_COVER, dims: ' width="1080" height="1080"' };
  const cd = item.course_data && typeof item.course_data === 'object' ? item.course_data : {};
  if (item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image)) return { src: item.cover_image, dims: '' };
  if (cd.cover && /^(?:https:\/\/|\/assets\/)/.test(cd.cover)) return { src: cd.cover, dims: cd.cover === COURSE_COVER ? ' width="1080" height="1080"' : '' };
  if (item.slug === 'ai-for-teachers') return { src: COURSE_COVER, dims: ' width="1080" height="1080"' };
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
    ${cover ? (cover.src === COURSE_COVER ? `<div class="card-media" style="aspect-ratio:1/1;background:#000;flex:0 0 auto;width:100%;"><img src="${escape(cover.src)}"${cover.dims} style="width:100%;height:100%;aspect-ratio:1/1;min-height:0;object-fit:cover;object-position:center;display:block;" alt="${escape(item.cover_alt || title)}" loading="lazy"></div>` : `<div class="card-media"><img src="${escape(cover.src)}"${cover.dims} alt="${escape(item.cover_alt || title)}" loading="lazy"></div>`) : ''}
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
    ? `<p style="color:var(--muted);max-width:720px;">Learn in Arabic at your own pace with Nawaf Albosta. Register by WhatsApp.</p>`
    : `<p style="color:var(--muted);max-width:720px;">كورس مسجّل مع نواف البوسطة. التسجيل عبر واتساب.</p>`;
  const empty = items.length ? '' : `<div class="empty-state"><b>${escape(isEn ? 'No courses yet' : 'لا توجد كورسات بعد')}</b>${escape(isEn ? 'New courses will appear here as soon as they launch.' : 'ستظهر الكورسات الجديدة هنا فور إطلاقها.')}</div>`;
  const academy = isEn ? intro : `<section class="courses-hero"><span class="courses-badge">● منصة ديجيتال · Manasa Digital</span><h2>طوّر مهاراتك <em>بالذكاء الاصطناعي</em></h2><p>كورس مسجّل مع نواف البوسطة. التسجيل عبر واتساب.</p><div class="courses-stats"><span><b>+800</b> متدرب</span><span><b>~90</b> دورة</span><span><b>~130</b> ورشة</span></div></section>`;
  const future = isEn ? '' : `<h2 style="margin:36px 0 4px;">برامج قيد التحضير</h2><p style="color:var(--muted);margin:0;">التسجيل غير مفتوح حالياً. يمكنك طلب إشعار عند الإطلاق.</p><div class="future-tracks"><article class="future-track"><img src="/assets/ai-founder-cover-20261227.svg" alt="نواف البوسطة — غلاف منهجية AI Founder" width="1080" height="1080" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;object-position:center;border-radius:0;margin:0 0 16px;background:#141414;"><span class="badge">قادم</span><h3>منهجية AI Founder</h3><p><strong>أونلاين مباشر</strong> · ست وحدات و24 درساً لبناء منتج ذكاء اصطناعي من الفكرة إلى الإطلاق.</p><a class="button" style="margin:0 0 10px;" href="/courses/ai-founder">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد تسجيل اهتمامي بمسار AI Founder عند إطلاقه.')}" target="_blank" rel="noopener">سجّل اهتمامك عبر واتساب ←</a></article><article class="future-track"><img src="/assets/idea-to-dollar-cover-20261227.svg" alt="نواف البوسطة — غلاف من الفكرة للدولار" width="1080" height="1080" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;aspect-ratio:1/1;object-fit:cover;object-position:center;border-radius:0;margin:0 0 16px;background:#141414;"><span class="badge">قادم</span><h3>من الفكرة للدولار</h3><p><strong>أونلاين مباشر</strong> · خمس وحدات في 25 درساً لتحويل الفكرة إلى دخل.</p><a class="button" style="margin:0 0 10px;" href="/courses/idea-to-dollar">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد تسجيل اهتمامي بمسار من الفكرة للدولار عند إطلاقه.')}" target="_blank" rel="noopener">سجّل اهتمامك عبر واتساب ←</a></article></div>`;
  if (isEn) return `${academy}<div class="academy-grid">${items.map(item => courseCard(item, lang)).join('')}</div>${empty}${future}`;
  const futureCards = future.replace(/^<h2[^>]*>برامج قيد التحضير<\/h2><p[^>]*>.*?<\/p><div class="future-tracks">/, '').replace(/<\/div>$/, '');
  return `${academy}<div class="courses-trio">${items.map(item => courseCard(item, lang)).join('')}${futureCards}</div><h2 style="margin:36px 0 4px;">كورسات احترافية</h2><p style="color:var(--muted);margin:0;">كورسات احترافية متقدمة مع نواف البوسطة — التسجيل مفتوح عبر واتساب. اضغط عرض التفاصيل لمحاور كل كورس ومخرجاته.</p><div class="courses-trio"><article class="academy-card"><div class="card-media" style="aspect-ratio:1/1;background:#000;"><img src="/assets/gen-ai-marketing-cover-20261227.svg" width="1080" height="1080" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;" alt="نواف البوسطة — غلاف كورس Gen AI for Marketing" loading="lazy"></div><div><span class="badge">كورس احترافي</span><h3 dir="ltr" style="text-align:right;"><a href="/courses/gen-ai-marketing">Gen AI for Marketing</a></h3><p><strong>الذكاء الاصطناعي التوليدي للتسويق</strong></p><p>من فكرة واحدة إلى حملة كاملة: محتوى وإعلانات وصفحة عرض وقياس.</p><dl style="margin:14px 0 0;display:grid;gap:6px;font-size:14.5px;"><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">الجمهور:</dt><dd style="margin:0;font-weight:600;">مسوّقون وصنّاع محتوى وأصحاب أعمال</dd></div><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">المحاور:</dt><dd style="margin:0;font-weight:600;">5 محاور عملية بمخرجات حقيقية</dd></div></dl></div><div style="margin-top:18px;"><p style="margin:0 0 12px;"><span class="status-pill">التسجيل مفتوح</span></p><a class="button" style="margin:0 0 10px;" href="/courses/gen-ai-marketing">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد التسجيل في كورس Gen AI for Marketing.')}" target="_blank" rel="noopener">سجّل عبر واتساب ←</a></div></article><article class="academy-card"><div class="card-media" style="aspect-ratio:1/1;background:#000;"><img src="/assets/ai-stack-ceos-cover-20261227.svg" width="1080" height="1080" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;" alt="نواف البوسطة — غلاف كورس AI Stack for CEOs" loading="lazy"></div><div><span class="badge">كورس احترافي</span><h3 dir="ltr" style="text-align:right;"><a href="/courses/ai-stack-for-ceos">AI Stack for CEOs</a></h3><p><strong>منظومة أدوات الذكاء الاصطناعي للمديرين التنفيذيين</strong></p><p>منظومة قيادة واحدة لقرارات أسرع ومتابعة بلا اجتماعات زائدة.</p><dl style="margin:14px 0 0;display:grid;gap:6px;font-size:14.5px;"><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">الجمهور:</dt><dd style="margin:0;font-weight:600;">مديرون تنفيذيون وأصحاب شركات</dd></div><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">المحاور:</dt><dd style="margin:0;font-weight:600;">5 محاور عملية بمخرجات حقيقية</dd></div></dl></div><div style="margin-top:18px;"><p style="margin:0 0 12px;"><span class="status-pill">التسجيل مفتوح</span></p><a class="button" style="margin:0 0 10px;" href="/courses/ai-stack-for-ceos">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد التسجيل في كورس AI Stack for CEOs.')}" target="_blank" rel="noopener">سجّل عبر واتساب ←</a></div></article><article class="academy-card"><div class="card-media" style="aspect-ratio:1/1;background:#000;"><img src="/assets/ai-automation-marketing-cover-20261227.svg" width="1080" height="1080" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;" alt="نواف البوسطة — غلاف كورس AI Automation for Marketing" loading="lazy"></div><div><span class="badge">كورس احترافي</span><h3 dir="ltr" style="text-align:right;"><a href="/courses/ai-automation-for-marketing">AI Automation for Marketing</a></h3><p><strong>أتمتة التسويق بالذكاء الاصطناعي</strong></p><p>منظومة تسويق تعمل وأنت نائم: محتوى ورد أول ومتابعة حتى الإغلاق.</p><dl style="margin:14px 0 0;display:grid;gap:6px;font-size:14.5px;"><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">الجمهور:</dt><dd style="margin:0;font-weight:600;">مسوّقون ووكالات وأصحاب متاجر</dd></div><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">المحاور:</dt><dd style="margin:0;font-weight:600;">5 محاور عملية بمخرجات حقيقية</dd></div></dl></div><div style="margin-top:18px;"><p style="margin:0 0 12px;"><span class="status-pill">التسجيل مفتوح</span></p><a class="button" style="margin:0 0 10px;" href="/courses/ai-automation-for-marketing">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد التسجيل في كورس AI Automation for Marketing.')}" target="_blank" rel="noopener">سجّل عبر واتساب ←</a></div></article><article class="academy-card"><div class="card-media" style="aspect-ratio:1/1;background:#000;"><img src="/assets/agentic-ai-executives-cover-20261227.svg" width="1080" height="1080" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;" alt="نواف البوسطة — غلاف كورس Agentic AI for Executives and CEOs" loading="lazy"></div><div><span class="badge">كورس احترافي</span><h3 dir="ltr" style="text-align:right;"><a href="/courses/agentic-ai-for-executives">Agentic AI for Executives and CEOs</a></h3><p><strong>الذكاء الاصطناعي الوكيلي للتنفيذيين</strong></p><p>فريق وكلاء يعمل داخل شركتك وأنت تعتمد بصلاحيات محددة.</p><dl style="margin:14px 0 0;display:grid;gap:6px;font-size:14.5px;"><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">الجمهور:</dt><dd style="margin:0;font-weight:600;">تنفيذيون ومديرون وقادة فرق</dd></div><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">المحاور:</dt><dd style="margin:0;font-weight:600;">5 محاور عملية بمخرجات حقيقية</dd></div></dl></div><div style="margin-top:18px;"><p style="margin:0 0 12px;"><span class="status-pill">التسجيل مفتوح</span></p><a class="button" style="margin:0 0 10px;" href="/courses/agentic-ai-for-executives">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد التسجيل في كورس Agentic AI for Executives and CEOs.')}" target="_blank" rel="noopener">سجّل عبر واتساب ←</a></div></article><article class="academy-card"><div class="card-media" style="aspect-ratio:1/1;background:#000;"><img src="/assets/vibe-coding-mastery-cover-20261227.svg" width="1080" height="1080" style="width:100%;height:100%;object-fit:cover;object-position:center;display:block;" alt="نواف البوسطة — غلاف كورس Vibe Coding Mastery" loading="lazy"></div><div><span class="badge">كورس احترافي</span><h3 dir="ltr" style="text-align:right;"><a href="/courses/vibe-coding-mastery">Vibe Coding Mastery</a></h3><p><strong>احتراف البرمجة بالذكاء الاصطناعي</strong></p><p>من فكرة على ورقة إلى منتج حقيقي منشور ببيانات ومستخدمين.</p><dl style="margin:14px 0 0;display:grid;gap:6px;font-size:14.5px;"><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">الجمهور:</dt><dd style="margin:0;font-weight:600;">رواد أعمال وصنّاع منتجات ومبرمجون</dd></div><div style="display:flex;gap:8px;"><dt style="color:var(--faint);font-weight:700;flex-shrink:0;">المحاور:</dt><dd style="margin:0;font-weight:600;">5 محاور عملية بمخرجات حقيقية</dd></div></dl></div><div style="margin-top:18px;"><p style="margin:0 0 12px;"><span class="status-pill">التسجيل مفتوح</span></p><a class="button" style="margin:0 0 10px;" href="/courses/vibe-coding-mastery">عرض التفاصيل ←</a><br><a href="https://wa.me/963985323170?text=${encodeURIComponent('مرحباً نواف، أريد التسجيل في كورس Vibe Coding Mastery.')}" target="_blank" rel="noopener">سجّل عبر واتساب ←</a></div></article></div>${empty}<h2 style="margin:28px 0 4px;">برامج قيد التحضير</h2><p style="color:var(--muted);margin:0;">التسجيل غير مفتوح حالياً للبرامج القادمة. يمكنك طلب إشعار عند الإطلاق.</p>`;
};

function listing(entries, lang = 'ar') {
  const isEn = lang === 'en';
  // EN list shows only translated entries — never Arabic-only hardcoded cards as if translated.
  const allItems = isEn ? [...entries] : [...entries, ...featured.filter(f => f.type !== 'course')].map(item => applyArticleCover(item, lang));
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
    guideBtn: 'تصفّح الأدلة المجانية',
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
    nextH: 'خدمات مرتبطة بالأدلة',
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
    ctaBtn: 'اطلب استشارة تعريفية'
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
    <article class="dp-card" data-type="${escape(item.type)}" data-slug="${escape(item.slug || '')}" data-published="${escape(item.date || '')}" data-cat="${escape(cats.map(tokenOf).join(' '))}" data-search="${escape(searchText)}">
      ${(item.type === 'article' || item.type === 'guide') && item.cover_image ? `<img class="md-cover" loading="lazy" width="1200" height="630" src="${escape(thumbOf(item))}" alt="${escape(item.cover_alt || item.title)}">` : ''}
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
    <p>${isEn ? 'Explore lesson plans, content workflows, programming examples and guides to training teams and automating tasks.' : 'خطط دروس وأمثلة برمجية وأدلة لتدريب الفرق وأتمتة المهام.'}</p>
    <p class="dp-byline">${L.byline}</p>
    <a class="button" href="/guides/">${escape(L.guideBtn)}</a>
  </div>

  <section aria-labelledby="dp-list-h">
    <h2 id="dp-list-h" class="dp-sr">${escape(L.listH)}</h2>
    <div class="dp-filterbar">
      <ul class="dp-pills" aria-label="${escape(L.filterLabel)}">${pills}</ul>
      <div class="dp-searchwrap">
        <label for="dpSearch">${escape(L.searchLabel)}</label>
        <input type="search" id="dpSearch" class="dp-search" placeholder="${escape(L.searchPh)}" autocomplete="off">
        <button type="button" id="dpClear" class="dp-clear" hidden style="color:#8f1d1d !important;background:#fff !important;border:1px solid #c98a8a !important;">${escape(L.clear)}</button>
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
    `- [تدريب الذكاء الاصطناعي للشركات وأتمتة الأعمال](${origin}/companies): تدريب الموظفين والقيادات، أتمتة العمليات والأنظمة الذكية، أو حل متكامل يبني النظام ويدرّب الفريق على استخدامه. استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب والتأكد من ملاءمته.`,
    `- [من أنا](${origin}/about): قصة نواف البوسطة ورسالته في التدريب العملي.`,
    `- [المقالات والأدلة](${origin}/blog): مركز المحتوى والمقالات.`,
    `- [أتمتة الأعمال ووكيل واتساب الذكي](${origin}/services/ai-automation): خدمة أتمتة العمليات ومساعد خدمة العملاء على واتساب للشركات، تبدأ باستشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب والتأكد من ملاءمته.`,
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
    `- [دليل تخطيط أول حملة](${origin}/guides/first-campaign): ورقة عمل لتحديد الجمهور وقياس النتائج.`,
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
    kicker: 'للمعاهد والمدارس',
    h1: 'برنامج عملي للذكاء الاصطناعي لمعلّمي معهدك',
    intro: 'اختر مادة يدرّسها معلموك. يجهّز كل مشارك خطة درس ووسيلة شرح وأداة تقييم، ثم يراجعها مع المدرب قبل استخدامها في الصف.',
    heroFacts: '12 ساعة مباشرة · 6 جلسات · متابعة شهرين ضمن نطاق متفق عليه',
    cta: 'ناقش شراكة تدريبية',
    pdf: 'تحميل دليل الشراكة',
    whyH: 'ما الذي يحصل عليه المعهد؟',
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
    bio: 'يقود التدريب نواف البوسطة، مؤسس Manasa Digital ومدرّب الذكاء الاصطناعي في سوريا. يراجع تطبيقات المعلمين على موادهم ويقدّم ملاحظات فردية.',
    bioLink: 'اقرأ قصته كاملة',
    photo1Cap: 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.',
    photo2Cap: 'ورشة أتمتة المهام الزراعية — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.',
    hamaItem: 'ورشة جامعة حماة — 29 تشرين الثاني 2026: ورشة «كيف تدرس بالذكاء الاصطناعي» لطلاب جامعيين (40–50 طالباً) — تطبيق عملي مباشر على الدراسة بالذكاء الاصطناعي.',
    howH: 'خطوات بدء التعاون',
    howNote: 'خطوات مقترحة لبدء التعاون، وليست التزاماً تعاقدياً — تُثبَّت التفاصيل كتابياً في الاتفاق قبل بدء التسويق.',
    formH: 'ناقش شراكة تدريبية',
    formSub: 'اترك وسيلة تواصل واحدة لنردّ عليك. إرسال الطلب لا يعني حجز موعد.',
    formBtn: 'إرسال طلب التعاون',
    galleryH: 'نماذج من مواد الدروس',
    galleryIntro: 'نماذج من السياق التعليمي السوري، ويمكن تكييف أنشطتها وفق المنهج واحتياجات المعهد.',
    galleryNote: 'نماذج من مواد الدروس من السياق السوري، قابلة للتكييف مع مناهج المؤسسة واحتياجات معلميها.',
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
  <style>
.ic-page .sector-institute{background:radial-gradient(720px 460px at 88% 0,rgba(227,30,36,.42),transparent 62%),radial-gradient(560px 380px at 6% 88%,rgba(227,30,36,.20),transparent 64%),linear-gradient(155deg,#050505,#141414 58%,#200608);color:#fff;border:1px solid rgba(227,30,36,.45);border-radius:26px;padding:52px 44px;margin-top:22px;box-shadow:0 28px 64px rgba(20,20,20,.28)}
.ic-page .sector-institute .sector-kicker{background:rgba(227,30,36,.12);color:#ff8a8e;border:1px solid rgba(227,30,36,.65);border-radius:999px;padding:5px 14px;font-weight:800;display:inline-block}
.ic-page .sector-institute h1{color:#fff;font-size:clamp(30px,4.2vw,50px);line-height:1.28;margin:16px 0 14px}
.ic-page .sector-institute p{color:#e3e3e7;font-size:18px}
.ic-page .sector-institute .sector-facts{color:#ff8a8e;font-weight:800}
.ic-page .sector-institute .button.secondary{background:transparent!important;color:#fff!important;border-color:rgba(255,255,255,.55)!important}
.ic-page .sector-institute figure{position:relative;margin:0}
.ic-page .sector-institute figure img{width:100%;border-radius:20px;border:1px solid rgba(255,255,255,.25);display:block}
.ic-page .sector-institute figcaption{color:#c9c9cf;margin-top:10px;font-size:14px}
.ic-page .inst-chip{position:absolute;background:rgba(10,10,10,.86);color:#fff;border:1px solid rgba(227,30,36,.7);border-radius:999px;padding:6px 14px;font-weight:800;font-size:13.5px;backdrop-filter:blur(4px)}
.ic-page .inst-chip.c1{top:14px;inset-inline-start:14px}
.ic-page .inst-chip.c2{bottom:44px;inset-inline-end:14px}
.ic-page .ic-proof{border:1px solid rgba(227,30,36,.5);background:linear-gradient(155deg,#141414,#200608)}
.ic-page .ic-proof b{color:#ff4d52}
.ic-page section>h2{position:relative;padding-inline-start:16px}
.ic-page section>h2::before{content:"";position:absolute;inset-inline-start:0;top:6px;bottom:6px;width:5px;border-radius:99px;background:#E31E24}
.ic-page .cards-grid>article{border-radius:18px;transition:.15s}
.ic-page .cards-grid>article:hover{border-color:#f3b8bc;box-shadow:0 14px 34px rgba(20,20,20,.08)}
.ic-page .badge{background:#FFF0F2;color:#a30f15;border:1px solid #f3c9ce}
@media(max-width:900px){.ic-page .sector-institute{padding:34px 22px}}
@media(max-width:640px){.ic-page .sector-institute h1{font-size:30px}.ic-page .inst-chip{font-size:12px;padding:5px 10px}}
</style>
  <div class="sector-hero sector-institute">
    <div><span class="sector-kicker">${escape(T.kicker)}</span>
      <h1>${escape(T.h1)}</h1><p>${escape(T.intro)}</p><p class="sector-facts">${escape(T.heroFacts)}</p>
      <div class="sector-actions"><a class="button" href="#b2b-form">${escape(T.cta)}</a>
      <a class="button secondary" href="#models">${isEn?'Explore teaching samples':'شاهد النماذج التعليمية'}</a></div>
    </div>
    <figure><img src="data:image/webp;base64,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" width="1100" height="727" alt="${isEn?'Nawaf Albosta leading a hands-on AI workshop at Hama University':'نواف البوسطة يقود ورشة عملية بالذكاء الاصطناعي في جامعة حماة'}" decoding="async">
      <span class="inst-chip c1">${isEn?'6 live sessions':'6 جلسات مباشرة'}</span><span class="inst-chip c2">${isEn?'A teaching portfolio per teacher':'حقيبة تعليمية لكل معلم'}</span>
      <figcaption>${isEn?'Hands-on AI workshop led by Nawaf Albosta — Hama University, 29 November 2026.':'ورشة عملية بالذكاء الاصطناعي بقيادة نواف البوسطة — جامعة حماة، 29 تشرين الثاني 2026.'}</figcaption></figure>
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
