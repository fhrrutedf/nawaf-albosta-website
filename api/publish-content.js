const { createHash, timingSafeEqual } = require('node:crypto');
const { supabaseFetch, getConfig } = require('../lib/supabase');
const { dispatchAutomation } = require('../lib/automation');

const digest = value => createHash('sha256').update(value).digest();
const githubUrl = 'https://api.github.com/repos/fhrrutedf/nawaf-albosta-website/contents/learn/content.json';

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

async function syncToGitHub(method, payload) {
  const { CONTENT_GITHUB_TOKEN, CONTENT_BRANCH = 'main' } = process.env;
  if (!CONTENT_GITHUB_TOKEN) return { skipped: true };

  const headers = {
    Authorization: `Bearer ${CONTENT_GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  const current = await fetch(githubUrl + '?ref=' + encodeURIComponent(CONTENT_BRANCH), {
    headers,
    signal: AbortSignal.timeout(8000)
  });
  if (!current.ok) {
    return {
      ok: false,
      status: 502,
      error: `تعذّرت قراءة ملف المقالات من GitHub (${current.status}). تحقّق من صلاحية CONTENT_GITHUB_TOKEN وفرع ${CONTENT_BRANCH}.`
    };
  }

  const file = await current.json();
  const entries = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
  const { type, slug, title, description, body, link = '' } = payload;
  const existingIndex = entries.findIndex(entry => entry.slug === slug);

  let commitMessage = '';
  if (method === 'POST') {
    if (existingIndex !== -1) return { ok: false, status: 409, error: 'الرابط مستخدم. اختر اسماً مختلفاً للرابط.' };
    entries.unshift({
      type, slug, title: title.trim(), description: description.trim(), body, link,
      date: new Date().toISOString().slice(0, 10)
    });
    commitMessage = `Publish content: ${slug}`;
  } else if (method === 'PUT') {
    if (existingIndex === -1) return { ok: false, status: 404, error: 'المادة المطلوب تعديلها غير موجودة.' };
    entries[existingIndex] = { ...entries[existingIndex], type, title: title.trim(), description: description.trim(), body, link };
    commitMessage = `Update content: ${slug}`;
  } else if (method === 'DELETE') {
    if (existingIndex === -1) return { ok: false, status: 404, error: 'المادة المطلوب حذفها غير موجودة.' };
    entries.splice(existingIndex, 1);
    commitMessage = `Delete content: ${slug}`;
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
      status: write.status === 409 ? 409 : 502,
      error: write.status === 409
        ? 'تغيّر المحتوى أثناء النشر. اضغط نشر مرة ثانية.'
        : `GitHub رفض حفظ المقال (${write.status}). تحقّق من صلاحية Contents: Read and write في CONTENT_GITHUB_TOKEN، أو أضف SUPABASE_SECRET_KEY في Vercel.`
    };
  }
  return { ok: true, status: write.status };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['POST', 'PUT', 'DELETE'].includes(req.method)) {
    return res.status(405).json({ error: 'طريقة الطلب غير مدعومة.' });
  }

  const { CONTENT_EDITOR_PASSWORD, CONTENT_GITHUB_TOKEN } = process.env;
  if (!CONTENT_EDITOR_PASSWORD || (!CONTENT_GITHUB_TOKEN && !getConfig(true).hasSecret)) {
    return res.status(503).json({ error: 'أضف CONTENT_EDITOR_PASSWORD و(SUPABASE_SECRET_KEY أو CONTENT_GITHUB_TOKEN) في Vercel.' });
  }

  const auth = req.headers.authorization || '';
  const password = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!auth.startsWith('Bearer ') || !timingSafeEqual(digest(password), digest(CONTENT_EDITOR_PASSWORD))) {
    return res.status(401).json({ error: 'كلمة مرور النشر غير صحيحة.' });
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

  try {
    const dbResult = await syncToSupabase(req.method, payload);
    const ghResult = await syncToGitHub(req.method, payload);

    if (dbResult.skipped && ghResult.skipped) {
      return res.status(503).json({ error: 'لا يوجد مزود تخزين مفعّل.' });
    }
    if (!dbResult.ok && !ghResult.ok) {
      const msg = ghResult.error || (dbResult.data && dbResult.data.message) || `تعذّر حفظ المحتوى (DB: ${dbResult.status || 'skipped'}, GH: ${ghResult.status || 'skipped'}).`;
      return res.status(ghResult.status || dbResult.status || 502).json({ error: msg });
    }

    if (req.method === 'POST' && dbResult.ok) {
      const saved = Array.isArray(dbResult.data) ? dbResult.data[0] : payload;
      await dispatchAutomation('content.published', 'contents', saved);
    }

    const publicPath = type === 'article' ? `/blog/${slug}` : type === 'course' ? `/courses/${slug}` : `/learn/${slug}/`;
    return res.status(req.method === 'POST' ? 201 : 200).json({ ok: true, path: publicPath });
  } catch {
    return res.status(502).json({ error: 'تعذّر إكمال الاتصال أثناء الحفظ.' });
  }
};
