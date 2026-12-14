/* Internal Pricing Engine API — owner session only.
   Storage: site_settings key 'pricing_engine_v1' (JSONB) via the secret key.
   Fallback if that table is absent: an UNPUBLISHED contents row
   (slug 'pricing-engine-internal', is_published=false) — public content APIs
   filter is_published=true and RLS only exposes published rows, so internal
   pricing never reaches visitors. Proper tables are defined in
   supabase/migrations/20261215000000_pricing_engine.sql for when it is applied. */
const { supabaseFetch, getConfig } = require('../lib/supabase');
const { verifySession } = require('../lib/auth');
const { defaultState } = require('../lib/pricing-seed');

const KEY = 'pricing_engine_v1';
const FALLBACK_SLUG = 'pricing-engine-internal';

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') { try { return JSON.parse(body); } catch { return {}; } }
  return body;
}

async function readState() {
  const r = await supabaseFetch(`site_settings?select=value&key=eq.${KEY}`, { useSecret: true });
  if (r.ok && Array.isArray(r.data) && r.data[0] && r.data[0].value) {
    return { state: r.data[0].value, storage: 'site_settings' };
  }
  const c = await supabaseFetch(
    `contents?select=body&slug=eq.${FALLBACK_SLUG}&is_published=eq.false&limit=1`, { useSecret: true });
  if (c.ok && Array.isArray(c.data) && c.data[0] && c.data[0].body) {
    try { return { state: JSON.parse(c.data[0].body), storage: 'contents-fallback' }; } catch { /* fall through */ }
  }
  return { state: null, storage: r.ok ? 'site_settings' : 'contents-fallback' };
}

async function writeState(state) {
  const save = await supabaseFetch('site_settings?on_conflict=key', {
    method: 'POST', useSecret: true,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: { key: KEY, value: state, updated_at: new Date().toISOString() }
  });
  if (save.ok) return 'site_settings';
  const row = {
    type: 'guide', slug: FALLBACK_SLUG, title: 'Pricing Engine (internal)',
    description: 'Internal pricing state — never published.',
    body: JSON.stringify(state), is_published: false
  };
  const up = await supabaseFetch('contents?on_conflict=slug', {
    method: 'POST', useSecret: true,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: row
  });
  if (up.ok) return 'contents-fallback';
  return null;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!verifySession(req)) {
    return res.status(401).json({ ok: false, error: 'غير مصرح. التسعير داخلي للمالك فقط.' });
  }
  if (!getConfig(true).hasSecret) {
    return res.status(503).json({ ok: false, needsSecretKey: true,
      error: 'أضف SUPABASE_SECRET_KEY في إعدادات Vercel لتشغيل محرك التسعير.' });
  }
  try {
    if (req.method === 'GET') {
      const { state, storage } = await readState();
      return res.status(200).json({ ok: true, storage, state: state || defaultState(), seeded: !state });
    }
    if (req.method === 'PUT') {
      const { state, action } = parseBody(req.body);
      if (!state || typeof state !== 'object' || !Array.isArray(state.services) || !Array.isArray(state.quotes)) {
        return res.status(400).json({ ok: false, error: 'حالة تسعير غير صالحة.' });
      }
      const prev = await readState();
      const prevVersion = prev.state ? Number(prev.state.version || 0) : 0;
      state.version = prevVersion + 1;
      state.updatedAt = new Date().toISOString();
      state.auditLog = Array.isArray(state.auditLog) ? state.auditLog.slice(-499) : [];
      state.auditLog.push({ at: state.updatedAt, by: 'owner', action: String(action || 'save').slice(0, 120), version: state.version });
      const storage = await writeState(state);
      if (!storage) return res.status(502).json({ ok: false, error: 'تعذّر حفظ بيانات التسعير في Supabase.' });
      return res.status(200).json({ ok: true, storage, version: state.version });
    }
    return res.status(405).json({ ok: false, error: 'الطريقة غير مدعومة.' });
  } catch {
    return res.status(502).json({ ok: false, error: 'تعذّر الوصول إلى Supabase.' });
  }
};
