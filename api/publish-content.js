const { createHash, timingSafeEqual } = require('node:crypto');
const digest = value => createHash('sha256').update(value).digest();
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({error:'طريقة الطلب غير مدعومة.'});
  const { CONTENT_EDITOR_PASSWORD, CONTENT_GITHUB_TOKEN, CONTENT_BRANCH } = process.env;
  if (!CONTENT_EDITOR_PASSWORD || !CONTENT_GITHUB_TOKEN || !CONTENT_BRANCH) {
    return res.status(503).json({error:'ربط لوحة النشر مع GitHub لسه بحاجة تفعيل.'});
  }
  const password = req.headers.authorization?.slice(7) || '';
  if (!req.headers.authorization?.startsWith('Bearer ') || !timingSafeEqual(digest(password), digest(CONTENT_EDITOR_PASSWORD))) {
    return res.status(401).json({error:'كلمة مرور النشر غير صحيحة.'});
  }
  const { type, slug, title, description, body, link = '' } = req.body || {};
  if (!['article','guide','course'].includes(type) ||
      ![[slug,80],[title,140],[description,220],[body,40000]].every(([value,max])=>typeof value==='string' && value.trim() && value.length<=max) ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || typeof link !== 'string' || link.length>2000 ||
      ((type !== 'article' || link) && !/^https:\/\/[^\s]+$/.test(link))) {
    return res.status(400).json({error:'راجع الحقول، واستخدم رابط HTTPS للدليل أو التسجيل.'});
  }
  const url = 'https://api.github.com/repos/fhrrutedf/nawaf-albosta-website/contents/learn/content.json';
  const headers = { Authorization:`Bearer ${CONTENT_GITHUB_TOKEN}`, Accept:'application/vnd.github+json', 'Content-Type':'application/json' };
  try {
    const current = await fetch(url+'?ref='+encodeURIComponent(CONTENT_BRANCH), {headers,signal:AbortSignal.timeout(8000)});
    if (!current.ok) return res.status(502).json({error: 'تعذّرت قراءة ملف المقالات من GitHub (' + current.status + '). تحقّق من رمز GitHub، ومن أن فرع النشر هو main. النص بقي في النموذج.'});
    const file = await current.json();
    const entries = JSON.parse(Buffer.from(file.content,'base64').toString('utf8'));
    if (entries.some(entry=>entry.slug===slug)) return res.status(409).json({error:'الرابط مستخدم. اختر اسماً مختلفاً للرابط.'});
    entries.unshift({type, slug, title:title.trim(),description:description.trim(),body,link,date:new Date().toISOString().slice(0,10)});
    const write = await fetch(url,{method:'PUT',headers,signal:AbortSignal.timeout(8000),body:JSON.stringify({
      branch:CONTENT_BRANCH, sha:file.sha,message:`Publish content: ${slug}`,
      content:Buffer.from(JSON.stringify(entries,null,2)+'\n','utf8').toString('base64')
    })});
    if (write.status===409) return res.status(409).json({error:'تغيّر المحتوى أثناء النشر. اضغط نشر مرة ثانية.'});
    if (!write.ok) return res.status(502).json({error: 'GitHub رفض حفظ المقال (' + write.status + '). تحقّق من صلاحية Contents: Read and write لهذا المستودع ومن قواعد فرع main. النص بقي في النموذج.'});
    return res.status(201).json({path:`/learn/${slug}/`});
  } catch {
    return res.status(502).json({error:'تعذّر إكمال الاتصال مع GitHub. النص بقي في النموذج.'});
  }
};
