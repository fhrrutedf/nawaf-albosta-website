const fs = require('node:fs');
const { dirname } = require('node:path');

const robots = [
  'User-agent: *',
  'Allow: /',
  'Disallow: /api/',
  'Disallow: /learn/editor.html',
  'Disallow: /admin',
  'Disallow: /dashboard',
  '',
  'User-agent: GPTBot',
  'Allow: /',
  '',
  'User-agent: OAI-SearchBot',
  'Allow: /',
  '',
  'User-agent: PerplexityBot',
  'Allow: /',
  '',
  'User-agent: Google-Extended',
  'Allow: /',
  '',
  'User-agent: ClaudeBot',
  'Allow: /',
  '',
  'Sitemap: https://www.manasadigital.com/sitemap.xml',
  ''
].join('\n');

// Publish only browser assets. Server modules and migrations stay outside dist.
const publicFiles = [
  'index.html', 'about.html', 'works.html', 'contact.html', 'links.html',
  'privacy.html', 'programs.html', 'terms.html', 'work-with-me.html', 'homs.html',
  'admin/admin.js', 'admin/login.html',
  'admin/pricing.js', 'admin/pricing.css', 'admin/pricing-engine.js',
  'campaign/article.html', 'campaign/index.html',
  'campaign/lead.js', 'campaign/style.css',
  'courses/ai-for-teachers.html', 'tracks/marketers.html',
  'en/about.html', 'en/works.html', 'en/index.html',
  'services/ai-automation.html', 'en/services/ai-automation.html'
];
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
for (const file of publicFiles) {
  const destination = 'dist/' + file;
  fs.mkdirSync(dirname(destination), { recursive: true });
  fs.copyFileSync(file, destination);
}
require('./scripts/sync-site-headers').syncSiteHeaders('dist');
fs.cpSync('assets', 'dist/assets', { recursive: true });
fs.writeFileSync('dist/robots.txt', robots);
