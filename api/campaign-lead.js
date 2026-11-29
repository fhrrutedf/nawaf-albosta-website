module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const { name, email, role, consent, website, source } = req.body || {};
  const roles = ['مسوّق', 'صاحب مشروع', 'صانع محتوى', 'أخرى'];
  if (website || typeof name !== 'string' || name.trim().length < 2 || name.length > 100 ||
      typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !roles.includes(role) || consent !== true) {
    return res.status(400).json({ ok: false });
  }
  if (!process.env.CAMPAIGN_LEADS_WEBHOOK || !process.env.CAMPAIGN_LEADS_TOKEN) {
    return res.status(503).json({ ok: false });
  }
  try {
    const result = await fetch(process.env.CAMPAIGN_LEADS_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.CAMPAIGN_LEADS_TOKEN },
      body: JSON.stringify({
        name: name.trim(), email: email.trim().toLowerCase(), role,
        source: ['facebook', 'instagram', 'article'].includes(source) ? source : 'direct',
        campaign: 'campaign-guide', consent, submittedAt: new Date().toISOString()
      }),
      signal: AbortSignal.timeout(6000)
    });
    if (!result.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
