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
    cta: 'Discuss a Training Partnership',
    pdf: 'Download the Partnership Guide',
    problemH: 'The problem institutes face today',
    problem: 'Teachers spend hours every week preparing lessons, writing exams, and building slides by hand, while some use AI randomly and get shallow results that don’t fit the curriculum.',
    whyH: 'Why partner with us?',
    whyNote: 'No revenue guarantee: the outcome depends on the institute’s outreach and enrolment.',
    modelsH: 'Cohort options',
    modelsSub: 'One program, three ways to form the cohort — choose what fits your institute. Details are fixed in the agreement.',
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
    mainP: 'A practical live program that teaches teachers to use AI in their daily tasks — from preparing a lesson to building and grading an exam — in Arabic, with no technical background. Some tasks need a computer.',
    mainAud: 'Who it is for: teachers · trainers · educational supervisors · education professionals',
    factsH: 'Program at a glance',
    mainOutH: 'What does a teacher produce in the program?',
    axesH: 'Program content — six sessions, every session ends with a ready output',
    axesNote: 'Structure and duration are proposed; the final format is fixed in the agreement, according to your institute’s needs and timetables.',
    rolesH: 'Partnership roles',
    rolesNote: 'Details are fixed in a private agreement before marketing begins. We discuss cooperation with institutes in Saudi Arabia, Kuwait, and Bahrain — as discussion markets, without claiming proven accreditation in any of them.',
    roleInstH: 'The institute',
    roleInstP: 'Marketing, recruitment, registration, collection, and organization.',
    roleTrH: 'The trainer',
    roleTrP: 'Preparation, training, assessment, and follow-up.',
    trustH: 'Experience proven by delivery, not words',
    bioH: 'About the trainer',
    bio: 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer from Syria, working in AI since 2023, and a computer engineering student at the National Private University (fourth year, in progress). He has trained 800+ trainees across about 90 courses and 130 workshops: at Hama and Homs Universities with the National Union of Syrian Students, the ICT Incubator in Homs, Sawaed Center, the First Opportunity Project in Latakia, Khibra Training Company, and Syrian government teams. He launched the course “AI for Teachers” (about 5.5 hours, about 12 units, with live follow-up sessions). Practical training in Arabic, live and online — some tasks need a computer.',
    bioLink: 'Read his full story',
    photo1Cap: 'Digital Teacher workshop — hands-on training for teachers on AI applications in education.',
    photo2Cap: 'Agricultural task-automation workshop — ICT Incubator, Homs, 6 July 2025.',
    hamaItem: 'Hama University workshop — 29 November 2026: “How to Study with AI” for university students (40–50 students) — direct hands-on application of studying with AI.',
    baH: 'A Practical Example',
    baNote: 'A real sample from the course — a full Baccalaureate maths training paper prepared by Nawaf Albosta.',
    baExH: 'Training paper — Baccalaureate Maths',
    baExCap: 'Full training paper — Baccalaureate Maths, prepared by Nawaf Albosta. Suggested time: 120 minutes · 6 questions, each with its marking scale.',
    baAfterLink: 'Read how this exam was built (10 minutes, first draft)',
    baLessonLink: 'Read the lesson-plan prompt method',
    baFolderLink: 'Browse the full maths samples folder',
    howH: 'How cooperation works',
    howNote: 'Suggested steps to start cooperating — not a final contractual commitment. Details are fixed in writing in the agreement before marketing begins.',
    formH: 'Request a Training Partnership Offer',
    formSub: 'Enter your institute’s details and, once the request is saved, you will see a button to send them directly on WhatsApp.',
    formBtn: 'Send the Cooperation Request',
    galleryH: 'Samples of Teachers’ Work',
    galleryIntro: 'Samples from the AI for Teachers program in Syria — showing how a school subject becomes a practical visual experience.',
    galleryNote: 'These are teaching samples from the Syrian context; applications and examples can be customized to your institute’s curricula and teachers’ needs.',
    galleryView: 'View the original sample',
    custH: 'Customization',
    custIntro: 'One framework, with examples adapted to the institute’s curricula — without claiming proven expertise in every Gulf curriculum.',
    impactH: 'Measuring Impact',
    impactIntro: 'We track progress by comparing before-and-after performance, judged on scientific accuracy, educational fit, information safety, and applicability. We publish no assumed improvement or time-saving percentages as real results.',
    sciH: 'Scientific Participation',
    sciForumH: 'Scientific Forum 2026 — Northern Border University, Saudi Arabia',
    sciForumP: 'Team member of the “Smart Rescuer Ring — Pulse Ring” project, with a certificate of appreciation for the participation, issued by the University Agency for Graduate Studies and Scientific Research. Team members: Malak Allah Ali Alsadi, Nawaf Ahmed Albostaa, and Mazen Esam Abd Albr. A group innovation project that uses AI and wearables to monitor vital signs, alert to health risks, and support emergency response. Presented as an innovation participation; the presentation makes no claim of proven medical effectiveness.',
    sciForumCap: 'Scientific Forum 2026 board: the project name and the three team members.',
    sciPulseCap: 'Pulse Ring project display board at the Scientific Forum 2026 (documentary photo of the display; the board text was prepared by the team and is not adopted as fact on this site).',
    sciRobotH: 'Rehabilitation Robotics and Motion Analysis Workshop — 14 June 2026',
    sciRobotP: 'Attendance certificate for the workshop “Rehabilitation Robotics and Motion Analysis: AI-Driven Approaches for Health & Pilgrimage Assistance” — King Salman Center for Disability Research, part of the training program accompanying the AI Hackathon for Persons with Disabilities.',
    dlH: 'Downloads',
    dlCv: 'Download CV (PDF)',
    dlPortfolio: 'Download Portfolio (PDF)',
    dlGuide: 'Download Partnership Guide (PDF)',
    faqH: 'Frequently Asked Questions',
  } : {
    kicker: 'شراكة تدريبية للمعاهد · B2B',
    h1: 'قدّم برنامج الذكاء الاصطناعي للمعلمين عبر معهدك',
    intro: 'شراكة تدريبية تطبيقية لتطوير مهارات معلمي معهدك واستقطاب معلمين من خارجه، ضمن برنامج عربي مباشر يساعدهم على إعداد حقيبة تعليمية من موادهم الدراسية.',
    cta: 'ناقش شراكة تدريبية',
    pdf: 'تحميل دليل الشراكة',
    problemH: 'المشكلة التي تواجه المعاهد اليوم',
    problem: 'يقضي المعلمون ساعات أسبوعياً في تحضير الدروس وكتابة الاختبارات وإعداد العروض يدوياً، بينما يستخدم بعضهم الذكاء الاصطناعي بشكل عشوائي يعطي نتائج سطحية لا تناسب المنهج.',
    whyH: 'لماذا الشراكة؟',
    whyNote: 'لا ضمان إيراد: النتيجة تعتمد على استقطاب المعهد والتسجيل.',
    modelsH: 'خيارات الدفعة',
    modelsSub: 'برنامج واحد، وثلاثة خيارات لتشكيل الدفعة — اختر ما يناسب معهدك، وتُحدَّد التفاصيل في الاتفاق.',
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
    mainP: 'برنامج عملي مباشر يعلّم المعلمين توظيف الذكاء الاصطناعي في مهامهم اليومية — من تحضير الدرس إلى بناء الاختبار وتقييمه — بالعربية، دون خلفية تقنية. بعض المهام تحتاج حاسوباً.',
    mainAud: 'الفئة المستهدفة: المعلمون والمعلمات · المدربون · المشرفون التربويون · العاملون في التعليم',
    factsH: 'البرنامج باختصار',
    mainOutH: 'ماذا ينجز المعلم في البرنامج؟',
    axesH: 'محتوى البرنامج — ست جلسات، كل جلسة تنتهي بمخرج جاهز',
    axesNote: 'الهيكل والمدة مقترحان، وتُثبَّت الصيغة النهائية في الاتفاق حسب احتياج المعهد وجداوله.',
    rolesH: 'أدوار الشراكة',
    rolesNote: 'تُحدَّد التفاصيل في اتفاق خاص قبل بدء التسويق. نناقش التعاون مع المعاهد في السعودية والكويت والبحرين — كأسواق نقاش، دون ادعاء اعتماد مثبَت في أي منها.',
    roleInstH: 'المعهد',
    roleInstP: 'التسويق والاستقطاب والتسجيل والتحصيل والتنظيم.',
    roleTrH: 'المدرب',
    roleTrP: 'الإعداد والتدريب والتقييم والمتابعة.',
    trustH: 'خبرة مثبتة بالتنفيذ، لا بالكلام',
    bioH: 'عن المدرب',
    bio: 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا، متخصص في الذكاء الاصطناعي منذ 2023، وطالب هندسة معلوماتية — الجامعة الوطنية الخاصة، السنة الرابعة (قيد الدراسة). درّب +800 متدرب ومتدربة في 90 دورة و130 ورشة تقريباً: في جامعتي حماة وحمص بالتعاون مع الاتحاد الوطني لطلبة سوريا، وفي حاضنة تقانة المعلومات والاتصالات في حمص، ومركز سواعد، ومشروع فرصة الأولى في اللاذقية، وشركة خبرة للتدريب، وكوادر حكومية سورية. أطلق كورس «الذكاء الاصطناعي للمعلمين» (نحو 5.5 ساعات ونحو 12 وحدة، مع جلسات مباشرة للمتابعة والتطبيق). تدريب عملي بالعربية، مباشر وعن بُعد — بعض المهام تحتاج حاسوباً.',
    bioLink: 'اقرأ قصته كاملة',
    photo1Cap: 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.',
    photo2Cap: 'ورشة أتمتة المهام الزراعية — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.',
    hamaItem: 'ورشة جامعة حماة — 29 تشرين الثاني 2026: ورشة «كيف تدرس بالذكاء الاصطناعي» لطلاب جامعيين (40–50 طالباً) — تطبيق عملي مباشر على الدراسة بالذكاء الاصطناعي.',
    baH: 'مثال تطبيقي',
    baNote: 'نموذج حقيقي من نماذج الكورس — ورقة امتحان تدريبية كاملة في رياضيات البكالوريا، من إعداد نواف البوسطة.',
    baExH: 'ورقة امتحان تدريبية — رياضيات البكالوريا',
    baExCap: 'نموذج تدريبي شامل — رياضيات البكالوريا، إعداد: نواف البوسطة. الزمن المقترح: ١٢٠ دقيقة · ٦ أسئلة، لكل سؤال سلّم تصحيح.',
    baAfterLink: 'اقرأ كيف بُني هذا الاختبار (المسودة الأولى في عشر دقائق)',
    baLessonLink: 'اقرأ طريقة برومبت خطة الدرس',
    baFolderLink: 'تصفّح مجلد نماذج الرياضيات كاملاً',
    howH: 'آلية التعاون',
    howNote: 'خطوات مقترحة لبدء التعاون، وليست التزاماً تعاقدياً — تُثبَّت التفاصيل كتابياً في الاتفاق قبل بدء التسويق.',
    formH: 'اطلب عرض شراكة تدريبية',
    formSub: 'أدخل بيانات جهتك، وبعد حفظ الطلب سيظهر لك زر إرسال التفاصيل مباشرة إلى واتساب.',
    formBtn: 'إرسال طلب التعاون',
    galleryH: 'نماذج من أعمال المعلمين',
    galleryIntro: 'نماذج من برنامج الذكاء الاصطناعي للمعلمين في سوريا — توضح تحويل المادة الدراسية إلى تجارب بصرية قابلة للتطبيق.',
    galleryNote: 'هذه نماذج تعليمية من السياق السوري، ويمكن تخصيص التطبيقات والأمثلة وفق مناهج المؤسسة واحتياجات معلميها.',
    galleryView: 'استعراض النموذج الأصلي',
    custH: 'التخصيص',
    custIntro: 'إطار موحد، والأمثلة تتكيف مع مناهج المؤسسة — دون ادعاء خبرة مثبتة في جميع المناهج الخليجية.',
    impactH: 'قياس الأثر',
    impactIntro: 'نقيس التطور بالمقارنة بين الأداء القبلي والبعدي، وفق الدقة العلمية والملاءمة التعليمية وسلامة المعلومات وإمكانية التطبيق. لا ننشر نسب تحسّن أو توفير وقت افتراضية كنتائج حقيقية.',
    sciH: 'المشاركات العلمية',
    sciForumH: 'الملتقى العلمي 2026 — جامعة الحدود الشمالية، السعودية',
    sciForumP: 'مشاركة ضمن فريق مشروع «Smart Rescuer Ring — Pulse Ring» (الخاتم الذكي للإنقاذ)، مع شهادة شكر وتقدير عن المشاركة صادرة عن وكالة الجامعة للدراسات العليا والبحث العلمي. أعضاء الفريق: Malak Allah Ali Alsadi، وNawaf Ahmed Albostaa، وMazen Esam Abd Albr. مشروع ابتكاري جماعي يهدف إلى توظيف الذكاء الاصطناعي والأجهزة القابلة للارتداء لمراقبة المؤشرات الحيوية والتنبيه للمخاطر الصحية ودعم الاستجابة للحالات الطارئة. المشروع معروض بصفته مشاركة ابتكارية؛ لا يتضمن العرض ادعاءً بفعالية طبية مثبتة.',
    sciForumCap: 'لوحة الملتقى العلمي 2026: اسم المشروع وأسماء أعضاء الفريق الثلاثة.',
    sciPulseCap: 'لوحة عرض مشروع Pulse Ring في الملتقى العلمي 2026 (صورة توثيقية للعرض؛ نص اللوحة من إعداد الفريق ولا يُتبنى كحقائق في هذا الموقع).',
    sciRobotH: 'ورشة الروبوتات التأهيلية وتحليل الحركة — 14 حزيران 2026',
    sciRobotP: 'شهادة حضور ورشة «الروبوتات التأهيلية وتحليل الحركة: منهجيات مدعومة بالذكاء الاصطناعي لخدمات الرعاية الصحية ومساندة الحجاج» — مركز الملك سلمان لأبحاث الإعاقة، ضمن البرنامج التدريبي المصاحب لهاكاثون الذكاء الاصطناعي للأشخاص ذوي الإعاقة.',
    dlH: 'تحميلات',
    dlCv: 'تحميل السيرة الذاتية (PDF)',
    dlPortfolio: 'تحميل ملف الأعمال (PDF)',
    dlGuide: 'تحميل دليل الشراكة (PDF)',
    faqH: 'الأسئلة الشائعة',
  };
  const factsList = isEn ? [
    '6 sessions × 2 hours = 12 live hours (one hour of teaching and one hour of application and review per session)',
    'Group of 10–30 teachers, as agreed and as review capacity allows',
    'Arabic curriculum, applied to each teacher’s own subject',
    'Session recordings, review files, and an editable prompt library',
    'Final project with correction and resubmission',
    'Two months of follow-up within an agreed scope'
  ] : [
    'ست جلسات × ساعتين = 12 ساعة مباشرة (ساعة شرح وساعة تطبيق ومراجعة في كل جلسة)',
    'مجموعة 10–30 معلماً، حسب الاتفاق وقدرة المراجعة',
    'منهج عربي موحد بأمثلة متعددة المواد، يطبّق كل معلم على مادته',
    'تسجيلات الجلسات وملفات المراجعة ومكتبة برومبتات قابلة للتعديل',
    'مشروع نهائي إلزامي مع تصحيح وإعادة تسليم',
    'متابعة لمدة شهرين بنطاق متفق عليه'
  ];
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
  const axesList = isEn ? [
    { n: '1', t: 'Basics and prompt writing', p: 'The basics, writing prompts, accuracy and privacy.', out: 'A prompt for a real task, comparing outputs and checking them' },
    { n: '2', t: 'Lesson planning and learning objectives', p: 'Planning a lesson and its learning objectives.', out: 'A lesson plan linked to the teacher’s subject' },
    { n: '3', t: 'Presentation and visual explanation', p: 'Presenting and explaining visually.', out: 'A presentation and visual explanation suited to the stage' },
    { n: '4', t: 'Activities, games, and interaction', p: 'Activities and games that engage the class.', out: 'An activity ready to run and assess' },
    { n: '5', t: 'Exams, worksheets, and assessment', p: 'Exams and worksheets with grading.', out: 'An exam or worksheet with answers, a marking scale, and a scientific check' },
    { n: '6', t: 'Combining outputs and reviewing mistakes', p: 'Bringing the outputs together and reviewing common mistakes.', out: 'A final teaching portfolio, with correction and resubmission' }
  ] : [
    { n: '١', t: 'الأساسيات وصياغة البرومبت', p: 'الأساسيات، صياغة البرومبت، الدقة والخصوصية.', out: 'برومبت لمهمة حقيقية، مع مقارنة المخرجات وتدقيقها' },
    { n: '٢', t: 'تخطيط الدرس وأهداف التعلم', p: 'تخطيط درس وأهداف تعلم.', out: 'خطة درس مرتبطة بمادة المعلم' },
    { n: '٣', t: 'العرض والشرح البصري', p: 'العرض والشرح البصري.', out: 'عرض وشرح بصري مناسب للمرحلة' },
    { n: '٤', t: 'أنشطة وألعاب وتفاعل', p: 'أنشطة وألعاب تفاعلية داخل الصف.', out: 'نشاط قابل للتنفيذ والتقييم' },
    { n: '٥', t: 'الاختبارات وأوراق العمل والتقويم', p: 'الاختبارات وأوراق العمل والتقويم.', out: 'اختبار أو ورقة عمل مع إجابات وسلّم، وتدقيق علمي' },
    { n: '٦', t: 'دمج المخرجات ومراجعة الأخطاء', p: 'دمج المخرجات ومراجعة الأخطاء الشائعة.', out: 'حقيبة تعليمية نهائية، مع تصحيح وإعادة تسليم' }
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
  const galleryList = isEn ? [
    { img: '/assets/gallery-time-detective.webp', alt: 'The Time Detective — Present Simple vs Present Continuous', tag: 'English · 9 slides', t: 'The Time Detective', d: 'A nine-slide presentation explaining the difference between Present Simple and Present Continuous through investigation, with examples and practice questions.', link: 'https://drive.google.com/file/d/1rrAzoYm7co-u4rFnqWaBjlTE-CjpPUrZ/view', kind: 'PPTX' },
    { img: '/assets/gallery-hungry-factory.webp', alt: 'The Hungry Factory — illustrated history story', tag: 'History · Illustrated story', t: 'The Hungry Factory', d: 'An illustrated story linking the Industrial Revolution and colonial expansion in simple narration, with discussion questions and learning activities.', link: 'https://drive.google.com/file/d/1vUXQXil-bDbnJwJpd_QF9_9s8ByJSOI8/view', kind: 'PDF' },
    { img: '/assets/gallery-sequences.webp', alt: 'Sequences monotonicity guide — maths', tag: 'Maths · Visual guide', t: 'Sequences Guide', d: 'A teaching visual comparing monotonicity cases and showing how to study a sequence through difference, ratio, and the associated function.', link: 'https://drive.google.com/file/d/11a52KqaQTnRsKaTg25a15OodmQWe86Ht/view', kind: 'WEBP' },
    { img: '/assets/gallery-verses-map.webp', alt: 'Mind map of the first three verses — Arabic', tag: 'Arabic · Mind map', t: 'Verse Meaning Map', d: 'A mind map clarifying the central meanings of the first three verses, linking vocabulary to connotations and ideas.', link: 'https://drive.google.com/file/d/1v7wFvwNXd2LfGRTjmIlp6OdzVi9KdL2y/view', kind: 'PNG' },
    { img: '/assets/gallery-sentence-lab.webp', alt: 'The Sentence Lab — sentence correction exercises', tag: 'English · Exercises + answer key', t: 'The Sentence Lab', d: 'Exercises for correcting sentences and choosing the right tense, with an answer key for review.', link: 'https://drive.google.com/file/d/1WiWd_ioW7WPiiUIoy8M99RAVJWGMKN2u/view', kind: 'PDF' }
  ] : [
    { img: '/assets/gallery-time-detective.webp', alt: 'محقق الزمن — المضارع البسيط والمستمر', tag: 'اللغة الإنجليزية · 9 شرائح', t: 'محقق الزمن', d: 'عرض من تسع شرائح يشرح الفرق بين المضارع البسيط والمستمر بأسلوب استقصائي، مع أمثلة وأسئلة تطبيقية.', link: 'https://drive.google.com/file/d/1rrAzoYm7co-u4rFnqWaBjlTE-CjpPUrZ/view', kind: 'PPTX' },
    { img: '/assets/gallery-hungry-factory.webp', alt: 'المصنع الجائع — قصة مصورة في التاريخ', tag: 'التاريخ · قصة مصورة', t: 'المصنع الجائع', d: 'قصة مصورة تربط الثورة الصناعية والتوسع الاستعماري بسرد مبسط، مع أسئلة للنقاش وأنشطة تعليمية.', link: 'https://drive.google.com/file/d/1vUXQXil-bDbnJwJpd_QF9_9s8ByJSOI8/view', kind: 'PDF' },
    { img: '/assets/gallery-sequences.webp', alt: 'دليل دراسة اطراد المتتاليات — رياضيات', tag: 'الرياضيات · رسم تعليمي', t: 'دليل المتتاليات', d: 'رسم تعليمي يقارن حالات الاطراد ويعرض طرق دراسة المتتالية من خلال الفرق والنسبة والتابع المرتبط.', link: 'https://drive.google.com/file/d/11a52KqaQTnRsKaTg25a15OodmQWe86Ht/view', kind: 'WEBP' },
    { img: '/assets/gallery-verses-map.webp', alt: 'خريطة فهم الأبيات الثلاثة الأولى — اللغة العربية', tag: 'اللغة العربية · خريطة ذهنية', t: 'خريطة فهم الأبيات', d: 'خريطة ذهنية توضح المعاني المحورية للأبيات الثلاثة الأولى، وتربط المفردات بالدلالات والأفكار.', link: 'https://drive.google.com/file/d/1v7wFvwNXd2LfGRTjmIlp6OdzVi9KdL2y/view', kind: 'PNG' },
    { img: '/assets/gallery-sentence-lab.webp', alt: 'مختبر الجملة — تدريبات تصحيح الجمل', tag: 'الإنجليزية · تدريبات + مفتاح إجابات', t: 'مختبر الجملة', d: 'تدريبات لتصحيح الجمل واختيار الزمن المناسب، مع مفتاح إجابات للمراجعة.', link: 'https://drive.google.com/file/d/1WiWd_ioW7WPiiUIoy8M99RAVJWGMKN2u/view', kind: 'PDF' }
  ];
  const custList = isEn ? [
    'A free diagnostic meeting, learning the institute’s needs, and a teachers’ survey.',
    'Analysis of teachers’ levels and specializations, setting priorities, and requesting samples of the curricula or materials.',
    'Detailed customization begins after the commercial agreement.'
  ] : [
    'اجتماع تشخيصي مجاني، والتعرف على احتياجات المؤسسة، واستبيان للمعلمين.',
    'تحليل مستويات المعلمين وتخصصاتهم، وتحديد الأولويات، وطلب نماذج من المناهج أو المواد.',
    'يبدأ التخصيص التفصيلي بعد الاتفاق التجاري.'
  ];
  const impactList = isEn ? [
    'A pre-training survey and a practical task before training; recording time and work quality.',
    'Tracking skill development during the sessions, a final project, and correction with resubmission when needed.',
    'Comparing before-and-after performance, and an overall report for the institute; an institute representative may be invited to attend the final project presentations.'
  ] : [
    'استبيان قبلي ومهمة تطبيقية قبل التدريب، مع تسجيل الوقت وجودة العمل.',
    'متابعة تطور المهارات أثناء الجلسات، ومشروع نهائي، وتصحيح وإعادة تسليم عند الحاجة.',
    'مقارنة الأداء القبلي والبعدي، وتقرير إجمالي للمؤسسة، مع إمكانية دعوة ممثل المؤسسة لحضور عرض المشاريع النهائية.'
  ];
  const faqList = isEn ? [
    { q: 'How long is the program and how are the sessions organized?', a: '12 live hours: 6 sessions × 2 hours, delivered remotely in Arabic (one hour of teaching and one hour of application and review per session). The final duration and schedule are fixed in the agreement.' },
    { q: 'Do teachers need technical experience or a computer?', a: 'No prior technical experience is required. Many tasks can be done on a phone, and some applications need a computer.' },
    { q: 'How many teachers are in a group?', a: 'Group size is set by agreement.' },
    { q: 'What does a teacher produce in the program?', a: 'A teaching portfolio for one lesson: a lesson plan, a presentation, a visual explanation, an activity, and an exam or worksheet — with correction, resubmission, and two months of follow-up.' },
    { q: 'Is the program accredited?', a: 'No Saudi or Gulf accreditation is claimed for the trainer or the program without proof; requirements are checked with the institute before contracting.' },
    { q: 'Is there a free introductory workshop?', a: 'A free 60-minute introductory workshop on one practical topic is possible; its details are set by agreement — request an introductory meeting to discuss it.' }
  ] : [
    { q: 'كم مدة البرنامج وكيف تُنظَّم الجلسات؟', a: '12 ساعة مباشرة: 6 جلسات × ساعتين، عن بُعد بالعربية (ساعة شرح وساعة تطبيق ومراجعة في كل جلسة). تُثبَّت المدة والجدول النهائي في الاتفاق.' },
    { q: 'هل يحتاج المعلمون خبرة تقنية أو حاسوباً؟', a: 'لا يشترط خبرة تقنية سابقة؛ كثير من المهام يمكن تنفيذها بالهاتف، وبعض التطبيقات تحتاج حاسوباً.' },
    { q: 'كم عدد المعلمين في المجموعة؟', a: 'حجم المجموعة يحدد بالاتفاق.' },
    { q: 'ماذا يخرج المعلم من البرنامج؟', a: 'حقيبة تعليمية لدرس واحد: خطة درس وعرض تقديمي وشرح بصري ونشاط واختبار أو ورقة عمل — مع تصحيح وإعادة تسليم ومتابعة شهرين.' },
    { q: 'هل البرنامج معتمد؟', a: 'لا يُدَّعى اعتماد سعودي أو خليجي للمدرب أو البرنامج دون إثبات؛ يُتحقق مع المؤسسة من المتطلبات قبل التعاقد.' },
    { q: 'هل توجد ورشة تعريفية مجانية؟', a: 'يمكن تقديم ورشة تعريفية مجانية لمدة 60 دقيقة بموضوع تطبيقي واحد؛ تُحدَّد تفاصيلها بالاتفاق — اطلب اجتماعاً تعريفياً لمناقشتها.' }
  ];
  const body = `
  <div class="page-intro">
    <span class="kicker">${escape(T.kicker)}</span>
    <h1>${escape(T.h1)}</h1>
    <p>${escape(T.intro)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;">
      <a class="button" href="#b2b-form">${escape(T.cta)}</a>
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
    <p style="color:var(--muted);margin-top:14px;">${escape(T.whyNote)}</p>
  </section>

  <section id="models" style="margin-bottom:24px;">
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

  <section id="main-program" style="margin-bottom:24px;">
    <span class="badge">${escape(T.mainBadge)}</span>
    <h2 style="margin-top:10px;">${escape(T.mainH)}</h2>
    <p>${escape(T.mainP)}</p>
    <p><b>${escape(T.mainAud)}</b></p>
    <h3>${escape(T.factsH)}</h3>
    <ul class="check-list">
      ${factsList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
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

  <section id="teacher-gallery" style="margin-bottom:24px;">
    <h2>${escape(T.galleryH)}</h2>
    <p style="color:var(--muted);">${escape(T.galleryIntro)}</p>
    <div class="cards-grid">
      ${galleryList.map(x => `<article><img src="${escape(x.img)}" alt="${escape(x.alt)}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy"><p style="margin:10px 0 4px;"><span class="badge">${escape(x.tag)}</span> <span style="color:var(--faint);font-size:13.5px;">${escape(x.kind)}</span></p><h3>${escape(x.t)}</h3><p style="margin:0 0 12px;">${escape(x.d)}</p><a class="button secondary" href="${escape(x.link)}" target="_blank" rel="noopener">${escape(T.galleryView)}</a></article>`).join('')}
    </div>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.galleryNote)}</p>
  </section>

  <section id="customization" style="margin-bottom:24px;">
    <h2>${escape(T.custH)}</h2>
    <ul class="check-list">
      ${custList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.custIntro)}</p>
  </section>

  <section id="impact" style="margin-bottom:24px;">
    <h2>${escape(T.impactH)}</h2>
    <ul class="check-list">
      ${impactList.map(x => `<li>${escape(x)}</li>`).join('')}
    </ul>
    <p style="color:var(--muted);margin-top:14px;">${escape(T.impactIntro)}</p>
  </section>

  <section id="trust" style="margin-bottom:24px;">
    <h2>${escape(T.trustH)}</h2>
    <article>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;">
        <img src="/assets/nawaf-portrait.webp" alt="${escape(isEn ? 'Nawaf Ahmed Albostaa — AI systems trainer and business automation developer' : 'نواف أحمد الإبراهيم البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال')}" width="120" height="120" style="width:120px;height:120px;border-radius:16px;object-fit:cover;border:1px solid var(--line);" loading="lazy">
        <div style="flex:1;min-width:220px;">
          <h3 style="margin-top:0;">${escape(T.bioH)}</h3>
          <p style="margin-bottom:10px;">${escape(T.bio)}</p>
          <p style="margin:0;"><a href="${isEn ? '/en/about' : '/about'}">${escape(T.bioLink)} ${isEn ? '→' : '←'}</a></p>
        </div>
      </div>
    </article>
    <div class="cards-grid" style="margin-top:16px;">
      <article>
        <img src="/assets/digital-teacher-01.webp" alt="${escape(isEn ? 'Digital Teacher workshop — hands-on training for teachers on AI applications in education' : 'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم')}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy">
        <p style="margin:12px 0 0;">${escape(T.photo1Cap)}</p>
      </article>
      <article>
        <img src="/assets/agri-automation-01.webp" alt="${escape(isEn ? 'Task-automation training at Homs University (2025)' : 'تدريب أتمتة المهام في جامعة حمص (2025)')}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy">
        <p style="margin:12px 0 0;">${escape(T.photo2Cap)}</p>
      </article>
    </div>
    <p style="margin-top:14px;">${escape(T.hamaItem)}</p>
  </section>

  <section id="scientific" style="margin-bottom:24px;">
    <h2>${escape(T.sciH)}</h2>
    <article>
      <h3>${escape(T.sciForumH)}</h3>
      <p>${escape(T.sciForumP)}</p>
      <div class="cards-grid" style="margin-top:16px;">
        <article>
          <img src="/assets/forum-board.webp" alt="${escape(T.sciForumCap)}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy">
          <p style="margin:12px 0 0;">${escape(T.sciForumCap)}</p>
        </article>
        <article>
          <img src="/assets/pulse-ring.webp" alt="${escape(T.sciPulseCap)}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy">
          <p style="margin:12px 0 0;">${escape(T.sciPulseCap)}</p>
        </article>
      </div>
      <h3 style="margin-top:20px;">${escape(T.sciRobotH)}</h3>
      <p style="margin:0;">${escape(T.sciRobotP)}</p>
    </article>
  </section>

  <section style="margin-bottom:24px;">
    <h2>${escape(T.baH)}</h2>
    <p style="color:var(--muted);margin-bottom:14px;">${escape(T.baNote)}</p>
    <article>
      <h3>${escape(T.baExH)}</h3>
      <p style="margin:0 0 12px;">${escape(T.baExCap)}</p>
      <a href="https://drive.google.com/drive/folders/1tgdM54omePUYnnI8X8iHyBLHICfWbWKl" target="_blank" rel="noopener"><img src="https://course.manasadigital.com/samples/subjects/math-exam.webp" alt="${escape(isEn ? 'Full Baccalaureate maths training paper prepared by Nawaf Albosta — 120 minutes, 6 questions with marking scales' : 'نموذج تدريبي شامل — رياضيات البكالوريا، إعداد نواف البوسطة — ١٢٠ دقيقة، ٦ أسئلة مع سلّم تصحيح')}" style="width:100%;height:auto;border:1px solid var(--line);border-radius:8px;" loading="lazy"></a>
    </article>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
      <a class="button secondary" href="/blog/ai-printable-exams">${escape(T.baAfterLink)}</a>
      <a class="button secondary" href="/blog/ai-lesson-plan">${escape(T.baLessonLink)}</a>
      <a class="button secondary" href="https://drive.google.com/drive/folders/1tgdM54omePUYnnI8X8iHyBLHICfWbWKl" target="_blank" rel="noopener">${escape(T.baFolderLink)}</a>
    </div>
  </section>

  <section id="downloads" style="margin-bottom:24px;">
    <h2>${escape(T.dlH)}</h2>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a class="button" href="/assets/nawaf-cv.pdf" target="_blank" rel="noopener">${escape(T.dlCv)}</a>
      <a class="button secondary" href="/assets/nawaf-portfolio.pdf" target="_blank" rel="noopener">${escape(T.dlPortfolio)}</a>
      <a class="button secondary" href="${escape(pdfUrl)}" target="_blank" rel="noopener">${escape(T.dlGuide)}</a>
    </div>
  </section>

  <section id="roles" style="margin-bottom:24px;">
    <h2>${escape(T.rolesH)}</h2>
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
  </section>

  <section id="how" style="margin-bottom:24px;">
    <h2>${escape(T.howH)}</h2>
    <p style="color:var(--muted);">${escape(T.howNote)}</p>
    <div class="cards-grid">
      ${stepsList.map(x => `<article><span class="badge">${escape(x.n)}</span><h3>${escape(x.t)}</h3><p style="margin:0;">${escape(x.p)}</p></article>`).join('')}
    </div>
  </section>

  <section id="faq" style="margin-bottom:24px;">
    <h2>${escape(T.faqH)}</h2>
    <div class="faq">
      ${faqList.map(x => `<details class="faq-item"><summary>${escape(x.q)}<span class="plus">+</span></summary><div class="ans">${escape(x.a)}</div></details>`).join('')}
    </div>
  </section>

  ${renderB2BForm(INSTITUTE_PROGRAM, T.formH, T.formSub, T.formBtn, lang, null, { batch: INSTITUTE_BATCHES })}`;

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
