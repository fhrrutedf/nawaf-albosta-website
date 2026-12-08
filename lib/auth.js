const { createHash, createHmac, timingSafeEqual } = require('node:crypto');

const COOKIE_NAME = 'nawaf_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

const digest = value => createHash('sha256').update(String(value || '')).digest();

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || process.env.CONTENT_EDITOR_PASSWORD || '';
}

function getSigningKey() {
  const secret = process.env.ADMIN_SESSION_SECRET || getAdminPassword();
  return createHash('sha256').update(`session-key:${secret}`).digest();
}

function checkPassword(input) {
  const expected = getAdminPassword();
  if (!expected || typeof input !== 'string' || !input) return false;
  return timingSafeEqual(digest(input), digest(expected));
}

function signSessionToken() {
  const exp = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = Buffer.from(JSON.stringify({ exp }), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSigningKey()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !getAdminPassword()) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = createHmac('sha256', getSigningKey()).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isFinite(data.exp) && data.exp > Date.now();
  } catch {
    return false;
  }
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  cookieHeader.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try { out[k] = decodeURIComponent(v); } catch { return; }
    }
  });
  return out;
}

function verifySession(req) {
  const cookies = parseCookies(req.headers.cookie);
  if (verifySessionToken(cookies[COOKIE_NAME])) return true;

  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ') && checkPassword(auth.slice(7))) return true;
  return false;
}

function buildSessionCookie(token, maxAge = SESSION_TTL_SECONDS) {
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

module.exports = {
  COOKIE_NAME,
  getAdminPassword,
  checkPassword,
  signSessionToken,
  verifySession,
  buildSessionCookie
};
