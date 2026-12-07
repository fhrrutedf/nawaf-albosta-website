const origin = 'https://nawaf-albosta-website.vercel.app';
const author = 'نواف البوسطة';
const ogImageDefault = `${origin}/assets/nawaf-portrait.jpg`;
const typeLabels = { article: 'مقال', guide: 'دليل', course: 'كورس' };

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const readingTime = text => {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return mins === 1 ? 'دقيقة واحدة' : mins === 2 ? 'دقيقتان' : `${mins} دقائق`;
};

const header = `<header class="site-header"><div class="wrap">
<a class="brand" href="/"><span class="brand-mark">ن</span><span class="brand-text"><b>نواف البوسطة</b><span>مدرّب ذكاء اصطناعي</span></span></a>
<nav aria-label="التنقّل الرئيسي"><a href="/learn/">المحتوى</a><a href="/courses/">الكورسات</a><a href="/about">عني</a><a href="/work-with-me">التعاون والشركات</a><a href="/contact">تواصل معي</a></nav>
</div></header>`;

const footer = `<footer class="site-footer"><div class="wrap">
<span>© 2026 نواف البوسطة — جميع الحقوق محفوظة</span>
<span><a href="/learn/">تعلّم مجاناً</a> · <a href="/courses/">الكورسات</a> · <a href="/privacy.html">الخصوصية</a> · <a href="/terms.html">الشروط</a> · <a href="https://wa.me/963985323170" target="_blank" rel="noopener">واتساب</a></span>
</div></footer>`;

const page = (title, description, path, body, schema, wide = false, customOgImage = '') => {
  const socialImg = customOgImage && /^https:\/\//.test(customOgImage) ? customOgImage : ogImageDefault;
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MBJLWZSD"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());</script><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | ${author}</title><meta name="description" content="${escape(description)}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="canonical" href="${origin}${path}"><link rel="stylesheet" href="/campaign/style.css">
<meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:image" content="${escape(socialImg)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(socialImg)}">
${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>' : ''}
<script src="/assets/site-prefs.js" defer></script></head><body>${header}<main${wide ? ' class="wide"' : ''}>${wide ? body : `<h1>${escape(title)}</h1>${body}`}</main>${footer}</body></html>`;
};

const card = item => `<article><div><span class="badge">${escape(typeLabels[item.type] || 'محتوى')}</span><h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3><p>${escape(item.description)}</p></div>${item.date ? `<small style="color:var(--faint);">${escape(item.date)}</small>` : ''}</article>`;

const featured = [
  { type: 'article', title: 'كيف تحوّل المنشور إلى فرصة تواصل؟', path: '/campaign/article.html', description: 'من المنشور إلى التسجيل وقياس الاهتمام.', date: '2026-11-28', body: '' },
  { type: 'guide', title: 'دليل تخطيط أول حملة', path: '/campaign/', description: 'ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.', date: '2026-11-28', body: '' },
  { type: 'course', title: 'الذكاء الاصطناعي للمعلمين (22$)', path: '/courses/ai-for-teachers', description: 'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم — ابدأ الكورس الآن.', date: '2026-11-25', body: '' }
];

const withPaths = entries => entries.map(item => ({
  ...item,
  path: item.type === 'article' ? `/blog/${item.slug}` : item.type === 'course' ? `/courses/${item.slug}` : `/learn/${item.slug}/`
}));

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

function renderCourseLanding(item) {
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
    provider: { '@type': 'Person', name: author, url: origin },
    offers: item.price ? { '@type': 'Offer', price: String(item.price), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: fullUrl } : undefined,
    url: fullUrl
  };
  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema ? { '@context': 'https://schema.org', '@graph': [courseEntity, faqSchema] } : { '@context': 'https://schema.org', ...courseEntity };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg);
}

function renderProductDetail(item) {
  if (item.type === 'course') return renderCourseLanding(item);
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
          ${hasExternalLink ? `<a id="plDownload" class="button" href="${escape(item.link)}" target="_blank" rel="noopener" hidden>فتح / تحميل الدليل الآن</a>` : '<a id="plDownload" class="button" href="/assets/ai-prompts-guide.pdf" download hidden>تحميل الدليل (PDF)</a>'}
        </form>
        <script>
        (function(){
          var f=document.getElementById('productLeadForm'),b=document.getElementById('plBtn'),s=document.getElementById('plStatus'),d=document.getElementById('plDownload');
          f.addEventListener('submit',async function(e){
            e.preventDefault();b.disabled=true;s.textContent='جاري التسجيل…';
            try{
              var r=await fetch('/api/campaign-lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name.value.trim(),email:f.email.value.trim(),role:f.role.value,consent:true,source:'website',campaign:'${escape(item.slug)}'})});
              if(!r.ok)throw Error();
              s.textContent='تم التسجيل! أرسلنا نسخة لبريدك ويمكنك التحميل من الزر بالأسفل.';
              d.hidden=false;
            }catch{s.textContent='تعذّر التسجيل حالياً. حاول مرة أخرى.';b.disabled=false;}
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
    ? { '@type': 'CreativeWork', name: item.title, description: seoDesc, image: ogImg, author: { '@type': 'Person', name: author, url: origin }, url: fullUrl }
    : {
        '@type': 'Course',
        name: item.title,
        description: seoDesc,
        image: ogImg,
        provider: { '@type': 'Person', name: author, url: origin },
        offers: item.price ? { '@type': 'Offer', price: String(item.price), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: fullUrl } : undefined,
        url: fullUrl
      };

  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema
    ? { '@context': 'https://schema.org', '@graph': [mainEntity, faqSchema] }
    : { '@context': 'https://schema.org', ...mainEntity };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg);
}

function detail(item) {
  if (item.type === 'guide' || item.type === 'course') {
    return renderProductDetail(item);
  }
  const fullUrl = origin + item.path;
  const thumb = thumbOf(item);
  const absImg = thumb.startsWith('http') ? thumb : origin + thumb;
  const ogImg = item.og_image && /^https:\/\//.test(item.og_image) ? item.og_image : absImg;
  const shareText = encodeURIComponent(`${item.title} — ${author}`);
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
          <img src="/assets/nawaf-portrait.jpg" alt="${author}" width="52" height="52">
          <div>
            <b>${author}</b>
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
    author: { '@type': 'Person', name: author, url: origin },
    mainEntityOfPage: fullUrl
  };
  const faqSchema = buildFaqSchema(item.faqs);
  const schema = faqSchema
    ? { '@context': 'https://schema.org', '@graph': [articleSchema, faqSchema] }
    : { '@context': 'https://schema.org', ...articleSchema };

  return page(seoTitle, seoDesc, item.path, body, schema, true, ogImg);
}

const cards = (entries, type) => `<div class="cards-grid">${[...entries, ...featured].filter(item => item.type === type).map(card).join('')}</div>`;

function listing(entries) {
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

  return page('المقالات والأدلة', 'مقالات وأدلة عملية عن الذكاء الاصطناعي في الشغل اليومي.', '/learn/', body, null, true);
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
    `- [الرئيسية](${origin}/): نظرة شاملة على الخدمات والدليل المجاني.`,
    `- [من أنا](${origin}/about): قصة نواف البوسطة ورسالته في التدريب العملي.`,
    `- [المقالات والأدلة](${origin}/learn/): مركز المحتوى والمقالات.`,
    `- [الكورسات](${origin}/courses/): الكورسات التدريبية المسجلة.`,
    `- [التعاون والشركات](${origin}/work-with-me): ورشات المعاهد، أتمتة الشركات، ورعاية المحتوى.`,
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
    `- [كيف تحوّل المنشور إلى فرصة تواصل؟](${origin}/campaign/article.html): من كتابة المنشور إلى قياس التسجيلات.`
  ].join('\n');
}

module.exports = { detail, listing, withPaths, cards, page, origin, renderLlmsTxt };
