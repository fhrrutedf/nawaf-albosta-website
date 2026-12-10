const origin = 'https://manasadigital.com';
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

const getHeader = (lang = 'ar') => {
  const isEn = lang === 'en';
  const p = isEn ? '/en' : '';
  const t = isEn ? {
    home: 'Home', institutes: 'For Institutes', companies: 'For Companies',
    courses: 'Courses', allCourses: 'All Courses', aiTeachers: 'AI for Teachers',
    work: 'Work', articles: 'Articles & Resources', allArticles: 'Articles & Guides',
    freeGuide: 'Free Guide', resources: 'Resource Library',
    about: 'About Nawaf', bio: 'Bio & Story', cv: 'CV (PDF)', portfolio: 'Portfolio (PDF)',
    contact: 'Contact', contactUs: 'Contact Us', openMenu: 'Open menu',
    brandSub: 'AI Training & Automation', brandName: 'Nawaf Albosta'
  } : {
    home: 'الرئيسية', institutes: 'المعاهد', companies: 'الشركات',
    courses: 'الكورسات', allCourses: 'كل الكورسات', aiTeachers: 'الذكاء الاصطناعي للمعلمين',
    work: 'الأعمال', articles: 'المقالات والموارد', allArticles: 'المقالات والأدلة',
    freeGuide: 'الدليل المجاني', resources: 'مكتبة الموارد',
    about: 'عن نواف', bio: 'السيرة والقصة', cv: 'السيرة الذاتية (PDF)', portfolio: 'ملف الأعمال (PDF)',
    contact: 'تواصل', contactUs: 'تواصل معنا', openMenu: 'فتح القائمة',
    brandSub: 'تدريب وأتمتة الذكاء الاصطناعي', brandName: 'نواف البوسطة'
  };
  /* الترويسة الموحدة — مطابقة لنظام التصميم (assets/design-system.css §6).
     زر التواصل سياقي: /contact (لا تحويل لكل الأزرار إلى صفحة المعاهد). */
  return `<header class="site-header"><div class="wrap site-header-inner">
<a class="brand" href="${p || '/'}"><span class="brand-mark">ن</span><span class="brand-text"><b>${t.brandName}</b><span>${t.brandSub}</span></span></a>
<button class="nav-toggle" id="navToggle" aria-label="${t.openMenu}" aria-expanded="false" aria-controls="siteNav"><svg class="ic-menu" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="ic-close" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<nav class="site-nav" id="siteNav" aria-label="Main Navigation"><a href="${p || '/'}">${t.home}</a><a href="${p}/institutes">${t.institutes}</a><a href="${p}/companies">${t.companies}</a><div class="has-submenu"><a href="${p}/courses" aria-haspopup="true">${t.courses}</a><div class="submenu"><a href="${p}/courses">${t.allCourses}</a><a href="/courses/ai-for-teachers">${t.aiTeachers}</a></div></div><a href="${p}/works">${t.work}</a><div class="has-submenu"><a href="${isEn ? '/en/blog' : '/learn/'}" aria-haspopup="true">${t.articles}</a><div class="submenu"><a href="${isEn ? '/en/blog' : '/learn/'}">${t.allArticles}</a><a href="/#guide">${t.freeGuide}</a><a href="/#resources">${t.resources}</a></div></div><div class="has-submenu"><a href="${p}/about" aria-haspopup="true">${t.about}</a><div class="submenu"><a href="${p}/about">${t.bio}</a><a href="/assets/nawaf-cv.pdf" target="_blank" rel="noopener">${t.cv}</a><a href="/assets/nawaf-portfolio.pdf" target="_blank" rel="noopener">${t.portfolio}</a></div></div><a href="/contact">${t.contact}</a><a class="btn btn-red btn-sm nav-cta" href="/contact">${t.contactUs}</a><span class="header-controls" id="headerControls"></span></nav>
</div></header>`;
};

const getFooter = (lang = 'ar') => {
  const isEn = lang === 'en';
  const p = isEn ? '/en' : '';
  return `<footer class="site-footer"><div class="wrap">
<span>${isEn ? '© 2026 Nawaf Albosta — All rights reserved' : '© 2026 نواف البوسطة — جميع الحقوق محفوظة'}</span>
<span><a href="${isEn ? '/en/blog' : '/learn/'}">${isEn ? 'Articles' : 'تعلّم مجاناً'}</a> · <a href="${p}/courses">${isEn ? 'Courses' : 'الكورسات'}</a> · <a href="/privacy.html">${isEn ? 'Privacy' : 'الخصوصية'}</a> · <a href="/terms.html">${isEn ? 'Terms' : 'الشروط'}</a> · <a href="https://wa.me/963985323170" target="_blank" rel="noopener">${isEn ? 'WhatsApp' : 'واتساب'}</a></span>
</div></footer>`;
};

const page = (title, description, path, body, schema, wide = false, customOgImage = '', lang = 'ar', publishedAt = '', hasAlternate = true) => {
  const isEn = lang === 'en';
  const socialImg = customOgImage && /^https:\/\//.test(customOgImage) ? customOgImage : ogImageDefault;
  const arPath = path.startsWith('/en') ? (path.slice(3) || '/') : path;
  const enPath = path.startsWith('/en') ? path : ('/en' + (path === '/' ? '' : path));
  return `<!doctype html>
<html lang="${isEn ? 'en' : 'ar'}" dir="${isEn ? 'ltr' : 'rtl'}"><head><meta charset="utf-8"><script>window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});</script><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MBJLWZSD"></script><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<script>try{document.documentElement.setAttribute('data-theme',localStorage.getItem('nawaf_theme')||'light')}catch(e){document.documentElement.setAttribute('data-theme','light')}</script>
<title>${escape(title)} | ${authorOf(lang)}</title><meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="canonical" href="${origin}${path}">
<link rel="alternate" hreflang="ar" href="${origin}${arPath}">
${hasAlternate ? `<link rel="alternate" hreflang="en" href="${origin}${enPath}">` : ''}
<link rel="stylesheet" href="/assets/design-system.css">
<link rel="stylesheet" href="/campaign/style.css">
<meta property="og:type" content="${publishedAt ? 'article' : 'website'}">${publishedAt && publishedAt !== 'article' ? '<meta property="article:published_time" content="' + escape(publishedAt) + '">' : ''}<meta property="og:locale" content="${isEn ? 'en_US' : 'ar_SY'}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:image" content="${escape(socialImg)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(socialImg)}">
${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>' : ''}
<script src="/assets/site-prefs.js" defer></script></head><body>${getHeader(lang)}<main${wide ? ' class="wide"' : ''}>${wide ? body : `<h1>${escape(title)}</h1>${body}`}</main>${getFooter(lang)}</body></html>`;
};

const card = item => `<article><div><span class="badge">${escape(typeLabels[item.type] || 'محتوى')}</span><h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3><p>${escape(item.description)}</p></div>${item.date ? `<small style="color:var(--faint);">${escape(item.date)}</small>` : ''}</article>`;

const featured = [
  { type: 'article', title: 'كيف تحوّل المنشور إلى فرصة تواصل؟', path: '/campaign/article.html', description: 'من المنشور إلى التسجيل وقياس الاهتمام.', date: '2026-11-28', body: '' },
  { type: 'guide', title: 'دليل تخطيط أول حملة', path: '/campaign/', description: 'ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.', date: '2026-11-28', body: '' },
  { type: 'course', title: 'الذكاء الاصطناعي للمعلمين', path: '/courses/ai-for-teachers', description: 'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم — ابدأ الكورس الآن.', date: '2026-11-25', body: '', price: '22',
    course_data: { compare_price: '39', audience: 'المعلمون والمعلمات من جميع التخصصات والمراحل', level: 'مبتدئ — لا يشترط خبرة تقنية', method: 'مسجّل (20 محاضرة) + 4 جلسات مباشرة', duration: '5.5 ساعات عملية', status: 'التسجيل مفتوح', cover: '/assets/digital-teacher-01.webp' },
    en_card: { title: 'AI for Teachers', description: 'A recorded course on applying AI to lesson prep, explanation, and assessment — start now.', audience: 'Teachers of all subjects and stages', level: 'Beginner — no technical background needed', method: 'Recorded (20 lectures) + 4 live sessions', duration: '5.5 practical hours', status: 'Registration open' } }
];

const localizeItem = (item, lang = 'ar') => {
  if (lang !== 'en' || !item.en_data || typeof item.en_data !== 'object') return item;
  const en = item.en_data;
  return {
    ...item,
    title: en.title || item.title,
    description: en.description || item.description,
    meta_title: en.meta_title || item.meta_title,
    meta_description: en.meta_description || item.meta_description,
    tldr: en.tldr || item.tldr,
    body: en.body || item.body,
    cover_alt: en.cover_alt || item.cover_alt,
    faqs: Array.isArray(en.faqs) && en.faqs.length ? en.faqs : item.faqs,
    course_data: en.course_data && Object.keys(en.course_data).length ? en.course_data : item.course_data
  };
};

const hasTranslation = item => Boolean(item.en_data?.title && item.en_data?.description && item.en_data?.body);
const withPaths = (entries, lang = 'ar') => (lang === 'en' ? entries.filter(hasTranslation) : entries).map(raw => {
  const item = localizeItem(raw, lang);
  const prefix = lang === 'en' ? '/en' : '';
  return {
    ...item,
    path: item.type === 'article' ? `${prefix}/blog/${item.slug}` : item.type === 'course' ? `${prefix}/courses/${item.slug}` : `${prefix}/learn/${item.slug}/`
  };
});

const thumbOf = item => {
  if (item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image)) return item.cover_image;
  return item.type === 'guide' ? '/assets/nawaf-portrait.webp' : '/assets/nawaf-hero.webp';
};

function renderArticleBody(rawBody) {
  const lines = String(rawBody || '').split(/\r?\n/);
  const toc = [];
  const blocks = [];
  let para = [];

  const flushPara = () => {
    if (!para.length) return;
    blocks.push(`<p>${escape(para.join('\n')).replace(/\n/g, '<br>')}</p>`);
    para = [];
  };

  lines.forEach(line => {
    const m = line.match(/^##\s+(.+)$/);
    if (m) {
      flushPara();
      const id = `sec-${toc.length + 1}`;
      const heading = m[1].trim();
      toc.push({ id, heading });
      blocks.push(`<h2 id="${id}">${escape(heading)}</h2>`);
    } else if (!line.trim()) {
      flushPara();
    } else {
      para.push(line);
    }
  });
  flushPara();

  return { html: blocks.join('\n'), toc };
}

function renderFaqSection(faqs) {
  if (!Array.isArray(faqs) || !faqs.length) return '';
  const valid = faqs.filter(f => f && f.q && f.a);
  if (!valid.length) return '';
  return `<section class="faq-box" aria-label="الأسئلة الشائعة"><h2>الأسئلة الشائعة</h2>${valid.map(f => `<details><summary>${escape(f.q)}</summary><p>${escape(f.a)}</p></details>`).join('')}</section>`;
}

function buildFaqSchema(faqs) {
  if (!Array.isArray(faqs) || !faqs.length) return null;
  const valid = faqs.filter(f => f && f.q && f.a);
  if (!valid.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: valid.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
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
  const ogImg = item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg;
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
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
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
  const ogImg = item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg;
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
    <li><a href="/learn/">المحتوى والمنتجات</a></li><li>/</li>
    <li><a href="${isGuide ? '/learn/' : '/courses/'}">${isGuide ? 'الأدلة المجانية' : 'الكورسات'}</a></li><li>/</li>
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
    ? { '@type': 'CreativeWork', name: item.title, description: seoDesc, image: ogImg, author: { '@type': 'Person', name: authorOf(lang), url: origin }, url: fullUrl }
    : {
        '@type': 'Course',
        name: item.title,
        description: seoDesc,
        image: ogImg,
        provider: { '@type': 'Person', name: authorOf(lang), url: origin },
        offers: item.price ? { '@type': 'Offer', price: String(item.price), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: fullUrl } : undefined,
        url: fullUrl
      };

  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema
    ? { '@context': 'https://schema.org', '@graph': [mainEntity, faqSchema] }
    : { '@context': 'https://schema.org', ...mainEntity };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, '', hasTranslation(item));
}

function detail(item, lang = 'ar') {
  if (item.type === 'guide' || item.type === 'course') {
    return renderProductDetail(item, lang);
  }
  const fullUrl = origin + item.path;
  const thumb = thumbOf(item);
  const absImg = thumb.startsWith('http') ? thumb : origin + thumb;
  const ogImg = item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg;
  const shareText = encodeURIComponent(`${item.title} — ${authorOf(lang)}`);
  const shareUrl = encodeURIComponent(fullUrl);
  const { html: bodyHtml, toc } = renderArticleBody(item.body);
  const seoTitle = item.meta_title || item.title;
  const seoDesc = item.meta_description || item.description;

  const tldrHtml = item.tldr
    ? `<div class="tldr-box"><b>الإجابة المباشرة / الخلاصة</b><p>${escape(item.tldr)}</p></div>`
    : '';

  const tocCard = toc.length
    ? `<div class="side-card"><h3>محتويات المقال</h3><ul class="toc-list">${toc.map(t => `<li><a href="#${t.id}">${escape(t.heading)}</a></li>`).join('')}</ul></div>`
    : '';

  const body = `
  <div class="article-layout">
    <div>
      <header class="article-header">
        <h1>${escape(item.title)}</h1>
        <p class="article-lead">${escape(item.description)}</p>
        <div class="article-meta">
          <span>نُشر في <time datetime="${escape(item.date)}">${escape(item.date)}</time></span>
          <span>·</span>
          <span>${readingTime(item.body)} قراءة</span>
          <span>·</span>
          <span class="badge">#${escape(typeLabels[item.type] || 'محتوى')}</span>
        </div>
      </header>
      <article>
        <img class="hub-thumb" style="border-radius:14px;margin-bottom:20px;border:1px solid var(--line);" src="${escape(thumb)}" alt="${escape(item.cover_alt || item.title)}" loading="eager">
        ${tldrHtml}
        <div class="article-text">${bodyHtml}</div>
        ${renderFaqSection(item.faqs)}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px;padding-top:16px;border-top:1px solid var(--line);">
          ${item.slug === 'ai-lesson-plan' ? '<a class="button" href="/#guide">حمّل دليل البرومبتات المجاني</a>' : ''}
          ${item.link && /^https:\/\//.test(item.link) ? `<a class="button" href="${escape(item.link)}" target="_blank" rel="noopener">التفاصيل والتسجيل</a>` : ''}
          <a class="button secondary" href="/learn/">كل المقالات والأدلة</a>
        </div>
      </article>
    </div>

    <aside class="article-sidebar" aria-label="أدوات المقال">
      <div class="side-card">
        <h3>شارك المقال</h3>
        <div class="share-row">
          <a class="share-btn" href="https://wa.me/?text=${shareText}%20${shareUrl}" target="_blank" rel="noopener">واتساب</a>
          <a class="share-btn" href="https://t.me/share/url?url=${shareUrl}&text=${shareText}" target="_blank" rel="noopener">تيليغرام</a>
          <a class="share-btn" href="https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}" target="_blank" rel="noopener">X</a>
          <a class="share-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noopener">LinkedIn</a>
          <a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener">Facebook</a>
          <button type="button" class="share-btn" onclick="navigator.clipboard&&navigator.clipboard.writeText('${escape(fullUrl)}').then(()=>{this.textContent='تم النسخ ✓'})">نسخ الرابط</button>
        </div>
      </div>

      ${tocCard}

      <div class="side-card">
        <h3>الكاتب</h3>
        <div class="author-mini">
          <img src="/assets/nawaf-portrait.jpg" alt="${authorOf(lang)}" width="52" height="52">
          <div>
            <b>${authorOf(lang)}</b>
            <p>مدرّب ذكاء اصطناعي — أدوات عملية في الشغل اليومي، بالعربية.</p>
            <a href="/about" style="font-size:13.5px;font-weight:800;">عني ←</a>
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
    author: { '@type': 'Person', name: authorOf(lang), url: origin },
    mainEntityOfPage: fullUrl
  };
  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema
    ? { '@context': 'https://schema.org', '@graph': [articleSchema, faqSchema] }
    : { '@context': 'https://schema.org', ...articleSchema };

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
  return `<article>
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
  return `${intro}<div class="cards-grid">${items.map(item => courseCard(item, lang)).join('')}</div>${empty}`;
};

function listing(entries, lang = 'ar') {
  const isEn = lang === 'en';
  // EN list shows only translated entries — never Arabic-only hardcoded cards as if translated.
  const allItems = isEn ? [...entries] : [...entries, ...featured.filter(f => f.type !== 'course')];
  const L = isEn ? {
    kicker: 'Content Hub',
    h1: 'Articles & Guides',
    desc: 'Practical articles and guides on using AI in daily work — for teachers, marketers, and content creators.',
    guideBtn: 'Download the Free 5-Prompt Guide',
    filterLabel: 'Filter by topic',
    all: 'All topics',
    articles: '#Articles',
    guides: '#Guides & Templates',
    searchPh: 'Search articles & guides…',
    empty: 'No results match your search.',
    worksheet: 'Worksheet',
    readMore: 'Read more →'
  } : {
    kicker: 'مركز المحتوى والمقالات',
    h1: 'المقالات والأدلة',
    desc: 'مقالات وأدلة عملية عن توظيف الذكاء الاصطناعي في الشغل اليومي للمعلمين، المسوّقين، وصنّاع المحتوى.',
    guideBtn: 'حمّل دليل ٥ برومبتات مجاني',
    filterLabel: 'تصفية المواضيع',
    all: 'كل المواضيع',
    articles: '#المقالات',
    guides: '#الأدلة والقوالب',
    searchPh: 'ابحث في المقالات والأدلة…',
    empty: 'لا توجد نتائج مطابقة لبحثك.',
    worksheet: 'ورقة عمل',
    readMore: 'اقرأ المزيد ←'
  };
  const counts = {
    all: allItems.length,
    article: allItems.filter(i => i.type === 'article').length,
    guide: allItems.filter(i => i.type === 'guide').length
  };

  const hubCards = allItems.map(item => `
    <article class="hub-card" data-type="${escape(item.type)}" data-search="${escape((item.title + ' ' + item.description).toLowerCase())}">
      <a href="${escape(item.path)}" tabindex="-1" aria-hidden="true"><img class="hub-thumb" src="${escape(thumbOf(item))}" alt="${escape(item.cover_alt || item.title)}" loading="lazy"></a>
      <div class="hub-card-body">
        <div>
          <div class="hub-card-top">
            <span class="badge" style="margin:0;">#${escape(isEn ? (typeLabelsEn[item.type] || 'Content') : (typeLabels[item.type] || 'محتوى'))}</span>
            <small style="color:var(--faint);">${item.body ? (isEn ? readingTimeEn(item.body) : readingTime(item.body) + ' قراءة') : L.worksheet}</small>
          </div>
          <h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3>
          <p>${escape(item.description)}</p>
        </div>
        <div class="hub-card-foot">
          <span>${escape(item.date || '')}</span>
          <a href="${escape(item.path)}">${escape(L.readMore)}</a>
        </div>
      </div>
    </article>
  `).join('');

  const body = `
  <div class="articles-hero">
    <span class="kicker">${escape(L.kicker)}</span>
    <h1>${escape(L.h1)}</h1>
    <p>${escape(L.desc)}</p>
    <a class="button" href="/#guide">${escape(L.guideBtn)}</a>
  </div>

  <div class="filter-bar">
    <ul class="tag-pills" role="tablist" aria-label="${escape(L.filterLabel)}">
      <li><button type="button" class="tag-pill active" data-filter="all">${escape(L.all)} (${counts.all})</button></li>
      <li><button type="button" class="tag-pill" data-filter="article">${escape(L.articles)} (${counts.article})</button></li>
      <li><button type="button" class="tag-pill" data-filter="guide">${escape(L.guides)} (${counts.guide})</button></li>
    </ul>
    <input type="search" id="hubSearch" class="search-input" placeholder="${escape(L.searchPh)}" aria-label="${escape(L.searchPh)}">
  </div>

  <div class="hub-grid" id="hubGrid">${hubCards}</div>
  <p id="hubEmpty" hidden style="text-align:center;margin-top:28px;">${escape(L.empty)}</p>

  <script>
  (function(){
    var pills = document.querySelectorAll('.tag-pill');
    var search = document.getElementById('hubSearch');
    var cards = document.querySelectorAll('.hub-card');
    var empty = document.getElementById('hubEmpty');
    var activeType = 'all';

    function applyFilter(){
      var q = (search.value || '').trim().toLowerCase();
      var visible = 0;
      cards.forEach(function(c){
        var matchType = activeType === 'all' || c.getAttribute('data-type') === activeType;
        var matchText = !q || c.getAttribute('data-search').indexOf(q) !== -1;
        var show = matchType && matchText;
        c.hidden = !show;
        if (show) visible++;
      });
      empty.hidden = visible > 0;
    }

    pills.forEach(function(p){
      p.addEventListener('click', function(){
        activeType = p.getAttribute('data-filter');
        pills.forEach(function(x){ x.classList.toggle('active', x === p); });
        applyFilter();
      });
    });
    search.addEventListener('input', applyFilter);
  })();
  </script>`;

  return page(lang === 'en' ? 'Articles & Guides' : 'المقالات والأدلة', lang === 'en' ? 'Practical AI articles and guides for daily work.' : 'مقالات وأدلة عملية عن الذكاء الاصطناعي في الشغل اليومي.', lang === 'en' ? '/en/blog' : '/learn/', body, null, true, '', lang);
}

function renderLlmsTxt(entries) {
  const articles = entries.filter(e => e.type === 'article');
  const guides = entries.filter(e => e.type === 'guide');
  const courses = entries.filter(e => e.type === 'course');

  return [
    '# نواف البوسطة — الذكاء الاصطناعي في الشغل اليومي',
    '',
    '> موقع نواف أحمد الإبراهيم البوسطة، مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا — متخصص في الذكاء الاصطناعي منذ 2023، و+800 متدرب ومتدربة، و90 دورة و130 ورشة تقريباً. يقدم محتوى عملياً بالعربية، وأدلة برومبتات مجانية، وكورسات للمعلمين، وبرامج شراكة تدريبية للمعاهد، وأتمتة للشركات.',
    '',
    '## الصفحات الأساسية',
    `- [الرئيسية](${origin}/): تدريب فرق المعاهد والشركات على الذكاء الاصطناعي وأتمتة العمل.`,
    `- [للمعاهد والمدارس](${origin}/institutes): شراكة تدريبية للمعاهد — برنامج الذكاء الاصطناعي للمعلمين، مع دليل PDF.`,
    `- [للشركات والأتمتة](${origin}/companies): تدريب فرق العمل وأتمتة المهام المتكررة.`,
    `- [من أنا](${origin}/about): قصة نواف البوسطة ورسالته في التدريب العملي.`,
    `- [المقالات والأدلة](${origin}/learn/): مركز المحتوى والمقالات.`,
    `- [الكورسات](${origin}/courses): الكورسات التدريبية المسجلة.`,
    `- [التواصل والحجز](${origin}/contact): حجز الاستشارات والتدريب.`,
    '',
    '## الكورسات والبرامج',
    `- [كورس الذكاء الاصطناعي للمعلمين](${origin}/courses/ai-for-teachers): تدريب تطبيقي لتحضير الدروس والشرح والتقييم (22$).`,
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
    `- [AI for Teachers Course ($22)](${origin}/en/courses/ai-for-teachers)`,
    ...withPaths(entries, 'en').map(item => `- [${item.title}](${origin}${item.path}): ${item.description}`)
  ].join('\n');
}

const INSTITUTE_PROGRAM = 'الذكاء الاصطناعي للمعلمين';
const INSTITUTE_BATCHES = ['دفعة داخلية', 'دفعة خارجية', 'دفعة مختلطة'];
const COMPANY_SERVICES = ['تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة'];

// Mapping (documented): the institutes form has ONE select — batch_type (the
// 3 batch options for the SAME program: internal / external / mixed) — plus a
// hidden service_type fixed to the teachers program. Batch-card buttons set
// the batch via window.setB2BBatch. The companies form passes no
// `extra.batch`, so it keeps its single service select and its 4 services
// untouched. (The old cooperation_type + 6-program selects were removed in
// the 2026-12-09 playbook rework; api/workshop-request.js still accepts a
// legacy cooperation_type, but the live form no longer sends one.)

function renderB2BForm(defaultService = 'تدريب معلمين', heading = 'اطلب عرض سعر أو ورشة', sub = 'عبّئ بيانات جهتك لنرسل لك العرض المناسب ونجهّز رسالة واتساب منسقة فوراً.', btnText = 'إرسال الطلب', lang = 'ar', services = null, extra = {}) {
  const isEn = lang === 'en';
  const servicesList = Array.isArray(services) && services.length ? services : COMPANY_SERVICES;
  const serviceLabels = { 'تدريب معلمين': 'Teacher Training', 'تدريب شركة': 'Company Team Training', 'أتمتة': 'Workflow Automation', 'استشارة': 'Consultation', 'الذكاء الاصطناعي للمعلمين': 'AI for Teachers' };
  const batchLabels = { 'دفعة داخلية': 'Internal cohort', 'دفعة خارجية': 'External cohort', 'دفعة مختلطة': 'Mixed cohort' };
  const batchList = Array.isArray(extra.batch) && extra.batch.length ? extra.batch : null;
  const defaultBatch = batchList ? (extra.defaultBatch || batchList[0]) : '';
  const L = isEn ? {
    nameRole: 'Name & Role', namePh: 'e.g. Ahmad — Institute Director',
    org: 'Organization Name (Institute / Company)', orgPh: 'e.g. Al-Noor Institute / Horizon Co.',
    service: 'Service Type', team: 'Team Size', teamPh: 'e.g. 15 teachers / 20 employees',
    phone: 'WhatsApp or Business Number', sending: 'Submitting your request…',
    done: 'Request received! You can also send the details directly on WhatsApp:',
    waBtn: 'Send Details Directly on WhatsApp →',
    fail: 'Could not save your request right now. Please try again or contact us on WhatsApp.',
    invalid: 'Please correct the highlighted fields.',
    batch: 'Batch Type',
    country: 'Country', countryPh: 'e.g. Saudi Arabia',
    city: 'City', cityPh: 'e.g. Riyadh',
    email: 'Email (if available)', emailPh: 'e.g. info@institute.com',
    count: 'Expected Number of Trainees (optional)', countPh: 'e.g. 10',
    notes: 'Extra Details: your need and preferred start date (optional)', notesPh: 'Anything that helps us prepare the right offer for your institute…',
    consent: 'I agree to my contact details being used only to reply to this cooperation request.',
    waDirect: 'Or message us directly on WhatsApp'
  } : {
    nameRole: 'الاسم والصفة', namePh: 'مثال: أحمد — مدير المعهد',
    org: 'اسم الجهة (المعهد / الشركة)', orgPh: 'مثال: معهد النور / شركة الأفق',
    service: 'نوع الخدمة', team: 'حجم الفريق', teamPh: 'مثال: 15 معلماً / 20 موظفاً',
    phone: 'رقم الواتساب أو الرقم التجاري', sending: 'جاري تسجيل الطلب…',
    done: 'تم استلام طلبك بنجاح! يمكنك أيضاً إرسال التفاصيل مباشرة إلى واتساب:',
    waBtn: 'إرسال التفاصيل مباشرة إلى واتساب ←',
    fail: 'تعذّر حفظ الطلب حالياً. حاول مرة أخرى أو تواصل عبر واتساب.',
    invalid: 'يرجى تصحيح الحقول المطلوبة.',
    batch: 'نوع الدفعة',
    country: 'الدولة', countryPh: 'مثال: السعودية',
    city: 'المدينة', cityPh: 'مثال: الرياض',
    email: 'البريد الإلكتروني (إن توفر)', emailPh: 'مثال: info@institute.com',
    count: 'العدد المتوقع للمتدربين (اختياري)', countPh: 'مثال: 10',
    notes: 'تفاصيل إضافية: الاحتياج والموعد المفضل (اختياري)', notesPh: 'أي تفاصيل تساعدنا على تجهيز العرض المناسب لمعهدك…',
    consent: 'أوافق على استخدام بيانات التواصل هذه للرد على طلب التعاون فقط.',
    waDirect: 'أو راسلنا واتساب مباشرة'
  };
  return `<form id="b2b-form" style="margin-top:24px;">
    <div hidden><label>الموقع الإلكتروني <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <h2 style="margin-top:0;">${escape(heading)}</h2>
    <p>${escape(sub)}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="b2bContact">${escape(L.nameRole)}</label><input id="b2bContact" name="contact_name" required maxlength="120" placeholder="${escape(L.namePh)}"></div>
      <div><label for="b2bOrg">${escape(L.org)}</label><input id="b2bOrg" name="organization_name" required minlength="2" maxlength="150" placeholder="${escape(L.orgPh)}"></div>
    </div>
    ${batchList ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="b2bBatch">${escape(L.batch)}</label><select id="b2bBatch" name="batch_type" required>${batchList.map(s => `<option value="${escape(s)}"${s === defaultBatch ? ' selected' : ''}>${escape(isEn ? (batchLabels[s] || s) : s)}</option>`).join('')}</select></div>
      <div><label>${escape(isEn ? 'Program' : 'البرنامج')}</label><input value="${escape(isEn ? 'AI for Teachers: From Preparation to Assessment' : INSTITUTE_PROGRAM)}" disabled style="background:transparent;border:1px solid var(--line);color:var(--muted);"></div>
    </div>
    <input type="hidden" name="service_type" value="${escape(INSTITUTE_PROGRAM)}">` : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
      <div><label for="b2bService">${escape(L.service)}</label><select id="b2bService" name="service_type" required>${servicesList.map(s => `<option value="${escape(s)}"${s === defaultService ? ' selected' : ''}>${escape(isEn ? (serviceLabels[s] || s) : s)}</option>`).join('')}</select></div>
      <div><label for="b2bTeam">${escape(L.team)}</label><input id="b2bTeam" name="team_size" required maxlength="60" placeholder="${escape(L.teamPh)}"></div>
      <div><label for="b2bPhone">${escape(L.phone)}</label><input id="b2bPhone" name="phone" type="tel" dir="ltr" required maxlength="40" placeholder="+963..."></div>
    </div>`}
    ${batchList ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
      <div><label for="b2bCountry">${escape(L.country)}</label><input id="b2bCountry" name="country" required maxlength="80" placeholder="${escape(L.countryPh)}"></div>
      <div><label for="b2bCity">${escape(L.city)}</label><input id="b2bCity" name="city" required maxlength="80" placeholder="${escape(L.cityPh)}"></div>
      <div><label for="b2bPhone">${escape(L.phone)}</label><input id="b2bPhone" name="phone" type="tel" dir="ltr" required maxlength="40" placeholder="+963..."></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="b2bEmail">${escape(L.email)}</label><input id="b2bEmail" name="email" type="email" dir="ltr" maxlength="150" placeholder="${escape(L.emailPh)}"></div>
      <div><label for="b2bCount">${escape(L.count)}</label><input id="b2bCount" name="teachers_count" type="number" min="1" max="10000" placeholder="${escape(L.countPh)}"></div>
    </div>
    <div><label for="b2bNotes">${escape(L.notes)}</label><textarea id="b2bNotes" name="notes" rows="3" maxlength="1000" placeholder="${escape(L.notesPh)}"></textarea></div>
    <div style="margin-top:14px;"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;"><input type="checkbox" name="consent" required style="margin-top:6px;"> <span>${escape(L.consent)}</span></label></div>` : ''}
    <button type="submit" id="b2bBtn">${escape(btnText)}</button>
    <p id="b2bStatus" role="status" style="margin-top:12px;font-weight:700;"></p>
    <div id="b2bWaBox" hidden style="margin-top:12px;">
      <a id="b2bWaLink" class="button" href="#" target="_blank" rel="noopener">${escape(L.waBtn)}</a>
    </div>
    ${batchList ? `<p style="margin-top:14px;">${escape(L.waDirect)}: <a href="https://wa.me/963985323170?text=${encodeURIComponent(isEn ? 'Hi Nawaf, I would like to discuss a training partnership for our institute.' : 'مرحباً نواف، أريد مناقشة شراكة تدريبية لمعهدنا.')}" target="_blank" rel="noopener" dir="ltr">00963 985 323 170</a> · <a href="mailto:info@manasadigital.com" dir="ltr">info@manasadigital.com</a></p>` : ''}
  </form>
  <script>
  (function(){
    var f=document.getElementById('b2b-form'),b=document.getElementById('b2bBtn'),s=document.getElementById('b2bStatus'),wb=document.getElementById('b2bWaBox'),wl=document.getElementById('b2bWaLink');
    if(!f)return;
    // Native validation blocks the submit event; without this the previous
    // success message would stay on screen after a rejected attempt.
    f.addEventListener('invalid',function(){s.textContent=${JSON.stringify(L.invalid)};},{capture:true});
    // Used by the batch-option cards on the institutes page: sets the
    // batch_type select. Tolerates the companies form (no batch select).
    window.setB2BBatch=function(batch){
      var b=document.getElementById('b2bBatch');
      if(b&&batch&&Array.prototype.some.call(b.options,function(o){return o.value===batch;}))b.value=batch;
    };
    f.addEventListener('submit',async function(e){
      e.preventDefault();b.disabled=true;s.textContent=${JSON.stringify(L.sending)};wb.hidden=true;
      var payload={
        contact_name:f.contact_name.value.trim(),
        organization_name:f.organization_name.value.trim(),
        service_type:f.service_type.value,
        team_size:f.team_size?f.team_size.value.trim():'',
        phone:f.phone.value.trim(),
        website:f.elements.website.value,
        channel:'web'
      };
      if(f.batch_type)payload.batch_type=f.batch_type.value;
      if(f.country)payload.country=f.country.value.trim();
      if(f.city)payload.city=f.city.value.trim();
      if(f.email)payload.email=f.email.value.trim();
      if(f.teachers_count)payload.teachers_count=f.teachers_count.value.trim();
      if(f.notes)payload.notes=f.notes.value.trim();
      if(f.elements.consent)payload.consent=f.elements.consent.checked;
      try{
        var r=await fetch('/api/workshop-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok)throw Error();
        var lines=['مرحباً نواف، أرسلنا طلب خدمة عبر الموقع:', '• الاسم والصفة: '+payload.contact_name, '• الجهة: '+payload.organization_name];
        if(payload.batch_type)lines.push('• نوع الدفعة: '+payload.batch_type);
        lines.push('• البرنامج المطلوب: '+payload.service_type);
        if(payload.country)lines.push('• الدولة: '+payload.country);
        if(payload.city)lines.push('• المدينة: '+payload.city);
        if(payload.team_size)lines.push('• حجم الفريق: '+payload.team_size);
        if(payload.teachers_count)lines.push('• العدد المتوقع للمتدربين: '+payload.teachers_count);
        if(payload.email)lines.push('• البريد: '+payload.email);
        lines.push('• واتساب التواصل: '+payload.phone);
        if(payload.notes)lines.push('• تفاصيل إضافية: '+payload.notes);
        wl.href='https://wa.me/963985323170?text='+encodeURIComponent(lines.join('\\n'));
        s.textContent=${JSON.stringify(L.done)};
        wb.hidden=false;
        window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'workshop_request',service:payload.service_type});
        f.reset();
      }catch{s.textContent=${JSON.stringify(L.fail)};}
      finally{b.disabled=false;}
    });
  })();
  </script>`;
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
    h1: 'Deliver the AI for Teachers Program Through Your Institute',
    intro: 'A practical training partnership to build your institute teachers’ skills and attract teachers from outside it — in a live Arabic program that helps them prepare a teaching portfolio from their own subjects.',
    heroFacts: '12 live hours · 6 sessions × 2 hours · 3 cohort options · Applied teaching portfolio · Two months of follow-up',
    cta: 'Discuss a Training Partnership',
    pdf: 'Download the Partnership Guide',
    whyH: 'What does the institute gain?',
    whyLead: 'Teachers spend hours every week preparing lessons, writing exams, and building slides by hand, while some use AI randomly and get shallow results that don’t fit the curriculum — the partnership addresses that with one practical program.',
    whyNote: 'No revenue guarantee: the outcome depends on the institute’s outreach and enrolment.',
    modelsH: 'Three partnership options',
    modelsSub: 'One program, three ways to form the cohort — choose what fits your institute. Group size, fees, and schedule are fixed by agreement. Details are fixed in the agreement.',
    m1H: 'Internal cohort — your institute’s teachers',
    m1P: 'Your institute nominates its teachers, and pays for their seats or the teacher pays, as agreed.',
    m1Btn: 'Discuss this option',
    m2H: 'External cohort — teachers from outside',
    m2P: 'Your institute recruits teachers from outside it, and handles registration and collection.',
    m2Btn: 'Discuss this option',
    m3H: 'Mixed cohort',
    m3P: 'Your institute brings its own teachers together with external teachers in the same group.',
    m3Btn: 'Discuss this option',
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
    bio: 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer from Syria, working in AI since 2023, and a computer engineering student at the National Private University (fourth year, in progress). He has trained 800+ trainees across about 90 courses and 130 workshops: at Hama and Homs Universities with the National Union of Syrian Students, the ICT Incubator in Homs, Sawaed Center, the First Opportunity Project in Latakia, Khibra Training Company, and Syrian government teams. He launched the course “AI for Teachers” (about 5.5 hours, about 12 units, with live follow-up sessions). Practical training in Arabic, live and online — some tasks need a computer.',
    bioLink: 'Read his full story',
    photo1Cap: 'Digital Teacher workshop — hands-on training for teachers on AI applications in education.',
    photo2Cap: 'Agricultural task-automation workshop — ICT Incubator, Homs, 6 July 2025.',
    hamaItem: 'Hama University workshop — 29 November 2026: “How to Study with AI” for university students (40–50 students) — direct hands-on application of studying with AI.',
    howH: 'Steps to start cooperating',
    howNote: 'Suggested steps to start cooperating — not a final contractual commitment. Details are fixed in writing in the agreement before marketing begins.',
    formH: 'Request a Training Partnership Offer',
    formSub: 'Enter your institute’s details and, once the request is saved, you will see a button to send them directly on WhatsApp.',
    formBtn: 'Send the Cooperation Request',
    galleryH: 'Original teaching samples',
    galleryIntro: 'Samples from the AI for Teachers program in Syria — showing how a school subject becomes a practical teaching experience.',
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
    sciForumP: 'Team member of the “Pulse Ring — Smart Rescue Ring” project (الخاتم الذكي للإنقاذ — Pulse Ring), with a certificate of appreciation for the participation, issued by the University Agency for Graduate Studies and Scientific Research. Team members: Malak Allah Ali Alsadi, Nawaf Ahmed Albostaa, and Mazen Esam Abd Albr. A group innovation project that uses AI and wearables to monitor vital signs, alert to health risks, and support emergency response. Presented as an innovation participation; the presentation makes no claim of proven medical effectiveness.',
    sciForumCap: 'Scientific Forum 2026 board: the project name — “Pulse Ring — Smart Rescue Ring” (الخاتم الذكي للإنقاذ) — and the three team members.',
    sciPulseCap: 'Display board of the “Pulse Ring — Smart Rescue Ring” project (الخاتم الذكي للإنقاذ) at the Scientific Forum 2026 (documentary photo of the display; the board text was prepared by the team and is not adopted as fact on this site).',
    sciRobotH: 'Rehabilitation Robotics and Motion Analysis Workshop — 14 June 2026',
    sciRobotP: 'Attendance certificate for the workshop “Rehabilitation Robotics and Motion Analysis: AI-Driven Approaches for Health & Pilgrimage Assistance” — King Salman Center for Disability Research, part of the professional-development program accompanying the AI Hackathon for Persons with Disabilities.',
    dlH: 'Profile files',
    dlCv: 'Download CV (PDF)',
    dlPortfolio: 'Download Portfolio (PDF)',
    dlGuide: 'Download Partnership Guide (PDF)',
    dlNote: 'Partnership Guide v3 — the current version.',
    faqH: 'Frequently Asked Questions',
    waLabel: 'Chat on WhatsApp',
    waText: 'How can I help?'
  } : {
    kicker: 'شراكة تدريبية للمعاهد · B2B',
    h1: 'قدّم برنامج الذكاء الاصطناعي للمعلمين عبر معهدك',
    intro: 'شراكة تدريبية تطبيقية لتطوير مهارات معلمي معهدك واستقطاب معلمين من خارجه، ضمن برنامج عربي مباشر يساعدهم على إعداد حقيبة تعليمية من موادهم الدراسية.',
    heroFacts: '12 ساعة مباشرة · 6 جلسات × ساعتين · 3 خيارات للدفعة · حقيبة تعليمية تطبيقية · متابعة شهرين',
    cta: 'ناقش شراكة تدريبية',
    pdf: 'تحميل دليل الشراكة',
    whyH: 'ماذا يستفيد المعهد؟',
    whyLead: 'يقضي المعلمون ساعات أسبوعياً في تحضير الدروس وكتابة الاختبارات وإعداد العروض يدوياً، بينما يستخدم بعضهم الذكاء الاصطناعي بشكل عشوائي يعطي نتائج سطحية لا تناسب المنهج — والشراكة تعالج ذلك ببرنامج عملي واحد.',
    whyNote: 'لا ضمان إيراد: النتيجة تعتمد على استقطاب المعهد والتسجيل.',
    modelsH: 'خيارات الشراكة الثلاثة',
    modelsSub: 'برنامج واحد، وثلاثة خيارات لتشكيل الدفعة — اختر ما يناسب معهدك. حجم المجموعة والرسوم والجدول تُحدَّد بالاتفاق. وتُحدَّد التفاصيل في الاتفاق.',
    m1H: 'دفعة داخلية — معلمو المعهد',
    m1P: 'يرشّح المعهد معلميه، ويدفع عن مقاعدهم أو يدفع المعلم وفق الاتفاق.',
    m1Btn: 'ناقش هذا الخيار',
    m2H: 'دفعة خارجية — معلمون من خارج المعهد',
    m2P: 'يستقطب المعهد معلمين من خارجه، ويتولى التسجيل والتحصيل.',
    m2Btn: 'ناقش هذا الخيار',
    m3H: 'دفعة مختلطة',
    m3P: 'يجمع المعهد معلميه ومعلمين خارجيين في المجموعة نفسها.',
    m3Btn: 'ناقش هذا الخيار',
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
    bio: 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا، متخصص في الذكاء الاصطناعي منذ 2023، وطالب هندسة معلوماتية — الجامعة الوطنية الخاصة، السنة الرابعة (قيد الدراسة). درّب +800 متدرب ومتدربة في 90 دورة و130 ورشة تقريباً: في جامعتي حماة وحمص بالتعاون مع الاتحاد الوطني لطلبة سوريا، وفي حاضنة تقانة المعلومات والاتصالات في حمص، ومركز سواعد، ومشروع فرصة الأولى في اللاذقية، وشركة خبرة للتدريب، وكوادر حكومية سورية. أطلق كورس «الذكاء الاصطناعي للمعلمين» (نحو 5.5 ساعات ونحو 12 وحدة، مع جلسات مباشرة للمتابعة والتطبيق). تدريب عملي بالعربية، مباشر وعن بُعد — بعض المهام تحتاج حاسوباً.',
    bioLink: 'اقرأ قصته كاملة',
    photo1Cap: 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.',
    photo2Cap: 'ورشة أتمتة المهام الزراعية — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.',
    hamaItem: 'ورشة جامعة حماة — 29 تشرين الثاني 2026: ورشة «كيف تدرس بالذكاء الاصطناعي» لطلاب جامعيين (40–50 طالباً) — تطبيق عملي مباشر على الدراسة بالذكاء الاصطناعي.',
    howH: 'خطوات بدء التعاون',
    howNote: 'خطوات مقترحة لبدء التعاون، وليست التزاماً تعاقدياً — تُثبَّت التفاصيل كتابياً في الاتفاق قبل بدء التسويق.',
    formH: 'اطلب عرض شراكة تدريبية',
    formSub: 'أدخل بيانات جهتك، وبعد حفظ الطلب سيظهر لك زر إرسال التفاصيل مباشرة إلى واتساب.',
    formBtn: 'إرسال طلب التعاون',
    galleryH: 'نماذج تعليمية أصلية',
    galleryIntro: 'نماذج من برنامج الذكاء الاصطناعي للمعلمين في سوريا — توضح كيف تتحول المادة الدراسية إلى تجربة تعليمية تطبيقية.',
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
    dlGuide: 'تحميل دليل الشراكة (PDF)',
    dlNote: 'دليل الشراكة v3 — النسخة الحالية المعتمدة.',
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
    { q: 'What does a teacher produce in the program?', a: 'A teaching portfolio for one lesson: a lesson plan, a presentation, a visual explanation, an activity, and an exam or worksheet — with correction, resubmission, and two months of follow-up.' },
    { q: 'Is the program accredited?', a: 'No Saudi or Gulf accreditation is claimed for the trainer or the program without proof; requirements are checked with the institute before contracting.' },
    { q: 'Is there a free introductory workshop?', a: 'A free 60-minute introductory workshop on one practical topic is possible; its details are set by agreement — request an introductory meeting to discuss it.' },
    { q: 'What does an institute need to start?', a: 'A free diagnostic meeting to learn the institute’s needs, audience, and timetables, then choosing the batch type and a preferred start date. Details are fixed in a written agreement before marketing begins.' }
  ] : [
    { q: 'كم مدة البرنامج وكيف تُنظَّم الجلسات؟', a: '12 ساعة مباشرة: 6 جلسات × ساعتين، عن بُعد بالعربية (ساعة شرح وساعة تطبيق ومراجعة في كل جلسة). تُثبَّت المدة والجدول النهائي في الاتفاق.' },
    { q: 'هل يحتاج المعلمون خبرة تقنية أو حاسوباً؟', a: 'لا يشترط خبرة تقنية سابقة؛ كثير من المهام يمكن تنفيذها بالهاتف، وبعض التطبيقات تحتاج حاسوباً.' },
    { q: 'كم عدد المعلمين في المجموعة؟', a: 'حجم المجموعة يحدد بالاتفاق.' },
    { q: 'ماذا يخرج المعلم من البرنامج؟', a: 'حقيبة تعليمية لدرس واحد: خطة درس وعرض تقديمي وشرح بصري ونشاط واختبار أو ورقة عمل — مع تصحيح وإعادة تسليم ومتابعة شهرين.' },
    { q: 'هل البرنامج معتمد؟', a: 'لا يُدَّعى اعتماد سعودي أو خليجي للمدرب أو البرنامج دون إثبات؛ يُتحقق مع المؤسسة من المتطلبات قبل التعاقد.' },
    { q: 'هل توجد ورشة تعريفية مجانية؟', a: 'يمكن تقديم ورشة تعريفية مجانية لمدة 60 دقيقة بموضوع تطبيقي واحد؛ تُحدَّد تفاصيلها بالاتفاق — اطلب اجتماعاً تعريفياً لمناقشتها.' },
    { q: 'ماذا يحتاج المعهد ليبدأ؟', a: 'اجتماع تشخيصي مجاني نتعرّف فيه على احتياج المعهد وجمهوره وجداوله، ثم تحديد نوع الدفعة والموعد المفضل، وتثبيت التفاصيل في اتفاق مكتوب قبل بدء التسويق.' }
  ];
  const galleryCard = x => `<article><div class="card-media ratio-4-3"><img src="${escape(x.img)}" width="${x.w}" height="${x.h}" alt="${escape(x.alt)}" loading="lazy"></div><p style="margin:10px 0 4px;"><span class="badge">${escape(x.tag)}</span> <span style="color:var(--faint);font-size:13.5px;">${escape(x.kind)}</span></p><h3>${escape(x.t)}</h3><p style="margin:0 0 12px;">${escape(x.d)}</p><a class="button secondary" style="margin-top:auto;" href="${escape(x.link)}" target="_blank" rel="noopener">${escape(T.galleryView)}</a></article>`;
  // 13 sections in the approved order. Merged: the problem paragraph lives
  // inside §2, customization + impact share §7, roles sit above the steps
  // in §10. The old «practical example» block (external maths-exam image
  // with the 100 vs 89 total) is removed entirely — it duplicated the
  // gallery and is not one of the 13 sections.
  const body = `
  <div class="page-intro">
    <span class="kicker">${escape(T.kicker)}</span>
    <h1>${escape(T.h1)}</h1>
    <p>${escape(T.intro)}</p>
    <p style="margin-top:16px;font-weight:800;color:var(--ink);">${escape(T.heroFacts)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;">
      <a class="button" href="#b2b-form">${escape(T.cta)}</a>
      <a class="button secondary" href="${escape(pdfUrl)}" target="_blank" rel="noopener">${escape(T.pdf)}</a>
    </div>
  </div>

  <section id="why" style="margin-bottom:24px;">
    <h2>${escape(T.whyH)}</h2>
    <p>${escape(T.whyLead)}</p>
    <div class="cards-grid">
      ${whyList.map(x => `<article><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.whyNote)}</p>
  </section>

  <section id="models" style="margin-bottom:24px;">
    <h2>${escape(T.galleryH)}</h2>
    <p style="color:var(--muted);">${escape(T.galleryIntro)}</p>
    ${galleryGroups.map(gr => `<h3 style="margin-top:20px;">${escape(gr.g)}</h3><div class="cards-grid">${gr.items.map(galleryCard).join('')}</div>`).join('')}
    <p style="color:var(--muted);margin-top:14px;">${escape(T.galleryNote)}</p>
    <p style="color:var(--muted);margin-top:6px;">${escape(T.galleryDisclaimer)}</p>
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

  <section id="options" style="margin-bottom:24px;">
    <h2>${escape(T.modelsH)}</h2>
    <p style="color:var(--muted);">${escape(T.modelsSub)}</p>
    <div class="cards-grid">
      <article style="border:2px solid var(--red);">
        <div>
          <h3>${escape(T.m1H)}</h3>
          <p>${escape(T.m1P)}</p>
        </div>
        <a class="button" href="#b2b-form" onclick="setB2BBatch('دفعة داخلية')">${escape(T.m1Btn)}</a>
      </article>
      <article>
        <div>
          <h3>${escape(T.m2H)}</h3>
          <p>${escape(T.m2P)}</p>
        </div>
        <a class="button secondary" href="#b2b-form" onclick="setB2BBatch('دفعة خارجية')">${escape(T.m2Btn)}</a>
      </article>
      <article>
        <div>
          <h3>${escape(T.m3H)}</h3>
          <p>${escape(T.m3P)}</p>
        </div>
        <a class="button secondary" href="#b2b-form" onclick="setB2BBatch('دفعة مختلطة')">${escape(T.m3Btn)}</a>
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
  ${renderB2BForm(INSTITUTE_PROGRAM, T.formH, T.formSub, T.formBtn, lang, null, { batch: INSTITUTE_BATCHES })}
  </section>

  <a class="wa-float" href="https://wa.me/963985323170?text=${encodeURIComponent(isEn ? 'Hi Nawaf, I would like to discuss a training partnership for our institute.' : 'مرحباً نواف، أريد مناقشة شراكة تدريبية لمعهدنا.')}" target="_blank" rel="noopener" aria-label="${escape(T.waLabel)}">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.1.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.3.3.1.5.1.6-.1l1-1.2c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.4 0 .1 0 .7-.2 1.2z"/></svg>
  ${escape(T.waText)}
</a>`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: lang === 'en' ? 'Deliver the AI for Teachers Program Through Your Institute' : 'قدّم برنامج الذكاء الاصطناعي للمعلمين عبر معهدك',
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
    areaServed: lang === 'en' ? 'Saudi Arabia, Kuwait, Bahrain' : 'المملكة العربية السعودية والكويت والبحرين',
    audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
    description: lang === 'en' ? 'A practical training partnership to build your institute teachers’ skills and attract teachers from outside it — in a live Arabic program that helps them prepare a teaching portfolio from their own subjects.' : 'شراكة تدريبية تطبيقية لتطوير مهارات معلمي معهدك واستقطاب معلمين من خارجه، ضمن برنامج عربي مباشر يساعدهم على إعداد حقيبة تعليمية من موادهم الدراسية.',
    url: `${origin}/institutes`,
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
function renderCompaniesPage(b2bConfig = {}, lang = 'ar') {
  const isEn = lang === 'en';
  /* دراسات حالة يضبطها المالك بنفسه من لوحة الإدارة
     (site_settings.b2b_config.case_studies) — تُعرض كما هي إن وجدت، لأن
     المالك هو من أدخلها. بلا دراسة افتراضية: المثال التوضيحي الوحيد في
     هذه الصفحة له قسم مستقل موسوم صراحةً «مثال توضيحي». */
  const rawStudies = Array.isArray(b2bConfig.case_studies) ? b2bConfig.case_studies : [];
  const enStudies = rawStudies
    .filter(s => s && s.title_en && s.before_en && s.after_en)
    .map(s => ({ title: s.title_en, before: s.before_en, after: s.after_en }));
  const adminStudies = isEn ? enStudies : rawStudies;
  /* قيم نوع الخدمة (service_type) عربية ثابتة في الواجهتين — لتتسق مع
     لوحة الإدارة؛ التسميات الإنجليزية للعرض فقط. */
  const SERVICE_VALUES = ['تدريب الموظفين', 'أتمتة الأعمال', 'الوكلاء والأنظمة الذكية'];
  const SERVICE_LABELS_EN = { 'تدريب الموظفين': 'Employee Training', 'أتمتة الأعمال': 'Business Automation', 'الوكلاء والأنظمة الذكية': 'AI Agents & Smart Systems' };
  const T = isEn ? {
    kicker: 'Business & Automation · B2B',
    h1: 'Grow Your Business with AI and Automation',
    intro: 'Practical training for your team on using AI in their daily work, automation of the repetitive tasks that eat your team’s time, and custom-built technical solutions — less manual work, faster work, and better outputs.',
    cta: 'Discuss Your Company’s Needs',
    cta2: 'See Completed Work',
    tracksH: 'Three tracks — pick what your company needs',
    tracksSub: 'Each track is a standalone service; two or three tracks can be combined in one engagement, as your needs require.',
    t1Badge: 'Track 1', t1H: 'Employee Training',
    t1P: 'Practical training for your team on using AI in daily work — from first use to confident, reviewed reliance on it.',
    t1Items: ['Using AI in daily work', 'Reports and content', 'Sales and marketing support', 'Improving the team’s digital skills', 'Custom training programs for your company'],
    t1Btn: 'Discuss training for your team',
    t2Badge: 'Track 2', t2H: 'Business Automation',
    t2P: 'Turning repetitive tasks into systems that run on their own — less manual work, fewer errors, and hours saved.',
    t2Items: ['Automating repetitive tasks', 'Organizing customer data', 'Automating follow-up', 'Connecting apps and systems', 'Improving workflow inside the company'],
    t2Btn: 'Discuss automation for your company',
    t3Badge: 'Track 3', t3H: 'AI Agents & Smart Systems',
    t3P: 'Building assistants and smart systems that carry out tasks, serve customers, and connect to your company’s knowledge.',
    t3Items: ['Customer-service assistants', 'AI agents that carry out tasks', 'Systems connected to knowledge bases', 'Custom software solutions', 'Integration with your systems via API'],
    t3Btn: 'Discuss a smart system for your company',
    journeyH: 'The cooperation journey — from the first call to delivery',
    journeySub: 'Clear steps before any commitment; scope and timeline are fixed in a custom offer after the diagnostic session.',
    s1T: 'Understanding the need', s1P: 'A diagnostic session to understand your company’s needs, goals, and the tasks that consume the most time.',
    s2T: 'Analyzing operations', s2P: 'We review how work flows today and identify the tasks that can be automated or sped up.',
    s3T: 'Proposing the solution and scope', s3P: 'We propose the most suitable solution and define its scope and expected outputs.',
    s4T: 'Custom offer', s4P: 'A written offer covering scope, timeline, and how we will work together.',
    s5T: 'Implementation and testing', s5P: 'We build the solution and test it with your team on real data.',
    s6T: 'Delivery and follow-up', s6P: 'We deliver the solution documented, train your team on it, and follow up within an agreed scope.',
    projectsH: 'Completed projects and work',
    projectsIntro: 'Real work, actually delivered — no hypothetical samples and no promises.',
    p1Tag: 'Training & automation · Homs University', p1H: 'Agricultural Task Automation — Homs University',
    p1P: 'A practical training experience on automating the daily tasks of agricultural engineers — ICT Incubator, Homs, 6 July 2025.',
    p2Tag: 'Live training · Teachers', p2H: 'Digital Teacher Workshops',
    p2P: 'Live training for teachers on using AI in lesson preparation and assessment.',
    p3Tag: 'Platform & systems', p3H: 'Manasa Digital Platform',
    p3P: 'Launching and building digital training and AI programs for teachers on the Manasa Digital platform — including the “AI for Teachers” course.',
    p3Link: 'Visit the course platform',
    adminBefore: 'Before:', adminAfter: 'After:',
    demoH: 'Illustrative example: an automated workflow',
    demoLabel: 'Illustrative example',
    demoTitle: 'From receiving a customer request to following it up — with no manual work',
    demoNote: 'This is an illustrative example of what an automated workflow looks like — not a completed client project. The real workflow is designed around your company’s own operations.',
    d1: 'A customer fills in a form on your website.',
    d2: 'The request is recorded automatically in your database.',
    d3: 'An instant alert reaches the team in charge.',
    d4: 'The customer receives an automatic confirmation message.',
    d5: 'A follow-up is scheduled automatically if there is no reply within a period you set.',
    d6: 'A weekly report of requests and their status.',
    trainerH: 'About the trainer',
    trainerBio: 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer from Syria, working in AI since 2023. He has trained 800+ trainees across about 90 courses and 130 workshops, and worked with universities, institutes, companies, and government teams.',
    trainerStats: '800+ trainees · 90 courses · 130 workshops · 3+ years of experience — according to the trainer’s own count.',
    trainerLink: 'Read his full story',
    faqH: 'Frequently Asked Questions',
    formH: 'Discuss Your Company’s Needs',
    formSub: 'Tell us about your company and your need, and we will reply with a custom offer after a short diagnostic session.',
    nameRole: 'Contact Person’s Name', namePh: 'e.g. Ahmad — Operations Manager',
    org: 'Company Name', orgPh: 'e.g. Horizon Co.',
    contact: 'Contact Method (WhatsApp)', contactPh: '+963...',
    email: 'Email (optional)', emailPh: 'e.g. info@company.com',
    service: 'Service Type',
    need: 'A Short Description of the Need (optional)', needPh: 'e.g. We want to automate customer follow-up and weekly sales reports…',
    privacy: 'Your details are used only to reply to this request, and are not sent to any external system.',
    sending: 'Sending your request…',
    done: 'Request received! You can also send the details directly on WhatsApp:',
    waBtn: 'Send Details Directly on WhatsApp →',
    fail: 'Could not save your request right now. Please try again or contact us on WhatsApp.',
    invalid: 'Please correct the highlighted fields.',
    waDirect: 'Or message us directly on WhatsApp',
    formBtn: 'Send the Discussion Request'
  } : {
    kicker: 'حلول الشركات والأتمتة · B2B',
    h1: 'طوّر أعمال شركتك باستخدام الذكاء الاصطناعي والأتمتة',
    intro: 'تدريب عملي لفرق العمل على توظيف الذكاء الاصطناعي في مهامهم اليومية، وأتمتة المهام المتكررة التي تستهلك وقت الفريق، وبناء حلول تقنية مخصصة — لتقليل العمل اليدوي وتسريع العمل ورفع جودة المخرجات.',
    cta: 'ناقش احتياجات شركتك',
    cta2: 'شاهد مشاريع منفذة',
    tracksH: 'ثلاثة مسارات — اختر ما تحتاجه شركتك',
    tracksSub: 'كل مسار خدمة مستقلة؛ ويمكن الجمع بين مسارين أو الثلاثة في تعاون واحد حسب احتياجك.',
    t1Badge: 'المسار ١', t1H: 'تدريب الموظفين',
    t1P: 'تدريب عملي لفريقك على توظيف الذكاء الاصطناعي في العمل اليومي — من أول استخدام حتى الاعتماد عليه بثقة ومراجعة.',
    t1Items: ['توظيف الذكاء الاصطناعي في العمل اليومي', 'إعداد التقارير والمحتوى', 'دعم المبيعات والتسويق', 'تحسين المهارات الرقمية للفريق', 'برامج تدريبية مخصصة حسب احتياج الشركة'],
    t1Btn: 'ناقش تدريب فريقك',
    t2Badge: 'المسار ٢', t2H: 'أتمتة الأعمال',
    t2P: 'تحويل المهام المتكررة إلى أنظمة تعمل تلقائياً — فيقل التدخل اليدوي وتقل الأخطاء ويُختصر الوقت.',
    t2Items: ['أتمتة المهام المتكررة', 'تنظيم بيانات العملاء', 'أتمتة المتابعة والتواصل', 'ربط التطبيقات والأنظمة', 'تحسين تدفق العمل داخل الشركة'],
    t2Btn: 'ناقش أتمتة شركتك',
    t3Badge: 'المسار ٣', t3H: 'الوكلاء والأنظمة الذكية',
    t3P: 'بناء مساعدين وأنظمة ذكية تنفذ المهام وتخدم العملاء وترتبط بمعرفة شركتك.',
    t3Items: ['مساعدون ذكيون لخدمة العملاء', 'وكلاء ذكاء اصطناعي لتنفيذ المهام', 'أنظمة مرتبطة بقواعد المعرفة', 'حلول برمجية مخصصة', 'تكامل مع الأنظمة عبر API'],
    t3Btn: 'ناقش نظاماً ذكياً لشركتك',
    journeyH: 'رحلة التعاون — من أول مكالمة إلى التسليم',
    journeySub: 'خطوات واضحة قبل أي التزام؛ النطاق والجدول الزمني يُثبَّتان في عرض مخصص بعد جلسة التشخيص.',
    s1T: 'فهم الاحتياج', s1P: 'جلسة تشخيصية نفهم فيها احتياج شركتك وأهدافها والمهام الأكثر استهلاكاً للوقت.',
    s2T: 'تحليل العمليات', s2P: 'نراجع سير العمل الحالي ونحدد المهام القابلة للأتمتة أو التسريع.',
    s3T: 'اقتراح الحل والنطاق', s3P: 'نقترح الحل الأنسب ونحدد النطاق والمخرجات المتوقعة.',
    s4T: 'عرض مخصص', s4P: 'عرض مكتوب يشمل النطاق والجدول الزمني وآلية العمل.',
    s5T: 'التنفيذ والاختبار', s5P: 'نبني الحل ونختبره مع فريقك على بيانات حقيقية.',
    s6T: 'التسليم والمتابعة', s6P: 'نسلّم الحل موثقاً وندرّب الفريق عليه، مع متابعة ضمن نطاق متفق عليه.',
    projectsH: 'مشاريع وأعمال منفذة',
    projectsIntro: 'أعمال حقيقية منفذة فعلاً — لا نماذج افتراضية ولا وعود.',
    p1Tag: 'تدريب وأتمتة · جامعة حمص', p1H: 'أتمتة المهام الزراعية — جامعة حمص',
    p1P: 'تجربة تدريبية تطبيقية حول أتمتة المهام اليومية للمهندسين الزراعيين — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.',
    p2Tag: 'تدريب مباشر · المعلمون', p2H: 'ورشات المعلم الرقمي',
    p2P: 'تدريب مباشر للمعلمين على توظيف الذكاء الاصطناعي في تحضير الدروس والتقويم.',
    p3Tag: 'منصة وبناء أنظمة', p3H: 'منصة Manasa Digital',
    p3P: 'إطلاق وبناء برامج التدريب الرقمي والذكاء الاصطناعي للمعلمين على منصة Manasa Digital — ومنها كورس «الذكاء الاصطناعي للمعلمين».',
    p3Link: 'زيارة منصة الكورس',
    adminBefore: 'قبل:', adminAfter: 'بعد:',
    demoH: 'مثال توضيحي: سير عمل مؤتمت',
    demoLabel: 'مثال توضيحي',
    demoTitle: 'من استقبال طلب عميل إلى متابعته — دون تدخل يدوي',
    demoNote: 'هذا مثال توضيحي لشكل سير عمل مؤتمت — وليس مشروعاً منجزاً لعميل. السير الفعلي يُصمَّم حسب عمليات شركتك.',
    d1: 'يعبئ العميل نموذجاً على موقعك.',
    d2: 'يُسجَّل الطلب تلقائياً في قاعدة بياناتك.',
    d3: 'يصل تنبيه فوري للفريق المعني.',
    d4: 'تصل العميل رسالة تأكيد تلقائية.',
    d5: 'تُجدول المتابعة تلقائياً إن لم يتم الرد خلال مدة تحددها.',
    d6: 'تقرير أسبوعي بالطلبات وحالتها.',
    trainerH: 'عن المدرب',
    trainerBio: 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا، متخصص في الذكاء الاصطناعي منذ 2023. درّب +800 متدرب ومتدربة في 90 دورة و130 ورشة تقريباً، وعمل مع جامعات ومعاهد وشركات وكوادر حكومية.',
    trainerStats: '+800 متدرب ومتدربة · 90 دورة · 130 ورشة · +3 سنوات خبرة — بحسب إحصاء المدرب.',
    trainerLink: 'اقرأ قصته كاملة',
    faqH: 'الأسئلة الشائعة',
    formH: 'ناقش احتياجات شركتك',
    formSub: 'أخبرنا عن شركتك واحتياجك، وسنرد عليك بعرض مخصص بعد جلسة تشخيصية قصيرة.',
    nameRole: 'اسم المسؤول', namePh: 'مثال: أحمد — مدير العمليات',
    org: 'اسم الشركة', orgPh: 'مثال: شركة الأفق',
    contact: 'وسيلة التواصل (واتساب)', contactPh: '+963...',
    email: 'البريد الإلكتروني (اختياري)', emailPh: 'مثال: info@company.com',
    service: 'نوع الخدمة',
    need: 'وصف مختصر للاحتياج (اختياري)', needPh: 'مثال: نريد أتمتة متابعة العملاء وتقارير المبيعات الأسبوعية…',
    privacy: 'بياناتك تُستخدم للرد على طلبك فقط، ولا تُرسل إلى أي نظام خارجي.',
    sending: 'جاري إرسال الطلب…',
    done: 'تم استلام طلبك بنجاح! يمكنك أيضاً إرسال التفاصيل مباشرة إلى واتساب:',
    waBtn: 'إرسال التفاصيل مباشرة إلى واتساب ←',
    fail: 'تعذّر حفظ الطلب حالياً. حاول مرة أخرى أو تواصل عبر واتساب.',
    invalid: 'يرجى تصحيح الحقول المطلوبة.',
    waDirect: 'أو راسلنا واتساب مباشرة',
    formBtn: 'إرسال طلب المناقشة'
  };
  const tracks = [
    { badge: T.t1Badge, title: T.t1H, desc: T.t1P, items: T.t1Items, btn: T.t1Btn, value: SERVICE_VALUES[0], primary: false },
    { badge: T.t2Badge, title: T.t2H, desc: T.t2P, items: T.t2Items, btn: T.t2Btn, value: SERVICE_VALUES[1], primary: true },
    { badge: T.t3Badge, title: T.t3H, desc: T.t3P, items: T.t3Items, btn: T.t3Btn, value: SERVICE_VALUES[2], primary: false }
  ];
  const steps = [
    { n: isEn ? '1' : '١', t: T.s1T, p: T.s1P },
    { n: isEn ? '2' : '٢', t: T.s2T, p: T.s2P },
    { n: isEn ? '3' : '٣', t: T.s3T, p: T.s3P },
    { n: isEn ? '4' : '٤', t: T.s4T, p: T.s4P },
    { n: isEn ? '5' : '٥', t: T.s5T, p: T.s5P },
    { n: isEn ? '6' : '٦', t: T.s6T, p: T.s6P }
  ];
  const demoSteps = [T.d1, T.d2, T.d3, T.d4, T.d5, T.d6];
  const faqList = isEn ? [
    { q: 'Does our team need prior technical experience?', a: 'No. The training is practical and starts from zero, and advanced automation tasks are explained to the team step by step.' },
    { q: 'How is the service priced?', a: 'After a diagnostic session where we understand the need and the scope, we send a custom offer. No fixed prices are published because every project differs in scope.' },
    { q: 'Does our company’s data stay with us?', a: 'Yes. Solutions are built on your systems and your data, and no company data is sent to any external system without need and permission.' },
    { q: 'How long does an automation take to build?', a: 'It depends on the scope of the task; the timeline is set in the custom offer after the operations analysis.' },
    { q: 'Is the training in person or remote?', a: 'Mainly remote, in Arabic; in-person delivery can be discussed according to the need and the agreement.' },
    { q: 'What happens after delivery?', a: 'Delivery and testing with your team, then follow-up within an agreed scope.' }
  ] : [
    { q: 'هل يحتاج فريقنا خبرة تقنية سابقة؟', a: 'لا؛ التدريب عملي ويبدأ من الصفر، ومهام الأتمتة المتقدمة نشرحها للفريق خطوة بخطوة.' },
    { q: 'كيف يُحدد سعر الخدمة؟', a: 'بعد جلسة تشخيصية نفهم فيها الاحتياج والنطاق، نرسل عرضاً مخصصاً؛ لا أسعار ثابتة منشورة لأن كل مشروع يختلف بنطاقه.' },
    { q: 'هل تبقى بيانات شركتنا عندنا؟', a: 'نعم؛ الحلول تُبنى على أنظمتكم وبياناتكم، ولا تُرسل بيانات الشركة إلى أي نظام خارجي دون حاجة وإذن.' },
    { q: 'كم يستغرق تنفيذ الأتمتة؟', a: 'يعتمد على نطاق المهمة؛ يُحدد الجدول الزمني في العرض المخصص بعد تحليل العمليات.' },
    { q: 'هل التدريب حضوري أم عن بُعد؟', a: 'عن بُعد بالعربية بشكل أساسي، مع إمكانية مناقشة الحضوري حسب الاحتياج والاتفاق.' },
    { q: 'ماذا بعد التسليم؟', a: 'تسليم واختبار مع الفريق، ثم متابعة ضمن نطاق متفق عليه.' }
  ];
  const body = `
  <div class="page-intro">
    <span class="kicker">${escape(T.kicker)}</span>
    <h1>${escape(T.h1)}</h1>
    <p>${escape(T.intro)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;">
      <a class="button" href="#companies-form">${escape(T.cta)}</a>
      <a class="button secondary" href="#projects">${escape(T.cta2)}</a>
    </div>
  </div>

  <section id="tracks" style="margin-bottom:24px;">
    <h2>${escape(T.tracksH)}</h2>
    <p style="color:var(--muted);">${escape(T.tracksSub)}</p>
    <div class="cards-grid">
      ${tracks.map(tr => `<article>
        <div>
          <span class="badge">${escape(tr.badge)}</span>
          <h3>${escape(tr.title)}</h3>
          <p>${escape(tr.desc)}</p>
          <ul class="check-list">${tr.items.map(x => `<li>${escape(x)}</li>`).join('')}</ul>
        </div>
        <a class="button${tr.primary ? '' : ' secondary'}" style="margin:12px 0 0;" href="#companies-form" onclick="setCompanyService('${escape(tr.value)}')">${escape(tr.btn)}</a>
      </article>`).join('')}
    </div>
  </section>

  <section id="journey" style="margin-bottom:24px;">
    <h2>${escape(T.journeyH)}</h2>
    <p style="color:var(--muted);">${escape(T.journeySub)}</p>
    <div class="cards-grid">
      ${steps.map(x => `<article><span class="badge">${escape(x.n)}</span><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
  </section>

  <section id="projects" style="margin-bottom:24px;">
    <h2>${escape(T.projectsH)}</h2>
    <p style="color:var(--muted);">${escape(T.projectsIntro)}</p>
    <div class="cards-grid">
      <article>
        <div class="card-media"><img src="/assets/agri-automation-01.webp" width="1080" height="810" alt="${escape(T.p1H)}" loading="lazy"></div>
        <div>
          <span class="badge">${escape(T.p1Tag)}</span>
          <h3>${escape(T.p1H)}</h3>
          <p style="margin:0;">${escape(T.p1P)}</p>
        </div>
      </article>
      <article>
        <div class="card-media"><img src="/assets/digital-teacher-01.webp" width="945" height="516" alt="${escape(T.p2H)}" loading="lazy"></div>
        <div>
          <span class="badge">${escape(T.p2Tag)}</span>
          <h3>${escape(T.p2H)}</h3>
          <p style="margin:0;">${escape(T.p2P)}</p>
        </div>
      </article>
      <article>
        <div>
          <span class="badge">${escape(T.p3Tag)}</span>
          <h3>${escape(T.p3H)}</h3>
          <p>${escape(T.p3P)}</p>
        </div>
        <a class="button secondary" style="margin:12px 0 0;" href="https://course.manasadigital.com/" target="_blank" rel="noopener">${escape(T.p3Link)}</a>
      </article>
      ${adminStudies.map(s => `<article>
        <div>
          <h3>${escape(s.title)}</h3>
          <p><b style="color:var(--faint);">${escape(T.adminBefore)}</b> ${escape(s.before)}</p>
          <p style="margin:0;"><b style="color:var(--red-deep);">${escape(T.adminAfter)}</b> ${escape(s.after)}</p>
        </div>
      </article>`).join('')}
    </div>
  </section>

  <section id="demo-workflow" style="margin-bottom:24px;">
    <h2>${escape(T.demoH)}</h2>
    <p style="color:var(--muted);"><span class="badge solid">${escape(T.demoLabel)}</span></p>
    <article>
      <h3>${escape(T.demoTitle)}</h3>
      <ol style="margin:14px 0 0;padding-inline-start:22px;display:grid;gap:10px;">
        ${demoSteps.map(x => `<li style="font-weight:600;">${escape(x)}</li>`).join('')}
      </ol>
      <p style="color:var(--muted);margin:14px 0 0;">${escape(T.demoNote)}</p>
    </article>
  </section>

  <section id="trainer" style="margin-bottom:24px;">
    <h2>${escape(T.trainerH)}</h2>
    <article>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;">
        <img src="/assets/nawaf-portrait.webp" alt="${escape(isEn ? 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer' : 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال')}" width="120" height="120" style="width:120px;height:120px;border-radius:16px;object-fit:cover;border:1px solid var(--line);" loading="lazy">
        <div style="flex:1;min-width:220px;">
          <p style="margin-bottom:10px;">${escape(T.trainerBio)}</p>
          <p style="color:var(--muted);margin-bottom:10px;">${escape(T.trainerStats)}</p>
          <p style="margin:0;"><a href="${isEn ? '/en/about' : '/about'}">${escape(T.trainerLink)} ${isEn ? '→' : '←'}</a></p>
        </div>
      </div>
    </article>
  </section>

  <section id="faq" style="margin-bottom:24px;">
    <h2>${escape(T.faqH)}</h2>
    <div class="faq">
      ${faqList.map(x => `<details class="faq-item"><summary>${escape(x.q)}<span class="plus">+</span></summary><div class="ans">${escape(x.a)}</div></details>`).join('')}
    </div>
  </section>

  <form id="companies-form" style="margin-top:24px;">
    <div hidden><label>${escape(isEn ? 'Website' : 'الموقع الإلكتروني')} <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <h2 style="margin-top:0;">${escape(T.formH)}</h2>
    <p>${escape(T.formSub)}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="coContact">${escape(T.nameRole)}</label><input id="coContact" name="contact_name" required maxlength="120" placeholder="${escape(T.namePh)}"></div>
      <div><label for="coOrg">${escape(T.org)}</label><input id="coOrg" name="organization_name" required minlength="2" maxlength="150" placeholder="${escape(T.orgPh)}"></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="coPhone">${escape(T.contact)}</label><input id="coPhone" name="phone" type="tel" dir="ltr" required maxlength="40" placeholder="${escape(T.contactPh)}"></div>
      <div><label for="coEmail">${escape(T.email)}</label><input id="coEmail" name="email" type="email" dir="ltr" maxlength="150" placeholder="${escape(T.emailPh)}"></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="coService">${escape(T.service)}</label><select id="coService" name="service_type" required>${SERVICE_VALUES.map(s => `<option value="${escape(s)}">${escape(isEn ? (SERVICE_LABELS_EN[s] || s) : s)}</option>`).join('')}</select></div>
    </div>
    <div><label for="coNotes">${escape(T.need)}</label><textarea id="coNotes" name="notes" rows="3" maxlength="1000" placeholder="${escape(T.needPh)}"></textarea></div>
    <p style="font-size:13.5px;color:var(--muted);margin-top:14px;">${escape(T.privacy)}</p>
    <button type="submit" id="coBtn">${escape(T.formBtn)}</button>
    <p id="coStatus" role="status" style="margin-top:12px;font-weight:700;"></p>
    <div id="coWaBox" hidden style="margin-top:12px;">
      <a id="coWaLink" class="button" href="#" target="_blank" rel="noopener">${escape(T.waBtn)}</a>
    </div>
    <p style="margin-top:14px;">${escape(T.waDirect)}: <a href="https://wa.me/963985323170?text=${encodeURIComponent(isEn ? 'Hi Nawaf, I would like to discuss our company’s needs.' : 'مرحباً نواف، أريد مناقشة احتياجات شركتنا.')}" target="_blank" rel="noopener" dir="ltr">00963 985 323 170</a> · <a href="mailto:info@manasadigital.com" dir="ltr">info@manasadigital.com</a></p>
  </form>
  <script>
  (function(){
    var f=document.getElementById('companies-form'),b=document.getElementById('coBtn'),s=document.getElementById('coStatus'),wb=document.getElementById('coWaBox'),wl=document.getElementById('coWaLink');
    if(!f)return;
    f.addEventListener('invalid',function(){s.textContent=${JSON.stringify(T.invalid)};},{capture:true});
    // Used by the track cards above: preselects the service in the form.
    window.setCompanyService=function(service){
      var sel=document.getElementById('coService');
      if(sel&&service&&Array.prototype.some.call(sel.options,function(o){return o.value===service;}))sel.value=service;
    };
    f.addEventListener('submit',async function(e){
      e.preventDefault();b.disabled=true;s.textContent=${JSON.stringify(T.sending)};wb.hidden=true;
      var payload={
        contact_name:f.contact_name.value.trim(),
        organization_name:f.organization_name.value.trim(),
        service_type:f.service_type.value,
        phone:f.phone.value.trim(),
        email:f.email.value.trim(),
        notes:f.notes.value.trim(),
        website:f.elements.website.value,
        channel:'web'
      };
      try{
        var r=await fetch('/api/workshop-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok)throw Error();
        var lines=[${JSON.stringify(isEn ? 'Hi Nawaf, we sent a service request via the website:' : 'مرحباً نواف، أرسلنا طلب خدمة عبر الموقع:')}, '• ' + ${JSON.stringify(isEn ? 'Name & Role: ' : 'الاسم والصفة: ')} + payload.contact_name, '• ' + ${JSON.stringify(isEn ? 'Company: ' : 'الشركة: ')} + payload.organization_name];
        lines.push('• ' + ${JSON.stringify(isEn ? 'Requested service: ' : 'الخدمة المطلوبة: ')} + payload.service_type);
        lines.push('• ' + ${JSON.stringify(isEn ? 'WhatsApp: ' : 'واتساب التواصل: ')} + payload.phone);
        if(payload.email)lines.push('• ' + ${JSON.stringify(isEn ? 'Email: ' : 'البريد: ')} + payload.email);
        if(payload.notes)lines.push('• ' + ${JSON.stringify(isEn ? 'Need: ' : 'الاحتياج: ')} + payload.notes);
        wl.href='https://wa.me/963985323170?text='+encodeURIComponent(lines.join('\\n'));
        s.textContent=${JSON.stringify(T.done)};
        wb.hidden=false;
        window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'workshop_request',service:payload.service_type});
        f.reset();
      }catch{s.textContent=${JSON.stringify(T.fail)};}
      finally{b.disabled=false;}
    });
  })();
  </script>`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: isEn ? 'Corporate AI Training & Business Automation' : 'تدريب فرق الشركات وأتمتة الأعمال بالذكاء الاصطناعي',
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
    description: isEn ? 'Practical AI training for company teams, business process automation, and custom AI agents and smart systems.' : 'تدريب عملي لفرق العمل على الذكاء الاصطناعي، وأتمتة الأعمال، وبناء الوكلاء والأنظمة الذكية للشركات.',
    url: `${origin}/companies`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: isEn ? 'Corporate AI services' : 'خدمات الشركات بالذكاء الاصطناعي',
      itemListElement: SERVICE_VALUES.map(v => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: isEn ? (SERVICE_LABELS_EN[v] || v) : v } }))
    }
  };
  return page(lang === 'en' ? 'Grow Your Business with AI and Automation' : 'طوّر أعمال شركتك باستخدام الذكاء الاصطناعي والأتمتة', lang === 'en' ? 'Practical AI training for company teams, business process automation, and custom AI agents and smart systems.' : 'تدريب عملي لفرق العمل على الذكاء الاصطناعي، وأتمتة الأعمال، وبناء الوكلاء والأنظمة الذكية للشركات.', lang === 'en' ? '/en/companies' : '/companies', body, schema, true, '', lang);
}

module.exports = { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderInstitutesPage, renderCompaniesPage };
