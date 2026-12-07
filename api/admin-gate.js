const fs = require('node:fs');
const path = require('node:path');
const { verifySession } = require('../lib/auth');

const htmlPath = path.join(process.cwd(), 'lib', 'admin-dashboard.html');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  if (!verifySession(req)) {
    res.setHeader('Location', '/admin/login.html');
    return res.status(302).end();
  }

  try {
    const html = fs.readFileSync(htmlPath, 'utf8');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  } catch {
    return res.status(500).send('Admin template missing.');
  }
};
