const origin = 'https://nawaf-albosta-website.vercel.app';
const author = 'نواف البوسطة';
const ogImage = `${origin}/assets/nawaf-portrait.jpg`;
const typeLabels = { article: 'مقال', guide: 'دليل', course: 'كورس' };

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const header = `<header class="site-header"><div class="wrap">
<a class="brand" href="/"><span class="brand-mark">ن</span><span class="brand-text"><b>نواف البوسطة</b><span>مدرّب ذكاء اصطناعي</span></span></a>
<nav aria-label="التنقّل الرئيسي"><a href="/">الرئيسية</a><a href="/learn/">المقالات والأدلة</a><a href="/courses/">الكورسات</a><a href="/#/programs">تدريب المعاهد</a><a href="/#automation">أتمتة الشركات</a></nav>
</div></header>`;

const footer = `<footer class="site-footer"><div class="wrap">
<span>© 2026 نواف البوسطة — جميع الحقوق محفوظة</span>
<span><a href="/learn/">تعلّم مجاناً</a> · <a href="/courses/">الكورسات</a> · <a href="/privacy.html">الخصوصية</a> · <a href="/terms.html">الشروط</a> · <a href="https://wa.me/963985323170" target="_blank" rel="noopener">واتساب</a></span>
</div></footer>`;

const page = (title, description, path, body, schema) => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MBJLWZSD"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());</script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | ${author}</title><meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="canonical" href="${origin}${path}"><link rel="stylesheet" href="/campaign/style.css">
<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${ogImage}">
${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>' : ''}
</head><body>${header}<main><h1>${escape(title)}</h1>${body}</main>${footer}</body></html>`;

const groups = [['article', 'المقالات'], ['guide', 'الأدلة والقوالب'], ['course', 'الكورسات']];
const card = item => `<article><div><span class="badge">${escape(typeLabels[item.type] || 'محتوى')}</span><h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3><p>${escape(item.description)}</p></div>${item.date ? `<small style="color:var(--faint);">${escape(item.date)}</small>` : ''}</article>`;
const featured = [
  { type: 'article', title: 'كيف تحوّل المنشور إلى فرصة تواصل؟', path: '/campaign/article.html', description: 'من المنشور إلى التسجيل وقياس الاهتمام.' },
  { type: 'guide', title: 'دليل تخطيط أول حملة', path: '/campaign/', description: 'ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.' },
  { type: 'course', title: 'الذكاء الاصطناعي للمعلمين', path: '/#/courses', description: 'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم.' }
];
const withPaths = entries => entries.map(item => ({ ...item, path: '/learn/' + item.slug + '/' }));

function detail(item) {
  const fullUrl = origin + item.path;
  const shareText = encodeURIComponent(`${item.title} — ${author}`);
  const shareUrl = encodeURIComponent(fullUrl);
  const body = `<article><div class="meta-line"><span class="badge">${escape(typeLabels[item.type] || 'محتوى')}</span> ${escape(author)} · <time datetime="${escape(item.date)}">${escape(item.date)}</time></div>
<div class="article-text">${escape(item.body)}</div>
<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
${item.slug === 'ai-lesson-plan' ? '<a class="button" href="/#guide">حمّل دليل البرومبتات المجاني</a>' : ''}
${item.link && /^https:\/\//.test(item.link) ? `<a class="button" href="${escape(item.link)}" target="_blank" rel="noopener">${item.type === 'guide' ? 'تحميل الدليل' : 'التفاصيل والتسجيل'}</a>` : ''}
<a class="button secondary" href="/learn/">كل المقالات والأدلة</a>
</div>
<div style="margin-top:24px;padding-top:16px;border-top:1px solid var(--line);display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
<span style="font-size:14px;font-weight:700;color:var(--muted);">شارك الفائدة:</span>
<a class="button secondary" style="margin:0;padding:7px 14px;font-size:13.5px;" href="https://wa.me/?text=${shareText}%20${shareUrl}" target="_blank" rel="noopener">واتساب</a>
<a class="button secondary" style="margin:0;padding:7px 14px;font-size:13.5px;" href="https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}" target="_blank" rel="noopener">X / تويتر</a>
<button type="button" class="secondary" style="margin:0;padding:7px 14px;font-size:13.5px;" onclick="navigator.clipboard&&navigator.clipboard.writeText('${escape(fullUrl)}').then(()=>{this.textContent='تم نسخ الرابط ✓'})">نسخ الرابط</button>
</div></article>`;
  return page(item.title, item.description, item.path, body, item.type === 'article' ? {
    '@context': 'https://schema.org', '@type': 'Article', headline: item.title, description: item.description,
    datePublished: item.date, image: ogImage, author: { '@type': 'Person', name: author, url: origin }, mainEntityOfPage: origin + item.path
  } : null);
}

const cards = (entries, type) => `<div class="cards-grid">${[...entries, ...featured].filter(item => item.type === type).map(card).join('')}</div>`;
const listing = entries => page('تعلّم مجاناً', 'مقالات وأدلة عملية عن الذكاء الاصطناعي في الشغل اليومي.', '/learn/',
  '<div class="page-intro"><span class="kicker">محتوى عملي مجاني</span><h2>ابدأ بالدليل العام</h2><p>خمسة برومبتات جاهزة لتجربة الذكاء الاصطناعي في شغلك اليومي فوراً.</p><a class="button" href="/#guide">حمّل الدليل العام</a></div>' +
  groups.slice(0, 2).map(([type, label]) => `<section><h2>${label}</h2>${cards(entries, type)}</section>`).join(''));

module.exports = { detail, listing, withPaths, cards, page, origin };
