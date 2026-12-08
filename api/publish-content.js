const { supabaseFetch, getConfig } = require('../lib/supabase');
const { dispatchAutomation } = require('../lib/automation');
const { verifySession, getAdminPassword } = require('../lib/auth');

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

    if (req.method === 'POST' && dbResult.ok) {
      const saved = Array.isArray(dbResult.data) ? dbResult.data[0] : payload;
      await dispatchAutomation('content.published', 'contents', saved).catch(() => console.error('Content notification failed'));
    }

    const publicPath = type === 'article' ? `/blog/${slug}` : type === 'course' ? `/courses/${slug}` : `/learn/${slug}/`;
    return res.status(req.method === 'POST' ? 201 : 200).json({ ok: true, path: publicPath });
  } catch {
    return res.status(502).json({ error: 'تعذّر إكمال الاتصال أثناء الحفظ.' });
  }
};
