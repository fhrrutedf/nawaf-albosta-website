const DEFAULT_URL = 'https://bhfcrorgvvpmexcfnbwd.supabase.co';
const DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_MwuU3FjcWwJ4DMVzbeICFA_buGIliW3';

function getConfig(useSecret = false) {
  const url = (process.env.SUPABASE_URL || DEFAULT_URL).replace(/\/+$/, '');
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || DEFAULT_PUBLISHABLE_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const key = useSecret && secretKey ? secretKey : publishableKey;
  return { url, key, hasSecret: Boolean(secretKey) };
}

async function supabaseFetch(path, { method = 'GET', body, useSecret = false, headers = {}, timeoutMs = 6000 } = {}) {
  const { url, key } = getConfig(useSecret);
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...headers
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeoutMs)
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  return { ok: res.ok, status: res.status, data };
}

module.exports = { getConfig, supabaseFetch };
