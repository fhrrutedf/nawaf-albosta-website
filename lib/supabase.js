function getConfig(useSecret = false) {
  const configuredUrl = process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const productionUrl = process.env.VERCEL_ENV === 'production' ? 'https://bhfcrorgvvpmexcfnbwd.supabase.co' : '';
  const url = (configuredUrl || productionUrl).replace(/\/+$/, '');
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
  const secretKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const key = useSecret ? secretKey : (publishableKey || secretKey);
  return { url, key, hasSecret: Boolean(secretKey) };
}

async function supabaseFetch(path, { method = 'GET', body, useSecret = false, headers = {}, timeoutMs = 6000 } = {}) {
  const { url, key } = getConfig(useSecret);
  if (!url || !key) return { ok: false, status: 503, data: null };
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
