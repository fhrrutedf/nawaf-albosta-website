'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { renderSiteHeader } = require('../lib/site-header');
const pages = [
  ['index.html', '/', '/en'], ['en/index.html', '/en', '/'],
  ['about.html', '/about', '/en/about'], ['en/about.html', '/en/about', '/about'],
  ['works.html', '/works', '/en/works'], ['en/works.html', '/en/works', '/works'],
  ['contact.html', '/contact'], ['homs.html', '/homs'], ['links.html', '/links/'], ['privacy.html', '/privacy.html'],
  ['terms.html', '/terms.html'], ['programs.html', '/programs'], ['work-with-me.html', '/work-with-me'],
  ['guides/first-campaign.html', '/guides/first-campaign'], ['campaign/article.html', '/campaign/article.html'],
  ['courses/ai-for-teachers.html', '/courses/ai-for-teachers'], ['tracks/marketers.html', '/tracks/marketers'],
  ['services/ai-automation.html', '/services/ai-automation', '/en/services/ai-automation'],
  ['en/services/ai-automation.html', '/en/services/ai-automation', '/services/ai-automation']
];
function syncSiteHeaders(root) {
  for (const [file, route, alternate] of pages) {
    const target = path.join(root, file);
    let html = fs.readFileSync(target, 'utf8');
    const nav = renderSiteHeader(file.startsWith('en/') ? 'en' : 'ar', route, alternate);
    const old = /<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[^>]*>[\s\S]*?<\/header>/;
    html = old.test(html) ? html.replace(old, () => nav) : html.replace(/<body\b[^>]*>/, m => m + '\n' + nav);
    if (!html.includes('/assets/site-header.css')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/site-header.css">\n</head>');
    fs.writeFileSync(target, html);
  }
}
if (require.main === module) syncSiteHeaders(path.resolve(__dirname, '..', process.argv[2] || '.'));
module.exports = { syncSiteHeaders };
