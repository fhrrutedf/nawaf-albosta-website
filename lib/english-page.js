const { createHash } = require('node:crypto');
const { supabaseFetch, getConfig } = require('./supabase');

const arabic = /\p{Script=Arabic}/u;
const pending = new Map();

function escapeText(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Only translate public display text. Preserve executable scripts, form values,
// URLs and markup. Return translated text as escaped HTML in every context.
function mapDisplayText(html, change) {
  return html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/gi, token => {
    if (/^<script\b[^>]*type=["']application\/ld\+json["']/i.test(token)) {
      const start = token.indexOf('>') + 1;
      const end = token.toLowerCase().lastIndexOf('</script');
      const data = JSON.parse(token.slice(start, end), (key, value) =>
        typeof value === 'string' && ['name', 'headline', 'description', 'text', 'articleBody'].includes(key) && arabic.test(value)
          ? change(value, 'json') : value);
      return token.slice(0, start) + JSON.stringify(data).replace(/</g, '\\u003c') + token.slice(end);
    }
    if (/^<(?:script|style|!--)/i.test(token)) return token;
    if (token.startsWith('<')) {
      const descriptiveMeta = /^<meta\b/i.test(token) && /(?:name|property)="(?:description|(?:og|twitter):(?:description|title))"/i.test(token);
      return token.replace(/\s(alt|placeholder|aria-label|title|data-search|content)="([^"]*)"/gi, (original, attr, value) =>
        (attr !== 'content' || descriptiveMeta) && arabic.test(value) ? ' ' + attr + '="' + change(value) + '"' : original);
    }
    return arabic.test(token) ? token.replace(/\S(?:[\s\S]*\S)?/, change) : token;
  });
}

async function translate(strings) {
  const key = process.env.DEEPL_API_KEY;
  if (!key) throw Error('Translation is not configured');
  const host = key.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
  const translated = [];
  let batch = [];
  let size = 0;
  async function flush() {
    const response = await fetch('https://' + host + '/v2/translate', {
      method: 'POST', headers: { Authorization: 'DeepL-Auth-Key ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: batch, source_lang: 'AR', target_lang: 'EN-US' }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw Error('Translation service unavailable');
    const { translations } = await response.json();
    if (!Array.isArray(translations) || translations.length !== batch.length ||
        translations.some(row => typeof row?.text !== 'string' || !row.text.trim())) throw Error('Incomplete translation');
    translated.push(...translations.map(row => row.text));
    batch = [];
    size = 0;
  }
  for (const string of strings) {
    const bytes = Buffer.byteLength(JSON.stringify(string)) + 1;
    if (batch.length && (batch.length === 50 || size + bytes > 110000)) await flush();
    batch.push(string);
    size += bytes;
  }
  if (batch.length) await flush();
  return translated;
}

async function dictionary(strings, cacheKey) {
  const hasDb = getConfig(true).hasSecret;
  if (hasDb) {
    const result = await supabaseFetch('site_settings?select=value&key=eq.' + cacheKey, { useSecret: true });
    const cached = result.data?.[0]?.value;
    if (Array.isArray(cached) && cached.length === strings.length && cached.every(s => typeof s === 'string')) return cached;
  }
  const translations = await translate(strings);
  if (hasDb) {
    await supabaseFetch('site_settings?on_conflict=key', {
      useSecret: true, method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' },
      body: { key: cacheKey, value: translations }
    }).catch(() => {});
  }
  return translations;
}

async function englishPage(html) {
  html = html.replace(/<option>([^<>]+)<\/option>/g, '<option value="$1">$1</option>');
  const strings = new Set();
  mapDisplayText(html, value => { strings.add(value); return value; });
  if (!strings.size) return html;
  const list = [...strings];
  const cacheKey = 'en_v1_' + createHash('sha256').update(JSON.stringify(list)).digest('hex');
  if (!pending.has(cacheKey)) pending.set(cacheKey, dictionary(list, cacheKey).finally(() => pending.delete(cacheKey)));
  const translated = await pending.get(cacheKey);
  const lookup = new Map(list.map((s, i) => [s, translated[i]]));
  return mapDisplayText(html, (value, context) => context === 'json' ? lookup.get(value) : escapeText(lookup.get(value)));
}
module.exports = { englishPage };
