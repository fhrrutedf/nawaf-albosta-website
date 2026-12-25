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
  // A named group replaces the * group for that bot, so the disallows
  // must be repeated here or AI crawlers could crawl /api/ and /admin.
  ...['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'Google-Extended', 'ClaudeBot', 'CCBot', 'Meta-ExternalAgent'].flatMap(bot => [
    `User-agent: ${bot}`,
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /learn/editor.html',
    'Disallow: /admin',
    'Disallow: /dashboard',
    ''
  ]),
  '',
  'Sitemap: https://www.manasadigital.com/sitemap.xml',
  ''
].join('\n');

// Publish only browser assets. Server modules and migrations stay outside dist.
const publicFiles = [
  'consultation.html', 'admin/consultations.js',
  'index.html', 'about.html', 'works.html', 'contact.html', 'links.html',
  'privacy.html', 'programs.html', 'terms.html', 'work-with-me.html', 'homs.html',
  'admin/admin.js', 'admin/login.html',
  'admin/pricing.js', 'admin/pricing.css', 'admin/pricing-engine.js',
  'campaign/article.html', 'guides/first-campaign.html', 'guides/index.html', '404.html',
  'campaign/lead.js', 'campaign/style.css',
  'guides/10-agents.html', 'guides/10-employees.html', 'guides/faceless-series.html', 'guides/lead.js', 'guides/whatsapp-claude-code-chatgpt.html',
  'courses/ai-for-teachers.html', 'courses/ai-founder.html', 'courses/idea-to-dollar.html', 'courses/gen-ai-marketing.html', 'courses/ai-stack-for-ceos.html', 'courses/ai-automation-for-marketing.html', 'courses/agentic-ai-for-executives.html', 'courses/vibe-coding-mastery.html', 'tracks/marketers.html',
  'en/about.html', 'en/works.html', 'en/index.html',
  'industries/real-estate.html', 'industries/ecommerce.html',
  'services/index.html', 'services/whatsapp-customer-service.html', 'services/lead-qualification-sales.html',
  'services/ai-automation.html', 'services/ai-agents.html', 'companies/decision-guide.html', 'en/services/ai-automation.html',
  // IndexNow ownership key file (must be served from the site root).
  '43f9fa1a58f87438cd71586fba599099.txt'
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
// Article covers ship base64-encoded in lib/article-covers.js (the publish
// connector transports UTF-8 only); materialise the PNGs into dist/assets.
for (const [name, b64] of Object.entries(require('./lib/article-covers'))) {
  fs.writeFileSync('dist/assets/' + name, Buffer.from(b64, 'base64'));
}
fs.writeFileSync('dist/robots.txt', robots);
