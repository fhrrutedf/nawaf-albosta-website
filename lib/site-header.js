'use strict';

const text = {
  ar: {
    brand: 'نواف البوسطة', subtitle: 'تدريب وأتمتة الذكاء الاصطناعي', main: 'التنقل الرئيسي',
    open: 'فتح القائمة', close: 'إغلاق القائمة', home: 'الرئيسية', institutes: 'المعاهد', companies: 'الشركات',
    courses: 'الكورسات', all: 'كل الكورسات', teachers: 'الذكاء الاصطناعي للمعلمين', works: 'الأعمال',
    resources: 'المقالات والموارد', articles: 'المقالات والأدلة', guide: 'الدليل المجاني', library: 'مكتبة الموارد',
    about: 'عن نواف', bio: 'السيرة والقصة', cv: 'السيرة الذاتية (PDF)', portfolio: 'ملف الأعمال (PDF)', contact: 'تواصل معنا'
  },
  en: {
    brand: 'Nawaf Albosta', subtitle: 'AI Training &amp; Automation', main: 'Main navigation',
    open: 'Open menu', close: 'Close menu', home: 'Home', institutes: 'Institutes', companies: 'Companies',
    courses: 'Courses', all: 'All courses', teachers: 'AI for Teachers (Arabic)', works: 'Work',
    resources: 'Resources', articles: 'Articles &amp; guides', guide: 'Free guide (Arabic)', library: 'Resource library (Arabic)',
    about: 'About', bio: 'Bio &amp; story', cv: 'CV (PDF)', portfolio: 'Portfolio (PDF)', contact: 'Contact'
  }
};
const safe = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = path => (path || '/').replace(/\/$/, '') || '/';

function renderSiteHeader(lang = 'ar', path = '/', alternate = '') {
  const en = lang === 'en';
  const p = en ? '/en' : '';
  const t = text[en ? 'en' : 'ar'];
  const articles = en ? '/en/blog' : '/learn/';
  const current = clean(path);
  const a = (href, label, klass = '', attrs = '') => '<a href="' + href + '"' + (klass ? ' class="' + klass + '"' : '') + (current === clean(href) ? ' aria-current="page"' : '') + attrs + '>' + label + '</a>';
  const submenu = (href, label, items) => '<div class="has-submenu">' + a(href, label) + '<div class="submenu">' + items.join('') + '</div></div>';
  const pdf = (file, label) => a('/assets/' + file, label, '', ' target="_blank" rel="noopener"');
  return [
    '<header class="site-header unified-header" data-alt-language-url="' + safe(alternate || (en ? '/' : '/en')) + '" data-has-language-equivalent="' + (alternate ? 'true' : 'false') + '"><div class="wrap site-header-inner">',
    '<a class="brand" href="' + (p || '/') + '"><span class="brand-mark" aria-hidden="true">ن</span><span class="brand-text"><b>' + t.brand + '</b><span>' + t.subtitle + '</span></span></a>',
    '<button type="button" class="nav-toggle" id="navToggle" aria-label="' + t.open + '" data-label-open="' + t.open + '" data-label-close="' + t.close + '" aria-expanded="false" aria-controls="siteNav"><svg class="ic-menu" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="ic-close" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>',
    '<nav class="site-nav" id="siteNav" aria-label="' + t.main + '">',
    a(p || '/', t.home), a(p + '/institutes', t.institutes), a(p + '/companies', t.companies),
    submenu(p + '/courses', t.courses, [a(p + '/courses', t.all), a('/courses/ai-for-teachers', t.teachers)]),
    a(p + '/works', t.works),
    submenu(articles, t.resources, [a(articles, t.articles), a('/#guide', t.guide), a('/#resources', t.library)]),
    submenu(p + '/about', t.about, [a(p + '/about', t.bio), pdf('nawaf-cv.pdf', t.cv), pdf('nawaf-portfolio.pdf', t.portfolio)]),
    a('/contact', t.contact, 'btn btn-red btn-sm nav-cta'),
    '<span class="header-controls" id="headerControls"></span>',
    '</nav></div></header>'
  ].join('\n');
}

module.exports = { renderSiteHeader };
