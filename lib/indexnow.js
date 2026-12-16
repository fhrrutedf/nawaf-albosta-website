'use strict';
/* IndexNow: notify participating search engines (Bing, Yandex, …) when an
   article is published or updated. The key file lives at the site root
   (/<key>.txt, copied to dist by build-content.js) so engines can verify
   ownership. Notification is strictly best-effort: it never throws and
   never blocks or fails a publish. */
const INDEXNOW_KEY = '43f9fa1a58f87438cd71586fba599099';
const INDEXNOW_HOST = 'www.manasadigital.com';
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

async function notifyIndexNow(urls, fetchImpl = fetch) {
  const urlList = (Array.isArray(urls) ? urls : [urls])
    .filter(u => typeof u === 'string' && u.startsWith(`https://${INDEXNOW_HOST}/`));
  if (!urlList.length) return { ok: false, skipped: true };
  try {
    const res = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_KEY,
        keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`,
        urlList
      }),
      signal: AbortSignal.timeout(5000)
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, error: 'network' };
  }
}

module.exports = { INDEXNOW_KEY, INDEXNOW_HOST, notifyIndexNow };
