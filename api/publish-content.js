const { supabaseFetch, getConfig } = require('../lib/supabase');
const { dispatchAutomation } = require('../lib/automation');
const { verifySession, getAdminPassword } = require('../lib/auth');
const { notifyIndexNow } = require('../lib/indexnow');

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

function sanitizeFaqs(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(item => item && typeof item.q === 'string' && typeof item.a === 'string' && item.q.trim() && item.a.trim())
    .slice(0, 20)
    .map(item => ({ q: item.q.trim().slice(0, 300), a: item.a.trim().slice(0, 1500) }));
}

const githubUrl = 'https://api.github.com/repos/fhrrutedf/nawaf-albosta-website/contents/learn/content.json';

// Shape of one entry in the bundled fallback (learn/content.json) — identical
// to the mapping in api/content-page.js so the fallback renders exactly like
// the Supabase copy, with all SEO fields.
function toFallbackEntry(source) {
  const row = source || {};
  const enData = row.en_data && typeof row.en_data === 'object' ? row.en_data
    : (row.en_title ? { title: String(row.en_title).trim(), description: String(row.en_description || '').trim(), body: String(row.en_body || '').trim() } : {});
  return {
    type: row.type || 'article',
    slug: row.slug || '',
    title: String(row.title || '').trim(),
    description: String(row.description || '').trim(),
    body: row.body || '',
    link: row.link || '',
    cover_image: row.cover_image || '',
    cover_alt: row.cover_alt || '',
    og_image: row.og_image || '',
    meta_title: row.meta_title || '',
    meta_description: row.meta_description || '',
    tldr: row.tldr || '',
    faqs: sanitizeFaqs(row.faqs),
    price: row.price || '',
    course_data: row.course_data && typeof row.course_data === 'object' ? row.course_data : {},
    en_data: enData,
    date: (row.published_at || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
    updated_at: row.updated_at ? String(row.updated_at).slice(0, 10) : ((row.published_at || '').slice(0, 10) || '')
  };
}

// Best-effort refresh of the bundled fallback after a successful Supabase
// write. Never throws and never fails the publish: on any problem it returns
// { ok: false } so the caller can warn instead of failing.
async function syncToGitHub(method, source, slug) {
  const { CONTENT_GITHUB_TOKEN, CONTENT_BRANCH = 'main' } = process.env;
  if (!CONTENT_GITHUB_TOKEN) return { skipped: true };
  const headers = {
    Authorization: `Bearer ${CONTENT_GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };
  try {
    const current = await fetch(githubUrl + '?ref=' + encodeURIComponent(CONTENT_BRANCH), {
      headers,
      signal: AbortSignal.timeout(8000)
    });
    if (!current.ok) {
      return { ok: false, error: `تعذّرت قراءة ملف المقالات من GitHub (${current.status}). تحقّق من CONTENT_GITHUB_TOKEN.` };
    }
    const file = await current.json();
    const entries = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    const existingIndex = entries.findIndex(entry => entry.slug === slug);
    let commitMessage = '';
    if (method === 'POST') {
      if (existingIndex !== -1) return { ok: false, error: 'المادة موجودة أصلاً في النسخة الاحتياطية.' };
      entries.unshift(toFallbackEntry(source));
      commitMessage = `Publish content: ${slug}`;
    } else if (method === 'PUT') {
      const entry = toFallbackEntry(source);
      if (existingIndex === -1) entries.unshift(entry);
      else {
        // Preserve code-shipped enrichment (covers, EN translation, meta)
        // when the database row does not carry it yet — an admin edit must
        // not wipe the bundled cover/EN back to empty.
        const prev = entries[existingIndex];
        for (const field of ['cover_image', 'cover_alt', 'og_image', 'meta_title', 'meta_description', 'tldr']) {
          if (!entry[field] && prev[field]) entry[field] = prev[field];
        }
        if ((!entry.faqs || !entry.faqs.length) && prev.faqs?.length) entry.faqs = prev.faqs;
        if (!entry.en_data?.title && prev.en_data?.title) entry.en_data = prev.en_data;
        entries[existingIndex] = { ...prev, ...entry };
      }
      commitMessage = `Update content: ${slug}`;
    } else if (method === 'DELETE') {
      if (existingIndex === -1) return { ok: true };
      entries.splice(existingIndex, 1);
      commitMessage = `Delete content: ${slug}`;
    } else {
      return { ok: false, error: 'طريقة غير مدعومة.' };
    }
    const write = await fetch(githubUrl, {
      method: 'PUT',
      headers,
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        branch: CONTENT_BRANCH,
        sha: file.sha,
        message: commitMessage,
        content: Buffer.from(JSON.stringify(entries, null, 2) + '\n', 'utf8').toString('base64')
      })
    });
    if (!write.ok) {
      return {
        ok: false,
        error: write.status === 409
          ? 'تغيّر المحتوى أثناء النشر. ستُحدَّث النسخة الاحتياطية عند النشر التالي.'
          : `GitHub رفض حفظ النسخة الاحتياطية (${write.status}). تحقّق من صلاحية CONTENT_GITHUB_TOKEN.`
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'تعذّر الاتصال بـ GitHub أثناء تحديث النسخة الاحتياطية.' };
  }
}

async function syncToSupabase(method, payload) {
  if (!getConfig(true).hasSecret) return { skipped: true };
  const {
    type, slug, title, description, body, link = '', cover_image = '',
    meta_title = '', meta_description = '', tldr = '', faqs = [],
    cover_alt = '', og_image = '', price = '', course_data = {}
  } = payload;

  const extraFields = {
    cover_image: String(cover_image).trim().slice(0, 2000),
    meta_title: String(meta_title).trim().slice(0, 140),
    meta_description: String(meta_description).trim().slice(0, 220),
    tldr: String(tldr).trim().slice(0, 1200),
    faqs: sanitizeFaqs(faqs),
    cover_alt: String(cover_alt).trim().slice(0, 200),
    og_image: String(og_image).trim().slice(0, 2000),
    price: String(price).trim().slice(0, 30),
    course_data: course_data && typeof course_data === 'object' ? course_data : {}
  };

  if (payload.en_title && payload.en_description && payload.en_body) {
    extraFields.en_data = {
      title: payload.en_title.trim(),
      description: payload.en_description.trim(),
      body: payload.en_body.trim()
    };
  }

  if (method === 'POST') {
    return supabaseFetch('contents', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: {
        type, slug, title: title.trim(), description: description.trim(), body, link,
        ...extraFields,
        is_published: true,
        published_at: new Date().toISOString().slice(0, 10)
      }
    });
  }
  if (method === 'PUT') {
    return supabaseFetch(`contents?slug=eq.${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: { type, title: title.trim(), description: description.trim(), body, link, ...extraFields }
    });
  }
  if (method === 'DELETE') {
    return supabaseFetch(`contents?slug=eq.${encodeURIComponent(slug)}`, {
      method: 'DELETE',
      useSecret: true
    });
  }
  return { ok: false };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!['POST', 'PUT', 'DELETE'].includes(req.method)) {
    return res.status(405).json({ error: 'طريقة الطلب غير مدعومة.' });
  }

  if (!getAdminPassword() || !getConfig(true).hasSecret) {
    return res.status(503).json({ error: 'أضف ADMIN_PASSWORD وSUPABASE_SECRET_KEY في Vercel.' });
  }

  if (!verifySession(req)) {
    return res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول.' });
  }

  const payload = parseBody(req.body);
  const { type, slug, title, description, body, link = '' } = payload;

  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return res.status(400).json({ error: 'الرابط المختصر (slug) غير صالح.' });
  }

  if (req.method !== 'DELETE') {
    if (!['article', 'guide', 'course'].includes(type) ||
      ![[title, 140], [description, 220], [body, 40000]].every(([value, max]) => typeof value === 'string' && value.trim() && value.length <= max) ||
      typeof link !== 'string' || link.length > 2000 ||
      ((type !== 'article' || link) && !/^https:\/\/[^\s]+$/.test(link))) {
      return res.status(400).json({ error: 'راجع الحقول، واستخدم رابط HTTPS للدليل أو التسجيل.' });
    }
  }

  if (req.method !== 'DELETE' && slug === 'ai-for-teachers') {
    return res.status(409).json({ error: 'هذا الرابط مخصّص لصفحة الكورس الحالية. اختر رابطاً آخر.' });
  }

  // Cover/OG must be renderable references (https:// or /assets/...).
  // Anything else would be silently dropped by the renderer, publishing
  // without a cover — reject loudly instead.
  if (req.method !== 'DELETE') {
    for (const field of ['cover_image', 'og_image']) {
      const value = payload[field] ?? '';
      if (typeof value !== 'string' || value.length > 2000 ||
          (value.trim() && !/^(?:https:\/\/[^\s]+|\/assets\/[^\s]+)$/.test(value.trim()))) {
        return res.status(400).json({ error: 'رابط الغلاف/صورة OG غير صالح: استخدم HTTPS أو مساراً يبدأ بـ /assets/.' });
      }
    }
  }

  const translation = ['en_title', 'en_description', 'en_body'].map(key => payload[key] ?? '');
  if (req.method !== 'DELETE' && translation.some(value => value !== '') &&
      !translation.every((value, i) => typeof value === 'string' && value.trim() && value.length <= [140, 220, 40000][i])) {
    return res.status(400).json({ error: 'أكمل العنوان والوصف والنص للنسخة الإنجليزية، أو اترك الحقول الثلاثة فارغة.' });
  }

  try {
    const dbResult = await syncToSupabase(req.method, payload);
    if (!dbResult.ok) {
      console.error('Content write failed', { method: req.method, status: dbResult.status, code: dbResult.data?.code });
      const duplicate = dbResult.status === 409;
      return res.status(duplicate ? 409 : 502).json({ error: duplicate ? 'الرابط مستخدم. اختر اسماً مختلفاً للرابط.' : 'تعذّر حفظ المحتوى في Supabase.' });
    }
    if (req.method === 'PUT' && !dbResult.data?.length) {
      return res.status(404).json({ error: 'المادة المطلوب تعديلها غير موجودة.' });
    }

    const saved = Array.isArray(dbResult.data) ? dbResult.data[0] : null;
    let automationResult = null;
    if (req.method === 'POST' && dbResult.ok) {
      // The content is published — but the response must carry the true
      // automation outcome (ok/partial/failed/skipped + per-channel detail),
      // never a silent success while every channel failed.
      try {
        automationResult = await dispatchAutomation('content.published', 'contents', saved || payload);
      } catch (err) {
        console.error('Content notification failed', err);
        automationResult = { status: 'failed', summary: 'dispatch:error', failedChannels: ['all'], missingConfig: [] };
      }
    }

    // Refresh the bundled fallback (learn/content.json) so it never drifts
    // from Supabase again. Best-effort only: a GitHub failure warns, it
    // never fails a publish that already succeeded in Supabase.
    let githubSync = 'skipped';
    let githubWarning = '';
    try {
      const gh = await syncToGitHub(req.method, saved || payload, slug);
      githubSync = gh.ok ? 'ok' : (gh.skipped ? 'skipped' : 'failed');
      githubWarning = gh.ok || gh.skipped ? '' : (gh.error || 'تعذّر تحديث النسخة الاحتياطية على GitHub.');
      if (!gh.ok) console.error('GitHub fallback sync failed', { method: req.method, slug, skipped: Boolean(gh.skipped), error: gh.error });
    } catch (error) {
      githubSync = 'failed';
      githubWarning = 'تعذّر تحديث النسخة الاحتياطية على GitHub.';
      console.error('GitHub fallback sync failed', { method: req.method, slug, error: String(error && error.message || error) });
    }

    const publicPath = type === 'course' ? `/courses/${slug}` : `/blog/${slug}`;

    // IndexNow: tell participating search engines about the new/updated URL
    // (plus its EN twin when a translation was submitted). Best-effort only —
    // a failed notification never fails a publish that already succeeded.
    let indexNow = 'skipped';
    if (req.method === 'POST' || req.method === 'PUT') {
      try {
        const urls = [`https://www.manasadigital.com${publicPath}`];
        if (payload.en_title && payload.en_description && payload.en_body && type !== 'course') {
          urls.push(`https://www.manasadigital.com/en${publicPath}`);
        }
        const ping = await notifyIndexNow(urls);
        indexNow = ping.ok ? 'ok' : (ping.skipped ? 'skipped' : 'failed');
        if (!ping.ok) console.error('IndexNow notification failed', { method: req.method, slug, status: ping.status || ping.error });
      } catch (error) {
        indexNow = 'failed';
        console.error('IndexNow notification failed', { method: req.method, slug, error: String(error && error.message || error) });
      }
    }
    return res.status(req.method === 'POST' ? 201 : 200).json({
      ok: true,
      path: publicPath,
      githubSync,
      indexNow,
      ...(githubWarning ? { githubWarning } : {}),
      ...(automationResult ? {
        notification: {
          status: automationResult.status,
          channels: automationResult.summary,
          failedChannels: automationResult.failedChannels || [],
          missingConfig: automationResult.missingConfig || []
        }
      } : {})
    });
  } catch {
    return res.status(502).json({ error: 'تعذّر إكمال الاتصال أثناء الحفظ.' });
  }
};
