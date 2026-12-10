const { guideUrl, serveGuide } = require('../lib/guide-download');
const { allowRequest } = require('../lib/request-limit');
const { supabaseFetch } = require('../lib/supabase');
const { dispatchAutomation } = require('../lib/automation');

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return serveGuide(req, res);
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const { name, email, role, consent, website, source, campaign } = parseBody(req.body);
  const roles = ['مسوّق', 'صاحب مشروع', 'صانع محتوى', 'معلّم', 'أخرى'];
  if (website || typeof name !== 'string' || name.trim().length < 2 || name.length > 100 ||
      typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !roles.includes(role) || consent !== true) {
    return res.status(400).json({ ok: false, error: 'تحقق من الحقول المطلوبة.' });
  }

  if (!(await allowRequest(req, res, 'campaign-lead', 8, 600))) return;

  const cleanPayload = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role,
    source: ['facebook', 'instagram', 'article', 'website'].includes(source) ? source : 'direct',
    campaign: typeof campaign === 'string' && campaign.trim() ? campaign.trim().slice(0, 60) : 'campaign-guide',
    consent: true
  };

  try {
    let download = guideUrl(cleanPayload.campaign === 'campaign-guide' ? 'worksheet' : 'prompts');
    let guideDownload = '';
    let guideTitle = '';
    if (!['campaign-guide', 'home-newsletter'].includes(cleanPayload.campaign)) {
      const guide = await supabaseFetch('contents?select=title,link&type=eq.guide&is_published=eq.true&slug=eq.' + encodeURIComponent(cleanPayload.campaign));
      if (!guide.ok) return res.status(503).json({ ok: false });
      const link = guide.data?.[0]?.link;
      if (typeof link === 'string' && /^https:\/\//.test(link)) {
        download = link;
        guideDownload = link;
        guideTitle = typeof guide.data[0].title === 'string' ? guide.data[0].title : '';
      } else {
        // Never silently serve the wrong guide: the chosen guide is unavailable.
        return res.status(404).json({ ok: false, error: 'الدليل المطلوب غير متاح حالياً.' });
      }
    }
    const dbRes = await supabaseFetch('leads', {
      method: 'POST',
      useSecret: true,
      headers: { Prefer: 'return=representation' },
      body: cleanPayload
    });
    if (!dbRes.ok) {
      return res.status(502).json({ ok: false, error: 'تعذّر حفظ البيانات حالياً.' });
    }

    const saved = Array.isArray(dbRes.data) ? dbRes.data[0] : cleanPayload;
    // The lead is saved — but the API must NOT answer a bare {ok:true}
    // while every notification channel failed. The true automation outcome
    // (ok/partial/failed/skipped + per-channel detail) travels in
    // `notification`, and total failure is also logged server-side.
    let automationResult;
    try {
      automationResult = await dispatchAutomation('lead.created', 'leads', { ...saved, guideDownload, guideTitle });
    } catch (err) {
      console.error('Lead notification failed', err);
      automationResult = { status: 'failed', summary: 'dispatch:error', failedChannels: ['all'], missingConfig: [] };
    }
    return res.status(200).json({
      ok: true,
      download,
      notification: {
        status: automationResult.status,
        channels: automationResult.summary,
        failedChannels: automationResult.failedChannels || [],
        missingConfig: automationResult.missingConfig || []
      }
    });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
