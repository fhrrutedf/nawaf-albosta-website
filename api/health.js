// Health check: proves the function runtime is up and whether Supabase is
// configured. Returns no secrets and no data — safe to call publicly.
const { getConfig } = require('../lib/supabase');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false });
  }
  const config = getConfig(false);
  return res.status(200).json({
    ok: true,
    time: new Date().toISOString(),
    supabaseConfigured: Boolean(config.url && config.key)
  });
};
