const { createHash } = require('node:crypto');
const { supabaseFetch } = require('./supabase');

async function allowRequest(req, res, scope, limit, windowSeconds) {
  const forwardedIp = req.headers['x-vercel-forwarded-for'];
  const ip = (typeof forwardedIp === 'string' && forwardedIp.split(',')[0].trim()) ||
    req.socket?.remoteAddress || 'unknown';
  const bucket = createHash('sha256').update(scope + ':' + ip).digest('hex');
  try {
    const result = await supabaseFetch('rpc/consume_request_limit', {
      method: 'POST',
      useSecret: true,
      body: { bucket_key: bucket, window_seconds: windowSeconds, max_hits: limit }
    });
    if (result.ok && result.data === true) return true;
    if (result.ok && result.data === false) {
      res.setHeader('Retry-After', String(windowSeconds));
      res.status(429).json({ ok: false, error: 'محاولات كثيرة. حاول لاحقاً.' });
      return false;
    }
    console.error('Rate limiter unavailable', { scope, status: result.status, code: result.data?.code });
  } catch {
    console.error('Rate limiter connection failed', { scope });
  }
  res.status(503).json({ ok: false, error: 'الخدمة غير متاحة مؤقتاً.' });
  return false;
}

module.exports = { allowRequest };
