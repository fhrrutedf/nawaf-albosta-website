const fs = require('node:fs');
fs.writeFileSync('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /learn/editor.html\nSitemap: https://nawaf-albosta-website.vercel.app/sitemap.xml\n');
