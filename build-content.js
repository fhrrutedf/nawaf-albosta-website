const fs = require('node:fs');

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
  'Sitemap: https://nawaf-albosta-website.vercel.app/sitemap.xml',
  ''
].join('\n');

fs.writeFileSync('robots.txt', robots);
