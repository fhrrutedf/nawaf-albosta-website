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
  return `<header class="site-header"><div class="wrap">
<a class="brand" href="${p || '/'}"><span class="brand-mark">ن</span><span class="brand-text"><b>${isEn ? 'Nawaf Albosta' : 'نواف البوسطة'}</b><span>${isEn ? 'AI Training & Automation' : 'تدريب وأتمتة AI'}</span></span></a>
<nav aria-label="Main Navigation"><a href="${p}/institutes">${isEn ? 'For Institutes' : 'للمعاهد والمدارس'}</a><a href="${p}/companies">${isEn ? 'For Companies' : 'للشركات والأتمتة'}</a><a href="${p}/courses">${isEn ? 'Courses' : 'الكورسات'}</a><a href="${isEn ? '/en/blog' : '/learn/'}">${isEn ? 'Articles' : 'المحتوى'}</a><a href="${p}/about">${isEn ? 'About' : 'عني'}</a><a class="button" style="margin:0;padding:7px 14px;font-size:13.5px;" href="${p}/institutes#b2b-form">${isEn ? 'Request Quote / Workshop' : 'اطلب عرض سعر / ورشة'}</a></nav>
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
<title>${escape(title)} | ${authorOf(lang)}</title><meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="canonical" href="${origin}${path}">
<link rel="alternate" hreflang="ar" href="${origin}${arPath}">
${hasAlternate ? `<link rel="alternate" hreflang="en" href="${origin}${enPath}">` : ''}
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
  { type: 'course', title: 'الذكاء الاصطناعي للمعلمين (22$)', path: '/courses/ai-for-teachers', description: 'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم — ابدأ الكورس الآن.', date: '2026-11-25', body: '' }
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
  ${offerHtml}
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
          <span class="badge" style="margin:0;">#${escape(typeLabels[item.type] || 'محتوى')}</span>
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

const cards = (entries, type, lang = 'ar') => `<div class="cards-grid">${[...entries.filter(entry => entry.slug !== 'ai-for-teachers'), ...featured.filter(item => !entries.some(entry => entry.path === item.path && entry.slug !== 'ai-for-teachers'))].filter(item => item.type === type).map(card).join('')}</div>`;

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
    '> موقع نواف البوسطة، مدرّب ذكاء اصطناعي من سوريا. يقدم محتوى عملياً بالعربية، وأدلة برومبتات مجانية، وكورسات للمعلمين، وورشات 90 دقيقة للمعاهد، وأتمتة للشركات.',
    '',
    '## الصفحات الأساسية',
    `- [الرئيسية](${origin}/): تدريب فرق المعاهد والشركات على الذكاء الاصطناعي وأتمتة العمل.`,
    `- [للمعاهد والمدارس](${origin}/institutes): شراكة تدريبية للمعاهد — برنامج الذكاء الاصطناعي للمعلمين وبرامج إضافية، مع دليل PDF.`,
    `- [للشركات والأتمتة](${origin}/companies): تدريب فرق العمل وأتمتة المهام المتكررة.`,
    `- [من أنا](${origin}/about): قصة نواف البوسطة ورسالته في التدريب العملي.`,
    `- [المقالات والأدلة](${origin}/learn/): مركز المحتوى والمقالات.`,
    `- [الكورسات](${origin}/courses): الكورسات التدريبية المسجلة.`,
    `- [التواصل والحجز](${origin}/contact): حجز الاستشارات والتدريب.`,
    '',
    '## الكورسات والبرامج',
    `- [كورس الذكاء الاصطناعي للمعلمين](${origin}/courses/ai-for-teachers): تدريب تطبيقي لتحضير الدروس والشرح والتقييم (22$).`,
    `- [مسار المسوقين وصنّاع المحتوى](${origin}/tracks/marketers): أدلة وحملات ومحتوى تسويقي بالذكاء الاصطناعي.`,
    `- [ورشات المعاهد والمدارس](${origin}/programs): ورشة 90 دقيقة لفريق المعهد.`,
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
    `> Bilingual AI training hub for institutes, companies, teachers, and creators.`,
    `- [English Home](${origin}/en)`,
    `- [For Institutes & Schools](${origin}/en/institutes)`,
    `- [For Companies & Automation](${origin}/en/companies)`,
    `- [Courses](${origin}/en/courses)`,
    `- [AI for Teachers Course ($22)](${origin}/en/courses/ai-for-teachers)`,
    ...withPaths(entries, 'en').map(item => `- [${item.title}](${origin}${item.path}): ${item.description}`)
  ].join('\n');
}

const INSTITUTE_SERVICES = ['ورشة عملية ٩٠ دقيقة', 'برنامج تأهيل الكادر ٤ جلسات', 'الذكاء الاصطناعي في بيئة العمل', 'الذكاء الاصطناعي للتسويق وصناعة المحتوى', 'الذكاء الاصطناعي لرواد الأعمال', 'أتمتة الأعمال بالذكاء الاصطناعي'];
const INSTITUTE_COOPERATION = ['شراكة لتقديم برامج عبر المعهد', 'تدريب معلمي مدرسة أو جهة تعليمية', 'تدريب مدربي المعهد وفريقه'];
const COMPANY_SERVICES = ['تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة'];

// Mapping (documented): the form has TWO selects on institutes —
// cooperation_type (the 3 cooperation models) and service_type (the requested
// program, 6 values). Model buttons set cooperation (+ a sensible program
// default); program cards set the program (cooperation defaults to Model 1);
// the workshop/program offer cards keep setting their program value.
// The companies form passes no `extra.cooperation`, so it keeps its single
// service select and its 4 services untouched.
const COOPERATION_DEFAULT_PROGRAM = {
  'شراكة لتقديم برامج عبر المعهد': 'ورشة عملية ٩٠ دقيقة',
  'تدريب معلمي مدرسة أو جهة تعليمية': 'برنامج تأهيل الكادر ٤ جلسات',
  'تدريب مدربي المعهد وفريقه': 'برنامج تأهيل الكادر ٤ جلسات'
};

function renderB2BForm(defaultService = 'تدريب معلمين', heading = 'اطلب عرض سعر أو ورشة', sub = 'عبّئ بيانات جهتك لنرسل لك العرض المناسب ونجهّز رسالة واتساب منسقة فوراً.', btnText = 'إرسال الطلب', lang = 'ar', services = null, extra = {}) {
  const isEn = lang === 'en';
  const servicesList = Array.isArray(services) && services.length ? services : COMPANY_SERVICES;
  const serviceLabels = { 'تدريب معلمين': 'Teacher Training', 'تدريب شركة': 'Company Team Training', 'أتمتة': 'Workflow Automation', 'استشارة': 'Consultation', 'ورشة عملية ٩٠ دقيقة': '90-Minute Practical Workshop', 'برنامج تأهيل الكادر ٤ جلسات': 'Full Staff Qualification Program', 'الذكاء الاصطناعي في بيئة العمل': 'AI at Work & Productivity', 'الذكاء الاصطناعي للتسويق وصناعة المحتوى': 'AI for Marketing & Content Creation', 'الذكاء الاصطناعي لرواد الأعمال': 'AI for Entrepreneurs', 'أتمتة الأعمال بالذكاء الاصطناعي': 'Business Automation with AI' };
  const coopLabels = { 'شراكة لتقديم برامج عبر المعهد': 'Partnership to deliver programs through the institute', 'تدريب معلمي مدرسة أو جهة تعليمية': 'Training teachers of a school or educational institution', 'تدريب مدربي المعهد وفريقه': 'Training the institute’s trainers and staff' };
  const coopList = Array.isArray(extra.cooperation) && extra.cooperation.length ? extra.cooperation : null;
  const defaultCoop = coopList ? (extra.defaultCooperation || coopList[0]) : '';
  const L = isEn ? {
    nameRole: 'Name & Role', namePh: 'e.g. Ahmad — Institute Director',
    org: 'Organization Name (Institute / Company)', orgPh: 'e.g. Al-Noor Institute / Horizon Co.',
    service: 'Service Type', team: 'Team Size', teamPh: 'e.g. 15 teachers / 20 employees',
    phone: 'WhatsApp Number', sending: 'Submitting your request…',
    done: 'Request received! You can also send the details directly on WhatsApp:',
    waBtn: 'Send Details Directly on WhatsApp →',
    fail: 'Could not save your request right now. Please try again or contact us on WhatsApp.',
    invalid: 'Please correct the highlighted fields.',
    coop: 'Cooperation Type',
    program: 'Requested Program',
    country: 'Country', countryPh: 'e.g. Saudi Arabia',
    city: 'City', cityPh: 'e.g. Riyadh',
    email: 'Email', emailPh: 'e.g. info@institute.com',
    count: 'Expected Number of Trainees (optional)', countPh: 'e.g. 10',
    notes: 'Extra Details (optional)', notesPh: 'Anything that helps us prepare the right offer for your institute…',
    consent: 'I agree to my contact details being used only to reply to this cooperation request.',
    waDirect: 'Or message us directly on WhatsApp'
  } : {
    nameRole: 'الاسم والصفة', namePh: 'مثال: أحمد — مدير المعهد',
    org: 'اسم الجهة (المعهد / الشركة)', orgPh: 'مثال: معهد النور / شركة الأفق',
    service: 'نوع الخدمة', team: 'حجم الفريق', teamPh: 'مثال: 15 معلماً / 20 موظفاً',
    phone: 'رقم الواتساب', sending: 'جاري تسجيل الطلب…',
    done: 'تم استلام طلبك بنجاح! يمكنك أيضاً إرسال التفاصيل مباشرة إلى واتساب:',
    waBtn: 'إرسال التفاصيل مباشرة إلى واتساب ←',
    fail: 'تعذّر حفظ الطلب حالياً. حاول مرة أخرى أو تواصل عبر واتساب.',
    invalid: 'يرجى تصحيح الحقول المطلوبة.',
    coop: 'نوع التعاون',
    program: 'البرنامج المطلوب',
    country: 'الدولة', countryPh: 'مثال: السعودية',
    city: 'المدينة', cityPh: 'مثال: الرياض',
    email: 'البريد الإلكتروني', emailPh: 'مثال: info@institute.com',
    count: 'العدد المتوقع للمتدربين (اختياري)', countPh: 'مثال: 10',
    notes: 'تفاصيل إضافية (اختياري)', notesPh: 'أي تفاصيل تساعدنا على تجهيز العرض المناسب لمعهدك…',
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
    ${coopList ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="b2bCooperation">${escape(L.coop)}</label><select id="b2bCooperation" name="cooperation_type" required>${coopList.map(s => `<option value="${escape(s)}"${s === defaultCoop ? ' selected' : ''}>${escape(isEn ? (coopLabels[s] || s) : s)}</option>`).join('')}</select></div>
      <div><label for="b2bService">${escape(L.program)}</label><select id="b2bService" name="service_type" required>${servicesList.map(s => `<option value="${escape(s)}"${s === defaultService ? ' selected' : ''}>${escape(isEn ? (serviceLabels[s] || s) : s)}</option>`).join('')}</select></div>
    </div>` : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
      <div><label for="b2bService">${escape(L.service)}</label><select id="b2bService" name="service_type" required>${servicesList.map(s => `<option value="${escape(s)}"${s === defaultService ? ' selected' : ''}>${escape(isEn ? (serviceLabels[s] || s) : s)}</option>`).join('')}</select></div>
      <div><label for="b2bTeam">${escape(L.team)}</label><input id="b2bTeam" name="team_size" required maxlength="60" placeholder="${escape(L.teamPh)}"></div>
      <div><label for="b2bPhone">${escape(L.phone)}</label><input id="b2bPhone" name="phone" type="tel" dir="ltr" required maxlength="40" placeholder="+963..."></div>
    </div>`}
    ${coopList ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
      <div><label for="b2bCountry">${escape(L.country)}</label><input id="b2bCountry" name="country" required maxlength="80" placeholder="${escape(L.countryPh)}"></div>
      <div><label for="b2bCity">${escape(L.city)}</label><input id="b2bCity" name="city" required maxlength="80" placeholder="${escape(L.cityPh)}"></div>
      <div><label for="b2bPhone">${escape(L.phone)}</label><input id="b2bPhone" name="phone" type="tel" dir="ltr" required maxlength="40" placeholder="+963..."></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="b2bEmail">${escape(L.email)}</label><input id="b2bEmail" name="email" type="email" dir="ltr" required maxlength="150" placeholder="${escape(L.emailPh)}"></div>
      <div><label for="b2bCount">${escape(L.count)}</label><input id="b2bCount" name="teachers_count" type="number" min="1" max="10000" placeholder="${escape(L.countPh)}"></div>
    </div>
    <div><label for="b2bNotes">${escape(L.notes)}</label><textarea id="b2bNotes" name="notes" rows="3" maxlength="1000" placeholder="${escape(L.notesPh)}"></textarea></div>
    <div style="margin-top:14px;"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;"><input type="checkbox" name="consent" required style="margin-top:6px;"> <span>${escape(L.consent)}</span></label></div>` : ''}
    <button type="submit" id="b2bBtn">${escape(btnText)}</button>
    <p id="b2bStatus" role="status" style="margin-top:12px;font-weight:700;"></p>
    <div id="b2bWaBox" hidden style="margin-top:12px;">
      <a id="b2bWaLink" class="button" href="#" target="_blank" rel="noopener">${escape(L.waBtn)}</a>
    </div>
    ${coopList ? `<p style="margin-top:14px;">${escape(L.waDirect)}: <a href="https://wa.me/963985323170?text=${encodeURIComponent(isEn ? 'Hi Nawaf, I would like to discuss a training partnership for our institute.' : 'مرحباً نواف، أريد مناقشة شراكة تدريبية لمعهدنا.')}" target="_blank" rel="noopener" dir="ltr">00963 985 323 170</a> · <a href="mailto:info@manasadigital.com" dir="ltr">info@manasadigital.com</a></p>` : ''}
  </form>
  <script>
  (function(){
    var f=document.getElementById('b2b-form'),b=document.getElementById('b2bBtn'),s=document.getElementById('b2bStatus'),wb=document.getElementById('b2bWaBox'),wl=document.getElementById('b2bWaLink');
    if(!f)return;
    // Native validation blocks the submit event; without this the previous
    // success message would stay on screen after a rejected attempt.
    f.addEventListener('invalid',function(){s.textContent=${JSON.stringify(L.invalid)};},{capture:true});
    // Used by every service button on the page: sets BOTH selects at once.
    // Tolerates the companies form (no cooperation select) and missing values.
    window.setB2BRequest=function(coop,prog){
      var c=document.getElementById('b2bCooperation'),v=document.getElementById('b2bService');
      if(c&&coop&&Array.prototype.some.call(c.options,function(o){return o.value===coop;}))c.value=coop;
      if(v&&prog&&Array.prototype.some.call(v.options,function(o){return o.value===prog;}))v.value=prog;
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
      if(f.cooperation_type)payload.cooperation_type=f.cooperation_type.value;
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
        if(payload.cooperation_type)lines.push('• نوع التعاون: '+payload.cooperation_type);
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
    h1: 'Deliver AI Programs Through Your Institute — in Partnership with a Specialist Trainer',
    intro: 'Practical, customizable training programs for teachers and professionals, delivered in cooperation with training institutes — from content design to live sessions and hands-on application.',
    cta: 'Request a Training Partnership Offer',
    pdf: 'Download the Training Programs Guide (PDF)',
    problemH: 'The problem institutes face today',
    problem: 'Teachers spend hours every week preparing lessons, writing exams, and building slides by hand, while some use AI randomly and get shallow results that don’t fit the curriculum.',
    whyH: 'Why partner with us?',
    modelsH: 'Cooperation Models',
    modelsSub: 'Choose the model closest to your institute’s needs — details, fees, and responsibilities are set in a custom offer after the introductory meeting.',
    m1Badge: 'Main Model',
    m1H: 'Partnership to deliver programs through your institute',
    m1P: 'Your institute handles marketing, registration, and organization under the agreement; we handle content design and practical delivery.',
    m1Btn: 'Discuss a Training Partnership',
    m2H: 'Training teachers of a school or educational institution',
    m2P: 'Your institute cooperates with us to deliver training for the teachers of a school or educational institution, with the program customized to their needs.',
    m2Btn: 'Request a Program for Teachers',
    m3H: 'Training your institute’s trainers and staff',
    m3P: 'Training the trainers or staff inside your institute, or the teams of the companies and institutions you work with.',
    m3Btn: 'Request Training for Your Team',
    mainBadge: 'Main Program',
    mainH: 'AI for Teachers: From Preparation to Assessment',
    mainP: 'A practical live program that teaches teachers to use AI in their daily tasks — from preparing a lesson to building and grading an exam — in Arabic, from a mobile phone, with no technical background.',
    mainAud: 'Who it is for: teachers · trainers · educational supervisors · education professionals',
    mainOutH: 'What does a teacher produce in the program?',
    axesH: 'Program axes — every session ends with a ready-made output',
    axesNote: 'The final format of the program (number of sessions, their length, and schedule) is fixed in the custom offer, according to your institute’s needs.',
    formatsH: 'Two ways to run it',
    wsBadge: 'Hands-on workshop · 90 minutes',
    wsH: '90-Minute Practical Workshop',
    wsP: 'An intensive session for your institute team focused on one skill in depth: preparing lessons and building exams with AI from mobile — each teacher applies it to their own real lesson.',
    wsOut: 'What does the teacher leave with? A ready-made presentation they built themselves with AI during the workshop.',
    wsBtn: 'Request a Workshop for Your Team',
    prBadge: 'Qualification program · 4 sessions',
    prH: 'Full Staff Qualification Program',
    prP: 'A step-by-step training track for schools and institutes to build a fully digital teacher: preparation, assessment, interactive slides, and report automation — 4 live sessions, up to 10 teachers per cohort.',
    prOut: 'What does the teacher leave with? Ready-to-use tools from every session, applicable with their students right away, plus session recordings.',
    prBtn: 'Request a Quote for the Program',
    otherH: 'Other programs you can offer through your institute',
    otherSub: 'Delivered under the same agreement — they open your institute to audiences beyond education, without overshadowing the main program.',
    otherBtn: 'Ask About This Program',
    trustH: 'Experience proven by delivery, not words',
    bioH: 'About the trainer',
    bio: 'Nawaf Albosta — applied AI trainer from Syria. He delivers practical training in Arabic, live and online, from a mobile phone, with no technical background needed. He has delivered hands-on workshops for institutes and schools and specialized training at universities, and launched the course “AI for Teachers” (about 5.5 hours, about 12 units, with 4 live follow-up sessions).',
    bioLink: 'Read his full story',
    photo1Cap: 'Digital Teacher workshop — hands-on training for teachers on AI applications in education.',
    photo2Cap: 'Task-automation training at Homs University (2025) — a hands-on session on using automation in daily work.',
    hamaItem: 'Hama University workshop — 29 November 2026: “How to Study with AI” for university students (40–50 students) — direct hands-on application of studying with AI.',
    baH: 'Before & After — A Real Example',
    baNote: '“Before” is what the articles describe a vague request producing; “after” is a real sample from the course — a full Baccalaureate maths training paper prepared by Nawaf Albosta.',
    baBeforeH: 'Before — a vague request',
    baBefore1: '“Prepare a lesson about the water cycle” → usually a generic explanation you cannot use in class.',
    baBefore2: '“Make me an exam” → generic questions that do not fit your class.',
    baAfterH: 'After — a structured request',
    baAfterCap: 'Full training paper — Baccalaureate Maths, prepared by Nawaf Albosta. Suggested time: 120 minutes · Total: 100 marks · 6 questions, each with its marking scale.',
    baAfterLink: 'Read how this exam was built (10 minutes, first draft)',
    baLessonLink: 'Read the lesson-plan prompt method',
    baFolderLink: 'Browse the full maths samples folder',
    howH: 'How cooperation works',
    howNote: 'Suggested steps to start cooperating — not a final contractual commitment. Details are fixed in writing in the agreement before marketing begins.',
    formH: 'Request a Training Partnership Offer',
    formSub: 'Enter your institute’s details and, once the request is saved, you will see a button to send them directly on WhatsApp.',
    formBtn: 'Send the Cooperation Request'
  } : {
    kicker: 'شراكة تدريبية للمعاهد · B2B',
    h1: 'قدّم برامج الذكاء الاصطناعي عبر معهدك بالشراكة مع مدرب متخصص',
    intro: 'برامج تدريبية عملية قابلة للتخصيص للمعلمين والمهنيين، نقدمها بالتعاون مع المعاهد التدريبية، من إعداد المحتوى إلى تنفيذ الجلسات والتطبيقات العملية.',
    cta: 'اطلب عرض شراكة تدريبية',
    pdf: 'تحميل دليل البرامج التدريبية PDF',
    problemH: 'المشكلة التي تواجه المعاهد اليوم',
    problem: 'يقضي المعلمون ساعات أسبوعياً في تحضير الدروس وكتابة الاختبارات وإعداد العروض يدوياً، بينما يستخدم بعضهم الذكاء الاصطناعي بشكل عشوائي يعطي نتائج سطحية لا تناسب المنهج.',
    whyH: 'لماذا تتعاون معنا؟',
    modelsH: 'نماذج التعاون',
    modelsSub: 'اختر النموذج الأقرب لاحتياج معهدك — التفاصيل والأتعاب والمسؤوليات تُحدد في عرض مخصص بعد الاجتماع التعريفي.',
    m1Badge: 'النموذج الرئيسي',
    m1H: 'شراكة لتقديم برامج عبر معهدك',
    m1P: 'يتولى المعهد التسويق والتسجيل والتنظيم وفق الاتفاق، ونتولى نحن تصميم المحتوى وتقديم التدريب عملياً.',
    m1Btn: 'ناقش شراكة تدريبية',
    m2H: 'تدريب معلمي مدرسة أو جهة تعليمية',
    m2P: 'يتعاون المعهد معنا لتنفيذ تدريب لمعلمي مدرسة أو جهة تعليمية، مع تخصيص البرنامج وفق احتياجاتها.',
    m2Btn: 'اطلب برنامجاً للمعلمين',
    m3H: 'تدريب مدربي المعهد وفريقه',
    m3P: 'تدريب المدربين أو الموظفين داخل المعهد، أو فرق الشركات والمؤسسات التي يتعامل معها.',
    m3Btn: 'اطلب تدريباً لفريقك',
    mainBadge: 'البرنامج الرئيسي',
    mainH: 'الذكاء الاصطناعي للمعلمين: من التحضير إلى التقييم',
    mainP: 'برنامج عملي مباشر يعلّم المعلمين توظيف الذكاء الاصطناعي في مهامهم اليومية — من تحضير الدرس إلى بناء الاختبار وتقييمه — بالعربية ومن الهاتف، دون خلفية تقنية.',
    mainAud: 'الفئة المستهدفة: المعلمون والمعلمات · المدربون · المشرفون التربويون · العاملون في التعليم',
    mainOutH: 'ماذا ينجز المعلم في البرنامج؟',
    axesH: 'محاور البرنامج — كل جلسة تنتهي بمخرج جاهز',
    axesNote: 'تُثبَّت الصيغة النهائية للبرنامج (عدد الجلسات ومدتها وجدولها) في العرض المخصص حسب احتياج المعهد.',
    formatsH: 'صيغتا التنفيذ',
    wsBadge: 'ورشة عملية · ٩٠ دقيقة',
    wsH: 'ورشة عملية ٩٠ دقيقة',
    wsP: 'جلسة مكثفة لفريق معهدك تركّز على مهارة واحدة بعمق: تحضير الدروس وبناء الاختبارات بالذكاء الاصطناعي من الهاتف — يطبّقها كل معلّم على درسه الحقيقي.',
    wsOut: 'ماذا يخرج به المعلّم؟ عرض تقديمي جاهز أعدّه بنفسه بالذكاء الاصطناعي خلال الورشة.',
    wsBtn: 'اطلب ورشة لفريقك',
    prBadge: 'برنامج تأهيل · ٤ جلسات',
    prH: 'برنامج تأهيل متكامل للكادر',
    prP: 'مسار تدريبي متدرج للمدارس والمعاهد لبناء معلم رقمي متكامل: التحضير، التقويم، العروض التفاعلية، وأتمتة التقارير — ٤ جلسات مباشرة، حتى ١٠ معلمين في الدفعة.',
    prOut: 'ماذا يخرج به المعلّم؟ أدوات جاهزة للاستخدام من كل جلسة، قابلة للتطبيق مع طلابه مباشرة، مع تسجيلات الجلسات.',
    prBtn: 'اطلب عرض سعر للبرنامج',
    otherH: 'برامج أخرى يمكن تقديمها عبر معهدك',
    otherSub: 'تُقدَّم بالاتفاق نفسه، وتفتح للمعهد جمهوراً خارج التعليم — دون أن تطغى على البرنامج الرئيسي.',
    otherBtn: 'استفسر عن البرنامج',
    trustH: 'خبرة مثبتة بالتنفيذ، لا بالكلام',
    bioH: 'عن المدرب',
    bio: 'نواف البوسطة — مدرب تطبيقات الذكاء الاصطناعي من سوريا. يقدّم تدريباً عملياً بالعربية، مباشرة وعن بُعد، من الهاتف دون خلفية تقنية. قدّم ورشات تطبيقية للمعاهد والمدارس وتدريبات متخصصة في الجامعات، وأطلق كورس «الذكاء الاصطناعي للمعلمين» (نحو 5.5 ساعات ونحو 12 وحدة، مع 4 جلسات مباشرة للمتابعة).',
    bioLink: 'اقرأ قصته كاملة',
    photo1Cap: 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.',
    photo2Cap: 'تدريب أتمتة المهام في جامعة حمص (2025) — تجربة تدريبية على استخدام الأتمتة في العمل اليومي.',
    hamaItem: 'ورشة جامعة حماة — 29 تشرين الثاني 2026: ورشة «كيف تدرس بالذكاء الاصطناعي» لطلاب جامعيين (40–50 طالباً) — تطبيق عملي مباشر على الدراسة بالذكاء الاصطناعي.',
    baH: 'قبل وبعد — مثال حقيقي',
    baNote: '«قبل» كما تصفها المقالات: نتيجة الطلب الغامض. «بعد»: نموذج حقيقي من نماذج الكورس — ورقة امتحان تدريبية كاملة في رياضيات البكالوريا، من إعداد نواف البوسطة.',
    baBeforeH: 'قبل — طلب غامض',
    baBefore1: '«حضّر لي درس عن دورة الماء» ← غالباً يعطيك شرحاً عاماً لا تستخدمه بالصف.',
    baBefore2: '«اعمل لي اختباراً» ← أسئلة عامة لا تصلح لصفّك.',
    baAfterH: 'بعد — طلب محدد بالمواصفات',
    baAfterCap: 'نموذج تدريبي شامل — رياضيات البكالوريا، إعداد: نواف البوسطة. الزمن المقترح: ١٢٠ دقيقة · الدرجة الكلية: ١٠٠ درجة · ٦ أسئلة، لكل سؤال سلّم تصحيح.',
    baAfterLink: 'اقرأ كيف بُني هذا الاختبار (المسودة الأولى في عشر دقائق)',
    baLessonLink: 'اقرأ طريقة برومبت خطة الدرس',
    baFolderLink: 'تصفّح مجلد نماذج الرياضيات كاملاً',
    howH: 'آلية التعاون',
    howNote: 'خطوات مقترحة لبدء التعاون، وليست التزاماً تعاقدياً — تُثبَّت التفاصيل كتابياً في الاتفاق قبل بدء التسويق.',
    formH: 'اطلب عرض شراكة تدريبية',
    formSub: 'أدخل بيانات جهتك، وبعد حفظ الطلب سيظهر لك زر إرسال التفاصيل مباشرة إلى واتساب.',
    formBtn: 'إرسال طلب التعاون'
  };
  const wsList = isEn ? ['Hands-on practice on your institute’s real lessons', 'Ready-to-use prompt pack for teachers', 'One week of follow-up after the workshop']
    : ['تطبيق مباشر على دروس معهدك الفعلية', 'حقيبة برومبتات جاهزة للمعلمين', 'متابعة لمدة أسبوع بعد الورشة'];
  const prList = isEn ? ['4 hands-on training sessions tailored to your curriculum', 'Templates and exams library for your institute', 'Direct support and review of teachers’ outputs']
    : ['4 جلسات تدريبية وتطبيقية مخصصة للمنهج', 'مكتبة قوالب واختبارات خاصة بالمعهد', 'دعم مباشر وتقييم مخرجات المعلمين'];
  const whyList = isEn ? [
    { t: 'Ready programs for your catalog', p: 'Complete, tried-and-tested programs — axes, applications, and templates — that you add to your offerings without building anything from scratch.' },
    { t: 'No content-building burden', p: 'You do not carry the cost of preparing a new program or searching for a trainer: the content and the delivery come ready.' },
    { t: 'Customized to your audience', p: 'Examples and applications use your institute’s curricula and materials — not generic examples far from the classroom or the workplace.' },
    { t: 'Tangible outcomes for every trainee', p: 'Every session ends with a ready-made item the trainee uses at work right away: a lesson plan, a presentation, a printable exam.' },
    { t: 'Flexible duration and schedule', p: 'Delivery formats adapt to your institute’s timetables and group size, and are fixed in the custom offer.' }
  ] : [
    { t: 'برامج جاهزة لعروضك', p: 'برامج كاملة ومجرّبة بمحاورها وتطبيقاتها وقوالبها، تضيفها إلى عروض معهدك دون بناء أي شيء من الصفر.' },
    { t: 'دون عبء بناء المحتوى', p: 'لا تتحمل كلفة إعداد برنامج جديد أو البحث عن مدرب: المحتوى والتقديم يصلان جاهزين.' },
    { t: 'تخصيص على جمهورك', p: 'أمثلة وتطبيقات على مناهج المعهد ومواده، لا أمثلة عامة بعيدة عن الصف أو العمل.' },
    { t: 'مخرجات ملموسة لكل متدرب', p: 'كل جلسة تنتهي بمادة جاهزة يستخدمها المتدرب في عمله مباشرة: خطة درس، عرض تقديمي، اختبار جاهز للطباعة.' },
    { t: 'مرونة في المدة والجدولة', p: 'صيغ تنفيذ مرنة تناسب جداول المعهد وحجم المجموعة، وتُثبَّت في العرض المخصص.' }
  ];
  const outcomesList = isEn ? [
    'Preparing organized lesson plans and teaching preparation.',
    'Creating educational presentations and interactive activities.',
    'Designing balanced exams and worksheets.',
    'Producing teaching materials with AI.',
    'Using the tools responsibly and verifying outputs before using them.'
  ] : [
    'إعداد خطط دروس وتحضير تعليمي منظم.',
    'إنشاء عروض تعليمية وأنشطة تفاعلية.',
    'تصميم اختبارات وأوراق عمل متوازنة.',
    'إنتاج مواد تعليمية باستخدام الذكاء الاصطناعي.',
    'توظيف الأدوات بصورة مسؤولة والتحقق من المخرجات قبل استخدامها.'
  ];
  const axesList = isEn ? [
    { n: '1', t: 'Smart preparation', p: 'Organized lesson plans in minutes; writing objectives and activities. Application: a complete lesson plan for the teacher’s own subject.', out: 'Ready lesson plan + reusable preparation template' },
    { n: '2', t: 'Presentations & activities', p: 'Building a teaching presentation from the lesson text; interactive classroom activities. Application: the full lesson presentation.', out: 'Classroom-ready presentation' },
    { n: '3', t: 'Assessment', p: 'Balanced exams with graded levels and a separate answer key; worksheets. Application: an exam for the teacher’s own subject.', out: 'Printable exam' },
    { n: '4', t: 'Responsible use', p: 'Verifying the accuracy of outputs and reviewing them; building a personal prompt library. Application: the teacher’s complete pack.', out: 'Ready-to-use materials pack for daily work' }
  ] : [
    { n: '١', t: 'التحضير الذكي', p: 'خطط دروس منظمة في دقائق؛ صياغة الأهداف والأنشطة. التطبيق: خطة درس كاملة لمادة المعلم.', out: 'خطة درس جاهزة + قالب تحضير قابل لإعادة الاستخدام' },
    { n: '٢', t: 'العروض والأنشطة', p: 'بناء عرض تعليمي من نص الدرس؛ أنشطة صفية تفاعلية. التطبيق: عرض الدرس كاملاً.', out: 'عرض تقديمي جاهز للصف' },
    { n: '٣', t: 'التقويم', p: 'اختبارات متوازنة بمستويات متدرجة ومفتاح إجابة منفصل؛ أوراق عمل. التطبيق: اختبار لمادة المعلم.', out: 'اختبار جاهز للطباعة' },
    { n: '٤', t: 'الاستخدام المسؤول', p: 'التحقق من دقة المخرجات ومراجعتها؛ بناء مكتبة أوامر شخصية. التطبيق: حقيبة المعلم الكاملة.', out: 'حقيبة مواد جاهزة للاستخدام اليومي' }
  ];
  const otherList = isEn ? [
    { name: 'AI at Work & Productivity', aud: 'Employees and work teams.', ben: 'A ready work report, professional message templates, and a weekly task system that cut repetitive tasks.', prog: 'الذكاء الاصطناعي في بيئة العمل' },
    { name: 'AI for Marketing & Content Creation', aud: 'Marketers, content creators, and store owners.', ben: 'A monthly content plan, a ready advertising campaign, and a video produced by the trainee.', prog: 'الذكاء الاصطناعي للتسويق وصناعة المحتوى' },
    { name: 'AI for Entrepreneurs', aud: 'Entrepreneurs and project owners.', ben: 'A ready service offer, a simplified launch plan, and a pricing model.', prog: 'الذكاء الاصطناعي لرواد الأعمال' },
    { name: 'Business Automation with AI', aud: 'Companies, institutions, and operations teams.', ben: 'A working automation flow that connects forms to records, alerts, and reports.', prog: 'أتمتة الأعمال بالذكاء الاصطناعي' }
  ] : [
    { name: 'الذكاء الاصطناعي في بيئة العمل', aud: 'الموظفون وفرق العمل.', ben: 'تقرير عمل جاهز ونماذج رسائل مهنية ونظام مهام أسبوعي يختصر المهام المتكررة.', prog: 'الذكاء الاصطناعي في بيئة العمل' },
    { name: 'الذكاء الاصطناعي للتسويق وصناعة المحتوى', aud: 'المسوّقون وصناع المحتوى وأصحاب المتاجر.', ben: 'خطة محتوى شهرية وحملة إعلانية جاهزة وفيديو من إنتاج المتدرب.', prog: 'الذكاء الاصطناعي للتسويق وصناعة المحتوى' },
    { name: 'الذكاء الاصطناعي لرواد الأعمال', aud: 'رواد الأعمال وأصحاب المشاريع.', ben: 'عرض خدمة جاهز وخطة إطلاق مبسطة ونموذج تسعير.', prog: 'الذكاء الاصطناعي لرواد الأعمال' },
    { name: 'أتمتة الأعمال بالذكاء الاصطناعي', aud: 'الشركات والمؤسسات والفرق التشغيلية.', ben: 'مسار أتمتة يعمل فعلياً يربط النماذج بالسجلات والتنبيهات والتقارير.', prog: 'أتمتة الأعمال بالذكاء الاصطناعي' }
  ];
  const stepsList = isEn ? [
    { n: '1', t: 'Send a cooperation request', p: 'Fill in the form below with your institute’s details and the program that interests you.' },
    { n: '2', t: 'Short introductory meeting', p: 'We learn about your institute’s needs, audience, and timetables, and identify the most suitable program — with no obligation.' },
    { n: '3', t: 'Custom training proposal', p: 'We set the program, duration, group size, and customization, and send an offer covering fees and responsibilities.' },
    { n: '4', t: 'Agreement', p: 'We fix the program, duration, fees, and responsibilities in writing before marketing begins.' },
    { n: '5', t: 'Delivery & evaluation', p: 'Your institute markets, registers, and organizes; we design the content and deliver the training — then we review the trainees’ outputs together.' }
  ] : [
    { n: '١', t: 'أرسل طلب تعاون', p: 'عبّئ النموذج أدناه ببيانات المعهد والبرنامج الذي يهمك.' },
    { n: '٢', t: 'اجتماع تعريفي قصير', p: 'نتعرف على احتياج المعهد وجمهوره وجداوله، ونحدد البرنامج الأنسب — دون التزام.' },
    { n: '٣', t: 'عرض تدريبي مخصص', p: 'نحدد البرنامج والمدة وحجم المجموعة والتخصيص، ونرسل عرضاً يشمل الأتعاب والمسؤوليات.' },
    { n: '٤', t: 'الاتفاق', p: 'نثبّت البرنامج والمدة والأتعاب والمسؤوليات كتابياً قبل بدء التسويق.' },
    { n: '٥', t: 'التنفيذ والتقييم', p: 'المعهد يسوّق ويسجّل وينظّم؛ ونحن نصمم المحتوى ونقدّم التدريب، ثم نراجع مخرجات المتدربين معاً.' }
  ];
  const body = `
  <div class="page-intro">
    <span class="kicker">${escape(T.kicker)}</span>
    <h1>${escape(T.h1)}</h1>
    <p>${escape(T.intro)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;">
      <a class="button" href="#b2b-form" onclick="setB2BRequest('شراكة لتقديم برامج عبر المعهد','ورشة عملية ٩٠ دقيقة')">${escape(T.cta)}</a>
      <a class="button secondary" href="${escape(pdfUrl)}" target="_blank" rel="noopener">${escape(T.pdf)}</a>
    </div>
  </div>

  <article style="margin-bottom:24px;">
    <h2>${escape(T.problemH)}</h2>
    <p>${escape(T.problem)}</p>
  </article>

  <section id="why" style="margin-bottom:24px;">
    <h2>${escape(T.whyH)}</h2>
    <div class="cards-grid">
      ${whyList.map(x => `<article><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
  </section>

  <section id="models" style="margin-bottom:24px;">
    <h2>${escape(T.modelsH)}</h2>
    <p style="color:var(--muted);">${escape(T.modelsSub)}</p>
    <div class="cards-grid">
      <article style="border:2px solid var(--red);">
        <div>
          <span class="badge">${escape(T.m1Badge)}</span>
          <h3>${escape(T.m1H)}</h3>
          <p>${escape(T.m1P)}</p>
        </div>
        <a class="button" href="#b2b-form" onclick="setB2BRequest('شراكة لتقديم برامج عبر المعهد','ورشة عملية ٩٠ دقيقة')">${escape(T.m1Btn)}</a>
      </article>
      <article>
        <div>
          <h3>${escape(T.m2H)}</h3>
          <p>${escape(T.m2P)}</p>
        </div>
        <a class="button secondary" href="#b2b-form" onclick="setB2BRequest('تدريب معلمي مدرسة أو جهة تعليمية','برنامج تأهيل الكادر ٤ جلسات')">${escape(T.m2Btn)}</a>
      </article>
      <article>
        <div>
          <h3>${escape(T.m3H)}</h3>
          <p>${escape(T.m3P)}</p>
        </div>
        <a class="button secondary" href="#b2b-form" onclick="setB2BRequest('تدريب مدربي المعهد وفريقه','برنامج تأهيل الكادر ٤ جلسات')">${escape(T.m3Btn)}</a>
      </article>
    </div>
  </section>

  <section id="main-program" style="margin-bottom:24px;">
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
    <h3 style="margin-top:20px;">${escape(T.formatsH)}</h3>
    <div class="cards-grid">
      <article>
        <div>
          <span class="badge">${escape(T.wsBadge)}</span>
          <h3>${escape(T.wsH)}</h3>
          <p>${escape(T.wsP)}</p>
          <ul class="check-list">
            ${wsList.map(x => `<li>${escape(x)}</li>`).join('')}
          </ul>
          <p><b>${escape(T.wsOut)}</b></p>
        </div>
        <a class="button secondary" href="#b2b-form" onclick="setB2BRequest('شراكة لتقديم برامج عبر المعهد','ورشة عملية ٩٠ دقيقة')">${escape(T.wsBtn)}</a>
      </article>
      <article>
        <div>
          <span class="badge">${escape(T.prBadge)}</span>
          <h3>${escape(T.prH)}</h3>
          <p>${escape(T.prP)}</p>
          <ul class="check-list">
            ${prList.map(x => `<li>${escape(x)}</li>`).join('')}
          </ul>
          <p><b>${escape(T.prOut)}</b></p>
        </div>
        <a class="button" href="#b2b-form" onclick="setB2BRequest('شراكة لتقديم برامج عبر المعهد','برنامج تأهيل الكادر ٤ جلسات')">${escape(T.prBtn)}</a>
      </article>
    </div>
  </section>

  <section id="other-programs" style="margin-bottom:24px;">
    <h2>${escape(T.otherH)}</h2>
    <p style="color:var(--muted);">${escape(T.otherSub)}</p>
    <div class="cards-grid">
      ${otherList.map(x => `<article><div><h3 style="font-size:1.05rem;">${escape(x.name)}</h3><p><b>${escape(x.aud)}</b></p><p style="margin:0;">${escape(x.ben)}</p></div><a class="button secondary" href="#b2b-form" onclick="setB2BRequest('شراكة لتقديم برامج عبر المعهد','${x.prog}')">${escape(T.otherBtn)}</a></article>`).join('')}
    </div>
  </section>

  <section id="trust" style="margin-bottom:24px;">
    <h2>${escape(T.trustH)}</h2>
    <article>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;">
        <img src="/assets/nawaf-portrait.webp" alt="${escape(isEn ? 'Nawaf Albosta — applied AI trainer' : 'نواف البوسطة — مدرب تطبيقات الذكاء الاصطناعي')}" width="120" height="120" style="width:120px;height:120px;border-radius:16px;object-fit:cover;border:1px solid var(--line);" loading="lazy">
        <div style="flex:1;min-width:220px;">
          <h3 style="margin-top:0;">${escape(T.bioH)}</h3>
          <p style="margin-bottom:10px;">${escape(T.bio)}</p>
          <p style="margin:0;"><a href="${isEn ? '/en/about' : '/about'}">${escape(T.bioLink)} ${isEn ? '→' : '←'}</a></p>
        </div>
      </div>
    </article>
    <div class="cards-grid" style="margin-top:16px;">
      <article>
        <img src="/assets/digital-teacher-01.png" alt="${escape(isEn ? 'Digital Teacher workshop — hands-on training for teachers on AI applications in education' : 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم')}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy">
        <p style="margin:12px 0 0;">${escape(T.photo1Cap)}</p>
      </article>
      <article>
        <img src="/assets/agri-automation-01.png" alt="${escape(isEn ? 'Task-automation training at Homs University (2025)' : 'تدريب أتمتة المهام في جامعة حمص (2025)')}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy">
        <p style="margin:12px 0 0;">${escape(T.photo2Cap)}</p>
      </article>
    </div>
    <p style="margin-top:14px;">${escape(T.hamaItem)}</p>
  </section>

  <section style="margin-bottom:24px;">
    <h2>${escape(T.baH)}</h2>
    <p style="color:var(--muted);margin-bottom:14px;">${escape(T.baNote)}</p>
    <div class="cards-grid">
      <article>
        <h3>${escape(T.baBeforeH)}</h3>
        <p>${escape(T.baBefore1)}</p>
        <p style="margin:0;">${escape(T.baBefore2)}</p>
      </article>
      <article>
        <h3>${escape(T.baAfterH)}</h3>
        <p style="margin:0 0 12px;">${escape(T.baAfterCap)}</p>
        <a href="https://drive.google.com/drive/folders/1tgdM54omePUYnnI8X8iHyBLHICfWbWKl" target="_blank" rel="noopener"><img src="https://course.manasadigital.com/samples/subjects/math-exam.webp" alt="${escape(isEn ? 'Full Baccalaureate maths training paper prepared by Nawaf Albosta — 120 minutes, 100 marks, 6 questions with marking scales' : 'نموذج تدريبي شامل — رياضيات البكالوريا، إعداد نواف البوسطة — ١٢٠ دقيقة، ١٠٠ درجة، ٦ أسئلة مع سلّم تصحيح')}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy"></a>
      </article>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
      <a class="button secondary" href="/blog/ai-printable-exams">${escape(T.baAfterLink)}</a>
      <a class="button secondary" href="/blog/ai-lesson-plan">${escape(T.baLessonLink)}</a>
      <a class="button secondary" href="https://drive.google.com/drive/folders/1tgdM54omePUYnnI8X8iHyBLHICfWbWKl" target="_blank" rel="noopener">${escape(T.baFolderLink)}</a>
    </div>
  </section>

  <section id="how" style="margin-bottom:24px;">
    <h2>${escape(T.howH)}</h2>
    <p style="color:var(--muted);">${escape(T.howNote)}</p>
    <div class="cards-grid">
      ${stepsList.map(x => `<article><span class="badge">${escape(x.n)}</span><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
  </section>

  ${renderB2BForm('ورشة عملية ٩٠ دقيقة', T.formH, T.formSub, T.formBtn, lang, INSTITUTE_SERVICES, { cooperation: INSTITUTE_COOPERATION, defaultCooperation: INSTITUTE_COOPERATION[0] })}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: lang === 'en' ? 'Training Partnerships for Institutes — AI Programs for Teachers' : 'شراكة تدريبية للمعاهد — برامج الذكاء الاصطناعي للمعلمين',
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
    areaServed: lang === 'en' ? 'Saudi Arabia, the Gulf, Syria and the Middle East' : 'المملكة العربية السعودية ودول الخليج وسوريا والشرق الأوسط',
    audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
    description: lang === 'en' ? 'Practical AI programs for teachers and professionals, delivered in partnership with training institutes in Saudi Arabia and the Gulf — from content design to live delivery.' : 'برامج ذكاء اصطناعي عملية للمعلمين والمهنيين نقدّمها بالشراكة مع المعاهد التدريبية في السعودية والخليج — من إعداد المحتوى إلى التنفيذ والتطبيق العملي.',
    url: `${origin}/institutes`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lang === 'en' ? 'AI training programs for institutes' : 'برامج الذكاء الاصطناعي للمعاهد',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'en' ? 'AI for Teachers: From Preparation to Assessment' : 'الذكاء الاصطناعي للمعلمين: من التحضير إلى التقييم' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'en' ? 'AI at Work & Productivity' : 'الذكاء الاصطناعي في بيئة العمل' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'en' ? 'AI for Marketing & Content Creation' : 'الذكاء الاصطناعي للتسويق وصناعة المحتوى' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'en' ? 'AI for Entrepreneurs' : 'الذكاء الاصطناعي لرواد الأعمال' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'en' ? 'Business Automation with AI' : 'أتمتة الأعمال بالذكاء الاصطناعي' } }
      ]
    }
  };
  return page(lang === 'en' ? 'Training Partnerships for Institutes — AI Programs for Teachers' : 'شراكة تدريبية للمعاهد — برامج الذكاء الاصطناعي للمعلمين', lang === 'en' ? 'Practical AI programs for teachers and professionals, delivered in partnership with training institutes in Saudi Arabia and the Gulf — from content design to live delivery.' : 'برامج ذكاء اصطناعي عملية للمعلمين والمهنيين نقدّمها بالشراكة مع المعاهد التدريبية في السعودية والخليج — من إعداد المحتوى إلى التنفيذ والتطبيق العملي.', lang === 'en' ? '/en/institutes' : '/institutes', body, schema, true, '', lang);
}

function renderCompaniesPage(b2bConfig = {}, lang = 'ar') {
  const isEn = lang === 'en';
  const rawStudies = Array.isArray(b2bConfig.case_studies) ? b2bConfig.case_studies : [];
  // Supabase case studies are stored in Arabic only (no _en fields yet).
  // On EN pages show only studies that carry English fields; otherwise show
  // the single translated fallback example — never Arabic body text on EN.
  const enStudies = rawStudies
    .filter(s => s && s.title_en && s.before_en && s.after_en)
    .map(s => ({ title: s.title_en, before: s.before_en, after: s.after_en }));
  const fallbackStudy = isEn
    ? { title: 'Automating Recurring Tasks & Reports', before: 'Weekly hours spent on manual reports.', after: 'Reports ready in minutes, with consistent quality.' }
    : { title: 'أتمتة المهام والتقارير الدورية', before: 'ساعات أسبوعية في إعداد التقارير اليدوية.', after: 'تقارير جاهزة خلال دقائق مع توحيد الجودة.' };
  const studies = isEn
    ? (enStudies.length ? enStudies : [fallbackStudy])
    : (rawStudies.length ? rawStudies : [fallbackStudy]);
  const T = isEn ? {
    kicker: 'Business & Automation · B2B',
    h1: 'Team AI Training & Workflow Automation',
    intro: 'We raise the productivity of marketing, sales, and operations teams with practical tailored training, and we build automation systems that save time and stop opportunities from slipping away.',
    cta: 'Book a Free Diagnostic Session',
    s1Badge: 'Service 1',
    s1H: 'Train Your Team to Use AI',
    s1P: 'Practical workshops and training for company employees on using AI for writing proposals, replies, marketing, and data analysis.',
    s1Ex: 'Illustrative example: training the team to draft a report with AI that the employee reviews and approves — instead of writing it from scratch.',
    s1Out: 'Outcome: an employee who knows when to use AI and how to review its output before approving it.',
    s1Btn: 'Request Training for Your Team',
    s2Badge: 'Service 2',
    s2H: 'Automate a Repetitive Task',
    s2P: 'Connecting website forms, databases, email, instant alerts, and customer management (CRM) so they run automatically with no manual work.',
    s2Ex: 'Illustrative example: a customer-request form on the website linked to a record and an instant team alert — instead of lost requests and slow manual replies.',
    s2Out: 'Outcome: every request is logged and its alert reaches the team immediately.',
    s2Btn: 'Request Automation for Your Company',
    exH: 'Before & After — Illustrative Examples',
    exNote: 'The examples below illustrate what a solution looks like; they are not documented client results.',
    waBtn: 'Ask About Automation on WhatsApp',
    waText: 'Hi Nawaf, I have a repetitive task I would like to automate.',
    formH: 'Book a Free Diagnostic Session for Your Company',
    formSub: 'Share your team details and we’ll identify the top 3 tasks that can be automated or sped up right away.',
    formBtn: 'Book a Free Diagnostic Session'
  } : {
    kicker: 'حلول الشركات والأتمتة · B2B',
    h1: 'تدريب فرق العمل وأتمتة المهام المتكررة',
    intro: 'نرفع إنتاجية فرق التسويق والمبيعات والإدارة بتدريب عملي مخصص، ونبني أنظمة أتمتة تختصر الوقت وتمنع ضياع الفرص.',
    cta: 'احجز جلسة تشخيص مجانية',
    s1Badge: 'الخدمة ١',
    s1H: 'تدريب فريقك على استخدام الذكاء الاصطناعي',
    s1P: 'ورشات وتدريب عملي لموظفي الشركة على استخدام الذكاء الاصطناعي في كتابة العروض، الردود، التسويق، وتحليل البيانات.',
    s1Ex: 'مثال توضيحي: تدريب الفريق على إعداد مسودة تقرير بالذكاء الاصطناعي يراجعها الموظف ويعتمدها — بدل كتابته من الصفر.',
    s1Out: 'المخرج: موظف يعرف متى يستخدم الذكاء الاصطناعي وكيف يراجع ناتجه قبل اعتماده.',
    s1Btn: 'اطلب تدريب فريقك',
    s2Badge: 'الخدمة ٢',
    s2H: 'أتمتة مهمة متكررة',
    s2P: 'ربط نماذج الموقع وقواعد البيانات والإيميل والتنبيهات الفورية وإدارة العملاء (CRM) لتعمل تلقائياً دون تدخل يدوي.',
    s2Ex: 'مثال توضيحي: نموذج طلبات العملاء على الموقع يرتبط بسجل وتنبيه فوري للفريق — بدل ضياع الطلبات وتأخر الردود.',
    s2Out: 'المخرج: كل طلب يُسجَّل ويصل تنبيهه للفريق فوراً.',
    s2Btn: 'اطلب أتمتة لشركتك',
    exH: 'أمثلة قبل وبعد — أمثلة توضيحية',
    exNote: 'الأمثلة أدناه توضيحية لشكل الحل، وليست نتائج عملاء موثقة.',
    waBtn: 'اسأل عن الأتمتة واتساب',
    waText: 'مرحباً نواف، عندي مهمة متكررة أريد أتمتتها.',
    formH: 'احجز جلسة تشخيص مجانية لشركتك',
    formSub: 'شاركنا تفاصيل فريقك وسنحدد لك أكثر 3 مهام يمكن أتمتتها أو تسريعها فوراً.',
    formBtn: 'احجز جلسة تشخيص مجانية'
  };
  const body = `
  <div class="page-intro">
    <span class="kicker">${escape(T.kicker)}</span>
    <h1>${escape(T.h1)}</h1>
    <p>${escape(T.intro)}</p>
    <a class="button" href="#b2b-form">${escape(T.cta)}</a>
  </div>

  <div class="cards-grid" style="margin-bottom:24px;">
    <article>
      <div>
        <span class="badge">${escape(T.s1Badge)}</span>
        <h3>${escape(T.s1H)}</h3>
        <p>${escape(T.s1P)}</p>
        <p>${escape(T.s1Ex)}</p>
        <p><b>${escape(T.s1Out)}</b></p>
      </div>
      <a class="button secondary" href="#b2b-form" onclick="document.getElementById('b2bService').value='تدريب شركة'">${escape(T.s1Btn)}</a>
    </article>

    <article>
      <div>
        <span class="badge">${escape(T.s2Badge)}</span>
        <h3>${escape(T.s2H)}</h3>
        <p>${escape(T.s2P)}</p>
        <p>${escape(T.s2Ex)}</p>
        <p><b>${escape(T.s2Out)}</b></p>
      </div>
      <a class="button" href="#b2b-form" onclick="document.getElementById('b2bService').value='أتمتة'">${escape(T.s2Btn)}</a>
    </article>
  </div>

  <section style="margin-bottom:24px;">
    <h2>${escape(T.exH)}</h2>
    <p style="color:var(--muted);margin-bottom:14px;">${escape(T.exNote)}</p>
    <div class="cards-grid">
      ${studies.map(s => `<article>
        <h3>${escape(s.title)}</h3>
        <p><b style="color:var(--faint);">${isEn ? 'Before:' : 'قبل:'}</b> ${escape(s.before)}</p>
        <p style="margin:0;"><b style="color:var(--red-deep);">${isEn ? 'After:' : 'بعد:'}</b> ${escape(s.after)}</p>
      </article>`).join('')}
    </div>
    <div style="margin-top:16px;">
      <a class="button" href="https://wa.me/963985323170?text=${encodeURIComponent(T.waText)}" target="_blank" rel="noopener">${escape(T.waBtn)}</a>
    </div>
  </section>

  ${renderB2BForm('أتمتة', T.formH, T.formSub, T.formBtn, lang)}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: isEn ? 'Team AI Training & Workflow Automation for Companies' : 'تدريب فرق الشركات وأتمتة الأعمال بالذكاء الاصطناعي',
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
    description: isEn ? 'Team AI training and workflow automation for businesses.' : 'تدريب فرق العمل وبناء أنظمة أتمتة المهام المتكررة للشركات.',
    url: `${origin}/companies`
  };
  return page(lang === 'en' ? 'For Companies & Automation — Team AI Training' : 'للشركات والأتمتة — تدريب الفرق وأتمتة المهام', lang === 'en' ? 'Team AI training and workflow automation for businesses.' : 'تدريب فرق العمل وأتمتة المهام المتكررة بالذكاء الاصطناعي.', lang === 'en' ? '/en/companies' : '/companies', body, schema, true, '', lang);
}

module.exports = { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderInstitutesPage, renderCompaniesPage };
