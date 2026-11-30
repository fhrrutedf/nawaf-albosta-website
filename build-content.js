const fs = require('node:fs');
const origin = 'https://nawaf-albosta-website.vercel.app';
const author = 'نواف البوسطة';
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const entries = JSON.parse(fs.readFileSync('learn/content.json', 'utf8'));
const page = (title, description, path, body, schema) => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | ${author}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${origin}${path}"><link rel="stylesheet" href="/campaign/style.css">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}">
${schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g,'\\u003c') + '</script>' : ''}
<style>.article-text{white-space:pre-wrap;overflow-wrap:anywhere} article+article{margin-top:16px}</style>
</head><body><main><header><nav aria-label="التنقّل الرئيسي"><a href="/">نواف البوسطة</a> · <a href="/learn/">المقالات والأدلة</a> · <a href="/courses/">الكورسات</a> · <a href="/#/programs">تدريب المعاهد</a> · <a href="/#automation">أتمتة الشركات</a></nav></header><h1>${escape(title)}</h1>${body}</main></body></html>`;
const groups = [['article','المقالات'],['guide','الأدلة والقوالب'],['course','الكورسات']];
const card = item => `<article><h3><a href="${escape(item.path)}">${escape(item.title)}</a></h3><p>${escape(item.description)}</p></article>`;
const featured = [
  { type:'article', title:'كيف تحوّل المنشور إلى فرصة تواصل؟', path:'/campaign/article.html', description:'من المنشور إلى التسجيل وقياس الاهتمام.' },
  { type:'guide', title:'دليل تخطيط أول حملة', path:'/campaign/', description:'ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.' },
  { type:'course', title:'الذكاء الاصطناعي للمعلمين', path:'/#/courses', description:'كورس مسجّل لتطبيق الذكاء الاصطناعي في التحضير والشرح والتقييم.' }
];
const paths = ['/', '/learn/', '/courses/', '/campaign/', '/campaign/article.html'];
for (const item of entries) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) throw Error('Invalid content slug');
  item.path = `/learn/${item.slug}/`;
  const body = `<article><p>${escape(author)} · <time datetime="${escape(item.date)}">${escape(item.date)}</time></p>
<div class="article-text">${escape(item.body)}</div>
${item.link && /^https:\/\//.test(item.link) ? `<a class="button" href="${escape(item.link)}">${item.type === 'guide' ? 'تحميل الدليل' : 'التفاصيل والتسجيل'}</a>` : ''}</article>`;
  fs.mkdirSync(`learn/${item.slug}`, {recursive:true});
  fs.writeFileSync(`learn/${item.slug}/index.html`, page(item.title,item.description,item.path,body,item.type === 'article' ? {
    '@context':'https://schema.org','@type':'Article',headline:item.title,description:item.description,
    datePublished:item.date,author:{'@type':'Person',name:author,url:origin},mainEntityOfPage:origin+item.path
  } : null));
  paths.push(item.path);
}
const list = type => [...entries,...featured].filter(item=>item.type===type).map(card).join('');
fs.writeFileSync('learn/index.html', page('تعلّم مجاناً','مقالات وأدلة عملية عن الذكاء الاصطناعي في الشغل اليومي.','/learn/',
  '<article><h2>ابدأ بالدليل العام</h2><p>خمسة برومبتات لتجربة الذكاء الاصطناعي في شغلك اليومي.</p><a class="button" href="/#guide">حمّل الدليل العام</a></article>' +
  groups.slice(0,2).map(([type,label])=>`<section><h2>${label}</h2>${list(type)}</section>`).join('')));
fs.mkdirSync('courses',{recursive:true});
fs.writeFileSync('courses/index.html',page('الكورسات','تصفّح كورسات نواف البوسطة في الذكاء الاصطناعي.','/courses/',list('course')));
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>`<url><loc>${origin}${path}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /learn/editor.html\nSitemap: ${origin}/sitemap.xml\n`);
