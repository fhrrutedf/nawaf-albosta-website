const { getAdminPassword, checkPassword, signSessionToken, buildSessionCookie } = require('../lib/auth');

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const list = (attempts.get(ip) || []).filter(ts => now - ts < WINDOW_MS);
  attempts.set(ip, list);
  return list.length >= MAX_ATTEMPTS;
}

function recordFailure(ip) {
  const now = Date.now();
  const list = (attempts.get(ip) || []).filter(ts => now - ts < WINDOW_MS);
  list.push(now);
  attempts.set(ip, list);
}

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildSessionCookie('', 0));
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'الطريقة غير مدعومة.' });
  }

  if (!getAdminPassword()) {
    return res.status(503).json({ ok: false, error: 'متغير ADMIN_PASSWORD غير مضبوط في Vercel.' });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.setHeader('Retry-After', '900');
    return res.status(429).json({ ok: false, error: 'محاولات دخول كثيرة. انتظر 15 دقيقة ثم أعد المحاولة.' });
  }

  const { password = '' } = parseBody(req.body);
  if (!checkPassword(password)) {
    recordFailure(ip);
    return res.status(401).json({ ok: false, error: 'كلمة المرور غير صحيحة.' });
  }

  attempts.delete(ip);
  const token = signSessionToken();
  res.setHeader('Set-Cookie', buildSessionCookie(token));
  return res.status(200).json({ ok: true });
};
