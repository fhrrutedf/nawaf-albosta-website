const { allowRequest } = require('../lib/request-limit');
const { getAdminPassword, checkPassword, signSessionToken, buildSessionCookie } = require('../lib/auth');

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

  if (!(await allowRequest(req, res, 'login', 5, 900))) return;

  const { password = '' } = parseBody(req.body);
  if (!checkPassword(password)) {
    return res.status(401).json({ ok: false, error: 'كلمة المرور غير صحيحة.' });
  }

  const token = signSessionToken();
  res.setHeader('Set-Cookie', buildSessionCookie(token));
  return res.status(200).json({ ok: true });
};
