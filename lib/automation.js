const { supabaseFetch, getConfig } = require('./supabase');

async function dispatchAutomation(eventType, entityTable, payload) {
  const webhookUrl = process.env.AUTOMATION_WEBHOOK_URL || (eventType === 'lead.created' ? process.env.CAMPAIGN_LEADS_WEBHOOK : '');
  const webhookToken = process.env.AUTOMATION_WEBHOOK_TOKEN || (eventType === 'lead.created' ? process.env.CAMPAIGN_LEADS_TOKEN : '');

  if (!webhookUrl) return { dispatched: false, status: 'skipped' };

  let status = 'dispatched';
  let responseText = '';
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(webhookToken ? { Authorization: `Bearer ${webhookToken}` } : {})
      },
      body: JSON.stringify({
        event: eventType,
        table: entityTable,
        data: payload,
        timestamp: new Date().toISOString()
      }),
      signal: AbortSignal.timeout(5000)
    });
    responseText = `HTTP ${res.status}`;
    if (!res.ok) status = 'failed';
  } catch (err) {
    status = 'failed';
    responseText = err.message || 'Network error';
  }

  if (getConfig(true).hasSecret && payload && payload.id) {
    await supabaseFetch(
      `automation_events?entity_table=eq.${encodeURIComponent(entityTable)}&entity_id=eq.${encodeURIComponent(payload.id)}&event_type=eq.${encodeURIComponent(eventType)}`,
      {
        method: 'PATCH',
        useSecret: true,
        body: { webhook_status: status, webhook_response: responseText.slice(0, 500) }
      }
    ).catch(() => {});
  }

  return { dispatched: status === 'dispatched', status };
}

module.exports = { dispatchAutomation };
