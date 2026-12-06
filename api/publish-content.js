const { createHash, timingSafeEqual } = require('node:crypto');
const digest = value => createHash('sha256').update(value).digest();
const githubUrl = 'https://api.github.com/repos/fhrrutedf/nawaf-albosta-website/contents/learn/content.json';

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['POST', 'PUT', 'DELETE'].includes(req.method)) {
    return res.status(405).json({ error: 'طريقة الطلب غير مدعومة.' });
  }
  const { CONTENT_EDITOR_PASSWORD, CONTENT_GITHUB_TOKEN, CONTENT_BRANCH } = process.env;
  if (!CONTENT_EDITOR_PASSWORD || !CONTENT_GITHUB_TOKEN || !CONTENT_BRANCH) {
    return res.status(503).json({ error: 'ربط لوحة النشر مع GitHub بحاجة لتفعيل المتغيرات البيئية في Vercel.' });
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
      return res.status(502).json({ error: `تعذّرت قراءة ملف المقالات من GitHub (${current.status}).` });
    }
    const file = await current.json();
    const entries = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
    const existingIndex = entries.findIndex(entry => entry.slug === slug);

    let commitMessage = '';
    if (req.method === 'POST') {
      if (existingIndex !== -1) return res.status(409).json({ error: 'الرابط مستخدم. اختر اسماً مختلفاً للرابط.' });
      entries.unshift({
        type, slug, title: title.trim(), description: description.trim(), body, link,
        date: new Date().toISOString().slice(0, 10)
      });
      commitMessage = `Publish content: ${slug}`;
    } else if (req.method === 'PUT') {
      if (existingIndex === -1) return res.status(404).json({ error: 'المادة المطلوب تعديلها غير موجودة.' });
      entries[existingIndex] = {
        ...entries[existingIndex],
        type, title: title.trim(), description: description.trim(), body, link
      };
      commitMessage = `Update content: ${slug}`;
    } else if (req.method === 'DELETE') {
      if (existingIndex === -1) return res.status(404).json({ error: 'المادة المطلوب حذفها غير موجودة.' });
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

    if (write.status === 409) return res.status(409).json({ error: 'تغيّر المحتوى أثناء الحفظ. أعد المحاولة.' });
    if (!write.ok) return res.status(502).json({ error: `GitHub رفض التحديث (${write.status}).` });

    return res.status(req.method === 'POST' ? 201 : 200).json({ ok: true, path: `/learn/${slug}/` });
  } catch {
    return res.status(502).json({ error: 'تعذّر إكمال الاتصال مع GitHub.' });
  }
};
