const { createHmac, timingSafeEqual } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { getConfig } = require('./supabase');

const guides = require('./guides');
const guideFiles = require('./guide-files');
const whatsappGuide = require('./whatsapp-guide');

const resources = {};
// Registry guides ship base64 in lib/guide-files.js (UTF-8-only publish path).
for (const guide of Object.values(guides)) {
  if (guideFiles[guide.slug]) {
    resources[guide.slug] = { base64: guideFiles[guide.slug], type: guide.type, name: guide.downloadName };
  }
}
// HTML guide file kept as a module so it ships with the function bundle.
resources['whatsapp-claude-code-chatgpt'] = {
  html: whatsappGuide,
  type: guides['whatsapp-claude-code-chatgpt'].type,
  name: guides['whatsapp-claude-code-chatgpt'].downloadName
};

function signature(resource, expires) {
  const key = process.env.GUIDE_DOWNLOAD_SECRET || getConfig(true).key;
  if (!key) throw Error('Download signing key is unavailable');
  return createHmac('sha256', key).update(`guide-download:${resource}:${expires}`).digest('hex');
}

function guideUrl(resource) {
  const expires = Math.floor(Date.now() / 1000) + 86400;
  return `/api/campaign-lead?resource=${resource}&expires=${expires}&signature=${signature(resource, expires)}`;
}

async function serveGuide(req, res) {
  const { resource, expires, signature: token } = req.query || {};
  if (!Object.hasOwn(resources, resource) || typeof expires !== 'string' || !/^\d{10}$/.test(expires) ||
      Number(expires) <= Math.floor(Date.now() / 1000) || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return res.status(403).json({ ok: false });
  }
  try {
    if (!timingSafeEqual(Buffer.from(token), Buffer.from(signature(resource, expires)))) {
      return res.status(403).json({ ok: false });
    }
    const { base64, file, html, type, name } = resources[resource];
    const bytes = base64 ? Buffer.from(base64, 'base64')
      : html ? Buffer.from(html, 'utf8')
      : await readFile(join(__dirname, file));
    res.setHeader('Content-Type', type);
    res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).send(bytes);
  } catch { return res.status(503).json({ ok: false }); }
}

module.exports = { guideUrl, serveGuide };
