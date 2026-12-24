// Reusable guide registry — the permanent landing-page feature.
// A new guide = one entry here + its base64 PDF in lib/guide-files.js
// + a static page under guides/ that posts { campaign: '<slug>' }.
// The lead form, signed download and admin CRM are shared by all guides.
module.exports = {
  '10-agents': {
    slug: '10-agents',
    title: '10 وكلاء ذكاء اصطناعي تبنيهم قبل ما توظّف',
    downloadName: '10-ai-agents-guide.pdf',
    type: 'application/pdf'
  },
  '10-employees': {
    slug: '10-employees',
    title: '10 موظفين ذكاء اصطناعي لشركتك',
    downloadName: '10-ai-employees-guide.pdf',
    type: 'application/pdf'
  },
  'faceless-series': {
    slug: 'faceless-series',
    title: 'اعمل مسلسلاً قصيراً بالذكاء الاصطناعي بلا ما تظهر بوجهك',
    downloadName: 'faceless-series-guide.pdf',
    type: 'application/pdf'
  }
};
