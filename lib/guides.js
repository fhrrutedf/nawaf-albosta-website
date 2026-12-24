// Reusable guide registry — the permanent landing-page feature.
// A new guide = one entry here + its base64 PDF in lib/guide-files.js
// + a static page under guides/ that posts { campaign: '<slug>' }.
// The lead form, signed download and admin CRM are shared by all guides.
module.exports = {
  '10-agents': {
    slug: '10-agents',
    title: 'وكلاء ذكاء اصطناعي تبنيهم قبل ما توظّف 10',
    downloadName: '10-ai-agents-guide.pdf',
    type: 'application/pdf'
  },
  '10-employees': {
    slug: '10-employees',
    title: 'موظفين ذكاء اصطناعي لشركتك 10',
    downloadName: '10-ai-employees-guide.pdf',
    type: 'application/pdf'
  },
  'faceless-series': {
    slug: 'faceless-series',
    title: 'اعمل مسلسلاً قصيراً بالذكاء الاصطناعي بلا ما تظهر بوجهك',
    downloadName: 'faceless-series-guide.pdf',
    type: 'application/pdf'
  },
  'whatsapp-claude-code-chatgpt': {
    slug: 'whatsapp-claude-code-chatgpt',
    title: 'اربط واتساب بـ Claude Code وChatGPT',
    downloadName: 'whatsapp-claude-code-chatgpt-guide.html',
    type: 'text/html; charset=utf-8'
  }
};
