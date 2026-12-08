const origin = 'https://nawaf-albosta-website.vercel.app';
const authorAr = 'نواف البوسطة';
const authorEn = 'Nawaf Albosta';
const authorOf = lang => (lang === 'en' ? authorEn : authorAr);
const ogImageDefault = `${origin}/assets/nawaf-portrait.jpg`;
const typeLabels = { article: 'مقال', guide: 'دليل', course: 'كورس' };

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
<nav aria-label="Main Navigation"><a href="${p}/institutes">${isEn ? 'For Institutes' : 'للمعاهد والمدارس'}</a><a href="${p}/companies">${isEn ? 'For Companies' : 'للشركات والأتمتة'}</a><a href="${p}/courses">${isEn ? 'Courses' : 'الكورسات'}</a><a href="${p}/blog">${isEn ? 'Articles' : 'المحتوى'}</a><a href="${p}/about">${isEn ? 'About' : 'عني'}</a><a class="button" style="margin:0;padding:7px 14px;font-size:13.5px;" href="${p}/institutes#b2b-form">${isEn ? 'Request Quote / Workshop' : 'اطلب عرض سعر / ورشة'}</a></nav>
</div></header>`;
};

const getFooter = (lang = 'ar') => {
  const isEn = lang === 'en';
  const p = isEn ? '/en' : '';
  return `<footer class="site-footer"><div class="wrap">
<span>${isEn ? '© 2026 Nawaf Albosta — All rights reserved' : '© 2026 نواف البوسطة — جميع الحقوق محفوظة'}</span>
<span><a href="${p}/blog">${isEn ? 'Articles' : 'تعلّم مجاناً'}</a> · <a href="${p}/courses">${isEn ? 'Courses' : 'الكورسات'}</a> · <a href="/privacy.html">${isEn ? 'Privacy' : 'الخصوصية'}</a> · <a href="/terms.html">${isEn ? 'Terms' : 'الشروط'}</a> · <a href="https://wa.me/963985323170" target="_blank" rel="noopener">${isEn ? 'WhatsApp' : 'واتساب'}</a></span>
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

const withPaths = (entries, lang = 'ar') => entries.map(raw => {
  const item = localizeItem(raw, lang);
  const prefix = lang === 'en' ? '/en' : '';
  return {
    ...item,
    path: item.type === 'article' ? `${prefix}/blog/${item.slug}` : item.type === 'course' ? `${prefix}/courses/${item.slug}` : `${prefix}/learn/${item.slug}/`
  };
});

const thumbOf = item => {
  if (item.cover_image && /^(?:https:\/\/|\/assets\/)/.test(item.cover_image)) return item.cover_image;
  return item.type === 'guide' ? '/assets/nawaf-portrait.jpg' : '/assets/nawaf-hero.webp';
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

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, '', true);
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
            e.preventDefault();b.disabled=true;s.textContent=document.documentElement.lang==='en'?'Signing up…':'جاري التسجيل…';
            try{
              var r=await fetch('/api/campaign-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name.value.trim(),email:f.email.value.trim(),role:f.role.value,lang:document.documentElement.lang,website:f.elements.website.value,consent:true,source:'website',campaign:'${escape(item.slug)}'})});
              var receipt=await r.json();
              if(!r.ok||!receipt.download)throw Error();
              d.href=receipt.download;
              s.textContent=document.documentElement.lang==='en'?'You can now download your guide.':'تم التسجيل. يمكنك التحميل من الزر بالأسفل.';
              d.hidden=false;
            }catch{s.textContent=document.documentElement.lang==='en'?'Could not save your registration. Please try again.':'تعذّر التسجيل حالياً. حاول مرة أخرى.';b.disabled=false;}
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

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, '', true);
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

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg, lang, item.date || 'article', true);
}

const cards = (entries, type, lang = 'ar') => `<div class="cards-grid">${[...entries.filter(entry => entry.slug !== 'ai-for-teachers'), ...featured.filter(item => !entries.some(entry => entry.path === item.path && entry.slug !== 'ai-for-teachers'))].filter(item => item.type === type).map(card).join('')}</div>`;

function listing(entries, lang = 'ar') {
  const allItems = [...entries, ...featured.filter(f => f.type !== 'course')];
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
            <span class="badge" style="margin:0;">#${escape(typeLabels[item.type] || 'محتوى')}</span>
            <small style="color:var(--faint);">${item.body ? readingTime(item.body) + ' قراءة' : 'ورقة عمل'}</small>
          </div>
          <h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3>
          <p>${escape(item.description)}</p>
        </div>
        <div class="hub-card-foot">
          <span>${escape(item.date || '')}</span>
          <a href="${escape(item.path)}">اقرأ المزيد ←</a>
        </div>
      </div>
    </article>
  `).join('');

  const body = `
  <div class="articles-hero">
    <span class="kicker">مركز المحتوى والمقالات</span>
    <h1>المقالات والأدلة</h1>
    <p>مقالات وأدلة عملية عن توظيف الذكاء الاصطناعي في الشغل اليومي للمعلمين، المسوّقين، وصنّاع المحتوى.</p>
    <a class="button" href="/#guide">حمّل دليل ٥ برومبتات مجاني</a>
  </div>

  <div class="filter-bar">
    <ul class="tag-pills" role="tablist" aria-label="تصفية المواضيع">
      <li><button type="button" class="tag-pill active" data-filter="all">كل المواضيع (${counts.all})</button></li>
      <li><button type="button" class="tag-pill" data-filter="article">#المقالات (${counts.article})</button></li>
      <li><button type="button" class="tag-pill" data-filter="guide">#الأدلة والقوالب (${counts.guide})</button></li>
    </ul>
    <input type="search" id="hubSearch" class="search-input" placeholder="ابحث في المقالات والأدلة…" aria-label="ابحث في المقالات والأدلة">
  </div>

  <div class="hub-grid" id="hubGrid">${hubCards}</div>
  <p id="hubEmpty" hidden style="text-align:center;margin-top:28px;">لا توجد نتائج مطابقة لبحثك.</p>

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
    `- [للمعاهد والمدارس](${origin}/institutes): ورشة 90 دقيقة وبرنامج تأهيل المعلمين المتكامل.`,
    `- [للشركات والأتمتة](${origin}/companies): تدريب فرق العمل وأتمتة المهام المتكررة.`,
    `- [من أنا](${origin}/about): قصة نواف البوسطة ورسالته في التدريب العملي.`,
    `- [المقالات والأدلة](${origin}/blog): مركز المحتوى والمقالات.`,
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

function renderB2BForm(defaultService = 'تدريب معلمين', heading = 'اطلب عرض سعر أو ورشة', sub = 'عبّئ بيانات جهتك لنرسل لك العرض المناسب ونجهّز رسالة واتساب منسقة فوراً.', btnText = 'إرسال الطلب') {
  const services = ['تدريب معلمين', 'تدريب شركة', 'أتمتة', 'استشارة'];
  return `<form id="b2b-form" style="margin-top:24px;">
    <div hidden><label>الموقع الإلكتروني <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <h2 style="margin-top:0;">${escape(heading)}</h2>
    <p>${escape(sub)}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
      <div><label for="b2bContact">الاسم والصفة</label><input id="b2bContact" name="contact_name" required maxlength="120" placeholder="مثال: أحمد — مدير المعهد"></div>
      <div><label for="b2bOrg">اسم الجهة (المعهد / الشركة)</label><input id="b2bOrg" name="organization_name" required minlength="2" maxlength="150" placeholder="مثال: معهد النور / شركة الأفق"></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;">
      <div><label for="b2bService">نوع الخدمة</label><select id="b2bService" name="service_type" required>${services.map(s => `<option value="${escape(s)}"${s === defaultService ? ' selected' : ''}>${escape(s)}</option>`).join('')}</select></div>
      <div><label for="b2bTeam">حجم الفريق</label><input id="b2bTeam" name="team_size" required maxlength="60" placeholder="مثال: 15 معلماً / 20 موظفاً"></div>
      <div><label for="b2bPhone">رقم الواتساب</label><input id="b2bPhone" name="phone" type="tel" dir="ltr" required maxlength="40" placeholder="+963..."></div>
    </div>
    <button type="submit" id="b2bBtn">${escape(btnText)}</button>
    <p id="b2bStatus" role="status" style="margin-top:12px;font-weight:700;"></p>
    <div id="b2bWaBox" hidden style="margin-top:12px;">
      <a id="b2bWaLink" class="button" href="#" target="_blank" rel="noopener">إرسال التفاصيل مباشرة إلى واتساب ←</a>
    </div>
  </form>
  <script>
  (function(){
    var f=document.getElementById('b2b-form'),b=document.getElementById('b2bBtn'),s=document.getElementById('b2bStatus'),wb=document.getElementById('b2bWaBox'),wl=document.getElementById('b2bWaLink');
    if(!f)return;
    f.addEventListener('submit',async function(e){
      e.preventDefault();b.disabled=true;s.textContent=document.documentElement.lang==='en'?'Submitting your request…':'جاري تسجيل الطلب…';wb.hidden=true;
      var payload={
        contact_name:f.contact_name.value.trim(),
        organization_name:f.organization_name.value.trim(),
        service_type:f.service_type.value,
        team_size:f.team_size.value.trim(),
        phone:f.phone.value.trim(),
        website:f.elements.website.value,
        channel:'web'
      };
      try{
        var r=await fetch('/api/workshop-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok)throw Error();
        var msg=['مرحباً نواف، أرسلنا طلب خدمة عبر الموقع:', '• الاسم والصفة: '+payload.contact_name, '• الجهة: '+payload.organization_name, '• نوع الخدمة: '+payload.service_type, '• حجم الفريق: '+payload.team_size, '• واتساب التواصل: '+payload.phone].join('\\n');
        wl.href='https://wa.me/963985323170?text='+encodeURIComponent(msg);
        s.textContent=document.documentElement.lang==='en'?'Request received. You can also send the details via WhatsApp.':'تم استلام طلبك بنجاح! يمكنك أيضاً إرسال التفاصيل مباشرة إلى واتساب:';
        wb.hidden=false;
        window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'workshop_request',service:payload.service_type});
        f.reset();
      }catch{s.textContent=document.documentElement.lang==='en'?'Could not save your request. Try again or contact us via WhatsApp.':'تعذّر حفظ الطلب حالياً. حاول مرة أخرى أو تواصل عبر واتساب.';}
      finally{b.disabled=false;}
    });
  })();
  </script>`;
}

function renderInstitutesPage(b2bConfig = {}, lang = 'ar') {
  const pdfUrl = b2bConfig.institutes_pdf_url && /^(?:https:\/\/|\/assets\/)/.test(b2bConfig.institutes_pdf_url)
    ? b2bConfig.institutes_pdf_url
    : '';
  const body = `
  <div class="page-intro">
    <span class="kicker">حلول التعليم · B2B</span>
    <h1>تأهيل كوادر المعاهد والمدارس بالذكاء الاصطناعي</h1>
    <p>نساعد المدارس والمعاهد على تحويل الذكاء الاصطناعي إلى مهارة يومية عملية لدى المعلمين — دون تعقيد تقني ومن الهاتف.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px;">
      <a class="button" href="#b2b-form">اطلب عرض سعر / ورشة</a>
      ${pdfUrl ? `<a class="button secondary" href="${escape(pdfUrl)}" target="_blank" rel="noopener">تحميل الملف التعريفي للمعاهد (PDF)</a>` : ''}
    </div>
  </div>

  <article style="margin-bottom:24px;">
    <h2>المشكلة التي تواجه المعاهد اليوم</h2>
    <p>يقضي المعلمون ساعات أسبوعياً في تحضير الدروس وكتابة الاختبارات وإعداد العروض يدوياً، بينما يستخدم بعضهم الذكاء الاصطناعي بشكل عشوائي يعطي نتائج سطحية لا تناسب المنهج.</p>
  </article>

  <div class="cards-grid" style="margin-bottom:24px;">
    <article>
      <div>
        <span class="badge">الباقة ١ · تأسيس سريع</span>
        <h3>ورشة عملية ٩٠ دقيقة</h3>
        <p>جلسة مكثفة لفريق معهدك تركّز على مهارة واحدة بعمق: تحضير الدروس وبناء الاختبارات بالذكاء الاصطناعي من الهاتف.</p>
        <ul class="check-list">
          <li>تطبيق مباشر على دروس معهدك الفعلية</li>
          <li>حقيبة برومبتات جاهزة للمعلمين</li>
          <li>متابعة لمدة أسبوع بعد الورشة</li>
        </ul>
      </div>
      <a class="button secondary" href="#b2b-form">احجز الورشة</a>
    </article>

    <article>
      <div>
        <span class="badge">الباقة ٢ · تأهيل مؤسسي</span>
        <h3>برنامج تأهيل متكامل للكادر</h3>
        <p>مسار تدريبي متدرج للمدارس والمعاهد لبناء معلم رقمي متكامل: التحضير، التقويم، العروض التفاعلية، وأتمتة التقارير.</p>
        <ul class="check-list">
          <li>4 جلسات تدريبية وتطبيقية مخصصة للمنهج</li>
          <li>مكتبة قوالب واختبارات خاصة بالمعهد</li>
          <li>دعم مباشر وتقييم مخرجات المعلمين</li>
        </ul>
      </div>
      <a class="button" href="#b2b-form">اطلب عرض سعر للبرنامج</a>
    </article>
  </div>

  ${renderB2BForm('تدريب معلمين', 'اطلب عرض سعر لمعهدك أو مدرستك', 'أدخل بيانات جهتك وسيظهر لك زر إرسال التفاصيل مباشرة إلى واتساب.', 'اطلب عرض سعر / ورشة')}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'تدريب المعاهد والمدارس على الذكاء الاصطناعي',
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
    areaServed: 'الشرق الأوسط وسوريا والخليج',
    description: 'ورشة 90 دقيقة وبرنامج تأهيل متكامل للمعلمين وكوادر المعاهد.',
    url: `${origin}/institutes`
  };
  return page(lang === 'en' ? 'For Institutes & Schools — AI Teacher Training' : 'للمعاهد والمدارس — تدريب المعلمين بالذكاء الاصطناعي', lang === 'en' ? '90-minute workshop and full AI training program for schools and institutes.' : 'ورشة 90 دقيقة وبرنامج تأهيل متكامل للمعاهد والمدارس.', lang === 'en' ? '/en/institutes' : '/institutes', body, schema, true, '', lang);
}

function renderCompaniesPage(b2bConfig = {}, lang = 'ar') {
  const studies = Array.isArray(b2bConfig.case_studies) && b2bConfig.case_studies.length
    ? b2bConfig.case_studies
    : [
        { title: 'أتمتة المهام والتقارير الدورية', before: 'ساعات أسبوعية في إعداد التقارير اليدوية.', after: 'تقارير جاهزة خلال دقائق مع توحيد الجودة.' }
      ];

  const body = `
  <div class="page-intro">
    <span class="kicker">حلول الشركات والأتمتة · B2B</span>
    <h1>تدريب فرق العمل وأتمتة المهام المتكررة</h1>
    <p>نرفع إنتاجية فرق التسويق والمبيعات والإدارة بتدريب عملي مخصص، ونبني أنظمة أتمتة تختصر الوقت وتمنع ضياع الفرص.</p>
    <a class="button" href="#b2b-form">احجز جلسة تشخيص مجانية</a>
  </div>

  <div class="cards-grid" style="margin-bottom:24px;">
    <article>
      <div>
        <span class="badge">الخدمة ١</span>
        <h3>تدريب فرق العمل</h3>
        <p>ورشات وتدريب عملي لموظفي الشركة على استخدام الذكاء الاصطناعي في كتابة العروض، الردود، التسويق، وتحليل البيانات.</p>
      </div>
      <a class="button secondary" href="#b2b-form">اطلب تدريب فريقك</a>
    </article>

    <article>
      <div>
        <span class="badge">الخدمة ٢</span>
        <h3>أتمتة المهام المتكررة</h3>
        <p>ربط نماذج الموقع وقواعد البيانات والإيميل والتنبيهات الفورية وإدارة العملاء (CRM) لتعمل تلقائياً دون تدخل يدوي.</p>
      </div>
      <a class="button" href="#b2b-form">اطلب أتمتة لشركتك</a>
    </article>
  </div>

  <section style="margin-bottom:24px;">
    <h2>أمثلة قبل وبعد (Case Studies)</h2>
    <div class="cards-grid">
      ${studies.map(s => `<article>
        <h3>${escape(s.title)}</h3>
        <p><b style="color:var(--faint);">قبل:</b> ${escape(s.before)}</p>
        <p style="margin:0;"><b style="color:var(--red-deep);">بعد:</b> ${escape(s.after)}</p>
      </article>`).join('')}
    </div>
  </section>

  ${renderB2BForm('أتمتة', 'احجز جلسة تشخيص مجانية لشركتك', 'شاركنا تفاصيل فريقك وسنحدد لك أكثر 3 مهام يمكن أتمتتها أو تسريعها فوراً.', 'احجز جلسة تشخيص مجانية')}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'تدريب فرق الشركات وأتمتة الأعمال بالذكاء الاصطناعي',
    provider: { '@type': 'Person', name: authorOf(lang), url: origin },
    description: 'تدريب فرق العمل وبناء أنظمة أتمتة المهام المتكررة للشركات.',
    url: `${origin}/companies`
  };
  return page(lang === 'en' ? 'For Companies & Automation — Team AI Training' : 'للشركات والأتمتة — تدريب الفرق وأتمتة المهام', lang === 'en' ? 'Team AI training and workflow automation for businesses.' : 'تدريب فرق العمل وأتمتة المهام المتكررة بالذكاء الاصطناعي.', lang === 'en' ? '/en/companies' : '/companies', body, schema, true, '', lang);
}

module.exports = { detail, listing, withPaths, cards, page, origin, renderLlmsTxt, renderInstitutesPage, renderCompaniesPage };
