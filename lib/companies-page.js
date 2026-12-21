'use strict';
/* صفحة الشركات /companies (و /en/companies) — إعادة بناء كاملة 2026-12-15.
   المحتوى عربي/إنجليزي من مصدر واحد (أزواج L(ar,en)) حتى لا تنحرف النسختان.
   قواعد ثابتة: لا أسعار خدمات، لا عملاء/نتائج مخترعة، الأرقام المعتمدة فقط
   (+800 متدرب، ~90 دورة، ~130 ورشة)، النماذج التفاعلية بيانات وهمية موسومة
   صراحةً وتعمل محلياً في المتصفح (assets/companies-tools.js) بلا تخزين وبلا
   طلبات خارجية. الصفحة تُقرأ كاملة بلا JavaScript؛ التفاعل تحسين إضافي. */

const WA_NUMBER = '963985323170';
const waLink = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

/* قيم نوع الخدمة عربية ثابتة في الواجهتين (تتسق مع لوحة الإدارة و
   api/workshop-request.js allowedServices)؛ التسميات الإنجليزية للعرض فقط.
   رسائل واتساب مسبقة لكل خدمة. */
const COMPANY_SERVICES = [
  { value: 'جلسة استشارية مجانية للشركات', en: 'Free consultation (30 minutes)',
    waAr: 'مرحباً نواف، أريد حجز استشارة مجانية لشركتي لمناقشة تدريب الفريق أو أتمتة العمليات.',
    waEn: 'Hello Nawaf, I would like to book a free consultation for my company to discuss team training or process automation.' },
  { value: 'تدريب الموظفين والقيادات', en: 'Employee & leadership training',
    waAr: 'مرحباً نواف، أريد مناقشة تدريب موظفي شركتي على الذكاء الاصطناعي.',
    waEn: 'Hello Nawaf, I would like to discuss AI training for my company’s employees.' },
  { value: 'أتمتة العمليات والأنظمة الذكية', en: 'Process automation & smart systems',
    waAr: 'مرحباً نواف، أريد مناقشة أتمتة عملية في شركتي وبناء نظام ذكي لها.',
    waEn: 'Hello Nawaf, I would like to discuss automating a process in my company and building a smart system for it.' },
  { value: 'الحل المتكامل: بناء النظام وتدريب الفريق', en: 'Integrated solution: build the system & train the team',
    waAr: 'مرحباً نواف، أريد جلسة لتحديد الحل المتكامل المناسب لشركتي: بناء النظام وتدريب الفريق على استخدامه.',
    waEn: 'Hello Nawaf, I would like a session to define the right integrated solution for my company: building the system and training the team to use it.' },
  { value: 'مساعد خدمة عملاء ذكي', en: 'AI customer-service assistant',
    waAr: 'مرحباً نواف، أريد مناقشة بناء مساعد خدمة عملاء ذكي لشركتي.',
    waEn: 'Hello Nawaf, I would like to discuss building an AI customer-service assistant for my company.' },
  { value: 'نظام إدارة عملاء ومتابعة مبيعات (CRM)', en: 'CRM & sales follow-up system',
    waAr: 'مرحباً نواف، أريد مناقشة نظام إدارة عملاء ومتابعة مبيعات لشركتي.',
    waEn: 'Hello Nawaf, I would like to discuss a CRM and sales follow-up system for my company.' },
  { value: 'تقارير ولوحات مؤشرات', en: 'Reports & indicator dashboards',
    waAr: 'مرحباً نواف، أريد مناقشة أتمتة تقارير شركتي ولوحات مؤشراتها.',
    waEn: 'Hello Nawaf, I would like to discuss automating my company’s reports and indicator dashboards.' },
  { value: 'حل مخصص / غير متأكد بعد', en: 'Custom solution / not sure yet',
    waAr: 'مرحباً نواف، عندي احتياج في شركتي وأريد مساعدتك في تحديد الحل المناسب.',
    waEn: 'Hello Nawaf, I have a need in my company and would like your help defining the right solution.' }
];
const CONSULTATION = COMPANY_SERVICES[0].value;
const TRAINING = COMPANY_SERVICES[1].value;
const AUTOMATION = COMPANY_SERVICES[2].value;
const INTEGRATED = COMPANY_SERVICES[3].value;
const ASSISTANT = COMPANY_SERVICES[4].value;
const CRM = COMPANY_SERVICES[5].value;
const REPORTS = COMPANY_SERVICES[6].value;

module.exports = function createCompaniesRenderer({ page, escape, renderSectorRequest, origin, authorOf }) {
  return function renderCompaniesPage(b2bConfig = {}, lang = 'ar') {
    const isEn = lang === 'en';
    const L = (ar, en) => (isEn ? en : ar);
    const list = pairs => pairs.map(([ar, en]) => L(ar, en));
    const ul = (pairs, cls = 'check-list') => `<ul class="${cls}">${list(pairs).map(x => `<li>${escape(x)}</li>`).join('')}</ul>`;
    const formBtn = (service, labelAr, labelEn, primary = true) =>
      `<a class="button${primary ? '' : ' secondary'}" href="#companies-form" data-service="${escape(service)}">${escape(L(labelAr, labelEn))}</a>`;
    const waBtn = service => {
      const s = COMPANY_SERVICES.find(x => x.value === service);
      return `<a class="co-wa-link" href="${waLink(isEn ? s.waEn : s.waAr)}" target="_blank" rel="noopener">${escape(L('أو راسل واتساب مباشرة', 'Or message on WhatsApp'))}</a>`;
    };

    /* دراسات حالة يضبطها المالك من لوحة الإدارة — تُعرض موسومة كما هي إن
       وجدت؛ بلا دراسة افتراضية ولا نتائج مخترعة. */
    const rawStudies = Array.isArray(b2bConfig.case_studies) ? b2bConfig.case_studies : [];
    const adminStudies = isEn
      ? rawStudies.filter(s => s && s.title_en && s.before_en && s.after_en).map(s => ({ title: s.title_en, before: s.before_en, after: s.after_en }))
      : rawStudies.filter(s => s && s.title && s.before && s.after);

    /* ---------- 2) المشكلات ---------- */
    const problems = [
      [['عملاء جدد يصلون ثم يضيعون قبل أي متابعة', 'New leads arrive, then get lost before any follow-up'],
       ['تسجيل تلقائي وتصنيف وتوزيع وتنبيه عند تأخر الرد', 'Automatic capture, classification, assignment, and a delay alert'], CRM],
      [['أسئلة متكررة تستهلك وقت خدمة العملاء كل يوم', 'Repetitive questions consume customer-service time every day'],
       ['مساعد يجيب عن الأسئلة المعروفة ويحوّل الحساس إلى موظف', 'An assistant that answers known questions and hands sensitive cases to staff'], ASSISTANT],
      [['تقارير أسبوعية تُبنى يدوياً من ملفات متفرقة', 'Weekly reports built by hand from scattered files'],
       ['تقارير ولوحات مؤشرات تُولّد من بياناتك بضغطة واحدة', 'Reports and dashboards generated from your data in one click'], REPORTS],
      [['الفريق جرّب أدوات الذكاء الاصطناعي دون استخدام واثق ومنظم', 'The team tried AI tools without confident, organized use'],
       ['تدريب عملي على مهام أقسامكم نفسها مع مراجعة للمخرجات', 'Practical training on your own departments’ tasks, with output review'], TRAINING],
      [['مهام متكررة تنسخ البيانات بين الأنظمة يدوياً', 'Repetitive tasks copy data between systems by hand'],
       ['أتمتة تنقل البيانات وتُنشئ المهام والتنبيهات تلقائياً', 'Automation that moves data and creates tasks and alerts automatically'], AUTOMATION],
      [['بيانات العملاء موزعة بين محادثات وملفات وأشخاص', 'Customer data is scattered across chats, files, and people'],
       ['سجل واحد منظم بحالات ومسؤوليات واضحة لكل عميل', 'One organized record with clear status and ownership per customer'], CRM],
      [['متابعة المبيعات تعتمد على ذاكرة كل موظف', 'Sales follow-up depends on each employee’s memory'],
       ['مواعيد متابعة وتنبيهات لا تعتمد على التذكّر', 'Follow-up schedules and alerts that do not rely on memory'], CRM],
      [['اشتريتم نظاماً جديداً ولم يستخدمه الفريق فعلياً', 'You bought a new system and the team never really used it'],
       ['حل متكامل: نبني النظام ونقرّبه من شغل الفريق وندرّبه عليه', 'An integrated solution: we build the system around the team’s work and train them on it'], INTEGRATED]
    ];

    /* ---------- 3) الخدمات الثلاث ---------- */
    const trainingItems = [
      ['استخدام الذكاء الاصطناعي في مهام القسم اليومية، لا أمثلة عامة', 'Using AI in the department’s daily tasks, not generic examples'],
      ['كتابة ومراجعة الرسائل والمحتوى والعروض', 'Writing and reviewing messages, content, and proposals'],
      ['إعداد التقارير والملخصات من بيانات الشركة', 'Preparing reports and summaries from company data'],
      ['البحث والتحليل والمقارنة قبل اتخاذ القرار', 'Research, analysis, and comparison before decisions'],
      ['دعم المبيعات وخدمة العملاء بصياغات معتمدة', 'Supporting sales and customer service with approved wording'],
      ['تنظيم الاجتماعات والمهام والمتابعة', 'Organizing meetings, tasks, and follow-up'],
      ['التحقق من مخرجات الذكاء الاصطناعي وحماية بيانات الشركة', 'Verifying AI outputs and protecting company data'],
      ['تطبيقات عملية من شغل الفريق نفسه أثناء التدريب', 'Hands-on practice on the team’s own work during training'],
      ['مواد مرجعية وبرومبتات قابلة لإعادة الاستخدام بعد التدريب', 'Reference materials and reusable prompts after training'],
      ['متابعة بعد التدريب ضمن نطاق متفق عليه', 'Follow-up after training within an agreed scope']
    ];
    const trainingTypes = [
      ['تدريب تأسيسي', 'Foundation training', 'حتى 20 مشاركاً — بداية منظمة لفريق لم يستخدم الذكاء الاصطناعي بانتظام', 'Up to 20 participants — an organized start for a team not yet using AI regularly'],
      ['تدريب تخصصي حسب القسم', 'Department-specialized training', 'حتى 15 مشاركاً — محتوى مبني على مهام قسم واحد', 'Up to 15 participants — content built on one department’s tasks'],
      ['تدريب متقدم', 'Advanced training', 'حتى 10 مشاركين — تعمّق وتطبيقات أدق لمن لديهم أساس', 'Up to 10 participants — deeper, more precise applications for those with a base'],
      ['تدريب قيادات', 'Leadership training', 'مجموعة صغيرة — كيف تقود الإدارة التبني وتتابع الاستخدام', 'A small group — how leadership drives adoption and follows up usage'],
      ['تدريب فردي VIP', 'VIP one-to-one training', 'جلسات فردية مخصصة بالكامل لمهام شخص واحد ومسؤولياته', 'Fully personalized one-to-one sessions for one person’s tasks and responsibilities']
    ];
    const automationItems = [
      ['أتمتة استقبال طلبات العملاء وتسجيلها', 'Automating customer-request intake and recording'],
      ['نظام إدارة عملاء ومتابعة مبيعات (CRM)', 'CRM and sales follow-up system'],
      ['تنبيهات وتذكيرات متابعة لا تعتمد على الذاكرة', 'Follow-up alerts and reminders that do not rely on memory'],
      ['مساعد خدمة عملاء يجيب ويحوّل الحساس لبشري', 'A customer-service assistant that answers and escalates sensitive cases to a human'],
      ['ربط النماذج وقواعد البيانات ببعضها', 'Connecting forms and databases together'],
      ['تقارير دورية ولوحات مؤشرات للإدارة', 'Periodic reports and management dashboards'],
      ['أتمتة رسائل وبريد ضمن اعتماد بشري للخارجي', 'Message and email automation with human approval for outbound items'],
      ['إدارة مهام وموافقات داخلية بين الأقسام', 'Internal task and approval management across departments'],
      ['نقل البيانات بين أنظمتكم عبر API حيث يتوفر', 'Moving data between your systems via API where available'],
      ['معالجة مستندات وتلخيصها وتصنيفها', 'Processing, summarizing, and classifying documents'],
      ['جدولة وحجوزات وتذكيرات مواعيد', 'Scheduling, bookings, and appointment reminders'],
      ['متابعة إدارية للطلبات والفواتير وحالاتها', 'Administrative tracking of orders, invoices, and their statuses'],
      ['قاعدة معرفة داخلية يبحث فيها الفريق', 'An internal knowledge base the team can search'],
      ['لوحة متابعة واحدة لحالة العمليات', 'One dashboard for the status of operations']
    ];
    const automationStages = [
      ['فهم العملية الحالية كما تجري فعلاً', 'Understanding the current process as it actually runs'],
      ['تحديد نقطة الأتمتة الأعلى أثراً والأقل مخاطرة', 'Identifying the highest-impact, lowest-risk automation point'],
      ['تصميم سير العمل الجديد وخطوات المراجعة البشرية', 'Designing the new workflow and its human-review steps'],
      ['اختيار الأدوات المناسبة لحسابات شركتك وأنظمتها', 'Choosing tools that fit your company’s accounts and systems'],
      ['بناء النموذج الأول على نطاق صغير', 'Building the first version at a small scope'],
      ['اختبار ببيانات تجريبية أو بيانات توافقون على استخدامها', 'Testing with sample data or data you approve for use'],
      ['مراجعة بشرية واعتماد قبل أي إرسال خارجي', 'Human review and approval before any external sending'],
      ['إطلاق تدريجي على جزء من العمل أولاً', 'Gradual rollout on part of the work first'],
      ['متابعة وتحسين ضمن نطاق متفق عليه', 'Follow-up and improvement within an agreed scope']
    ];
    const integratedItems = [
      ['تشخيص العملية وتحديد أين يفيد النظام وأين يفيد التدريب', 'Diagnosing the process: where a system helps and where training helps'],
      ['تصميم حل يناسب سير عمل فريقك لا العكس', 'Designing a solution that fits your team’s workflow, not the reverse'],
      ['بناء النظام على حسابات شركتك وتحت إدارتها', 'Building the system on your company’s accounts, under its management'],
      ['ربطه بأدواتكم الحالية حيثما أمكن', 'Connecting it to your current tools where possible'],
      ['اختباره مع الفريق قبل الإطلاق', 'Testing it with the team before launch'],
      ['تدريب الفريق على النظام نفسه بمهام حقيقية', 'Training the team on the system itself with real tasks'],
      ['تدريب القيادات على متابعة الاستخدام والمؤشرات', 'Training leadership to follow up usage and indicators'],
      ['أدلة استخدام بالعربية مكتوبة لطريقة شغلكم', 'Arabic usage guides written for how you work'],
      ['برومبتات وقوالب جاهزة داخل سير العمل', 'Ready prompts and templates inside the workflow'],
      ['خطة إطلاق تدريجي بمسؤوليات واضحة', 'A gradual launch plan with clear responsibilities'],
      ['متابعة التطبيق لمدة شهر بعد الإطلاق لمعالجة ما يظهر في الاستخدام الفعلي', 'Implementation follow-up for one month after launch, addressing what real usage reveals'],
      ['قياس النتائج بعد 30 يوماً، مع تقرير نتائج وتوصيات حسب البيانات المتاحة', 'Measuring results after 30 days, with a results report and recommendations based on the available data']
    ];
    const deliverables = [
      ['نظام يعمل على حسابات شركتك وتحت إدارتها', 'A system running on your company’s accounts, under its management'],
      ['فريق مدرّب على استخدامه في مهامه الفعلية', 'A team trained to use it in their actual tasks'],
      ['دليل استخدام بالعربية', 'An Arabic usage guide'],
      ['قوالب وبرومبتات جاهزة للمهام المتكررة', 'Ready templates and prompts for recurring tasks'],
      ['صلاحيات ومسؤوليات واضحة لكل خطوة حساسة', 'Clear permissions and responsibilities for every sensitive step'],
      ['متابعة التطبيق لمدة شهر، وقياس النتائج بعد 30 يوماً مع تقرير نتائج وتوصيات حسب البيانات المتاحة', 'Implementation follow-up for one month, and measuring results after 30 days with a results report and recommendations based on the available data']
    ];

    /* ---------- 4) المقارنة (11 عنصراً، بلا أسعار) ---------- */
    const compareCols = [
      ['تدريب الموظفين والقيادات', 'Employee & leadership training'],
      ['أتمتة العمليات والأنظمة الذكية', 'Process automation & smart systems'],
      ['الحل المتكامل', 'Integrated solution']
    ];
    const compareRows = [
      [['الهدف الأساسي', 'Main goal'],
       ['رفع مهارة الفريق في استخدام الذكاء الاصطناعي', 'Raise the team’s AI skill'],
       ['تقليل العمل اليدوي المتكرر', 'Reduce repetitive manual work'],
       ['نظام يعمل وفريق يستخدمه فعلياً', 'A working system the team actually uses']],
      [['لمن يناسب أكثر', 'Best suited for'],
       ['فريق لم يبنِ عادة استخدام منظمة بعد', 'A team without an organized usage habit yet'],
       ['عملية واضحة ومتكررة تستهلك وقتاً', 'A clear, repetitive, time-consuming process'],
       ['عملية مهمة وتبنّي الفريق لها حاسم', 'An important process where team adoption is decisive']],
      [['ماذا نبني أو نقدّم', 'What we build or deliver'],
       ['تدريب عملي ومواد مرجعية وبرومبتات', 'Practical training, reference materials, and prompts'],
       ['نظام أو أتمتة على حسابات شركتك', 'A system or automation on your company’s accounts'],
       ['النظام + التدريب عليه + أدلة استخدام', 'The system + training on it + usage guides']],
      [['تدريب الفريق', 'Team training'],
       ['هو جوهر الخدمة', 'It is the core of the service'],
       ['شرح تشغيل أساسي عند التسليم', 'Basic operation walkthrough at delivery'],
       ['تدريب كامل على النظام بمهام حقيقية', 'Full training on the system with real tasks']],
      [['تغيير سير العمل', 'Workflow change'],
       ['لا تغيير مفروض؛ الفريق يطوّر طريقته', 'No imposed change; the team improves its own way'],
       ['تتغير خطوات العملية المؤتمتة', 'The automated process steps change'],
       ['يتغير سير العمل مع خطة إطلاق تدريجي', 'Workflow changes with a gradual launch plan']],
      [['الحاجة إلى بيانات الشركة', 'Need for company data'],
       ['أمثلة من مهام الفريق بموافقتكم', 'Examples from the team’s tasks, with your approval'],
       ['بيانات العملية نفسها لتشغيل النظام', 'The process data itself to run the system'],
       ['بيانات العملية + أمثلة التدريب بموافقتكم', 'Process data + training examples, with your approval']],
      [['مشاركة الإدارة', 'Management involvement'],
       ['تحديد الأقسام والأهداف ومتابعة التبني', 'Choosing departments and goals, following up adoption'],
       ['اعتماد سير العمل والصلاحيات', 'Approving the workflow and permissions'],
       ['اعتماد التصميم والإطلاق ومتابعة المؤشرات', 'Approving design and launch, following up indicators']],
      [['المخرجات عند التسليم', 'Deliverables'],
       ['فريق مدرّب + مواد وبرومبتات قابلة لإعادة الاستخدام', 'A trained team + reusable materials and prompts'],
       ['نظام يعمل + صلاحيات واضحة', 'A working system + clear permissions'],
       ['نظام + فريق مدرّب + أدلة + خطة متابعة', 'System + trained team + guides + follow-up plan']],
      [['المتابعة بعد التسليم', 'Post-delivery follow-up'],
       ['ضمن نطاق متفق عليه', 'Within an agreed scope'],
       ['ضمن نطاق متفق عليه', 'Within an agreed scope'],
       ['متابعة التطبيق لمدة شهر وقياس النتائج بعد 30 يوماً، مع تقرير نتائج وتوصيات حسب البيانات المتاحة', 'Implementation follow-up for one month and measuring results after 30 days, with a results report and recommendations based on the available data']],
      [['من أين نبدأ عادةً', 'Where we usually start'],
       ['قسم واحد أو مجموعة قيادات', 'One department or a leadership group'],
       ['عملية واحدة صغيرة وواضحة', 'One small, clear process'],
       ['عملية واحدة مهمة من التشخيص إلى الإطلاق', 'One important process, from diagnosis to launch']],
      [['الأنسب عندما', 'Choose it when'],
       ['المشكلة مهارة وثقة في الاستخدام', 'The problem is skill and confidence in use'],
       ['المشكلة وقت يضيع في تكرار واضح', 'The problem is time lost in clear repetition'],
       ['المشكلتان معاً: عملية وتبنّي فريق', 'Both problems together: process and team adoption']]
    ];

    /* ---------- 5) القطاعات ---------- */
    const sectors = [
      { id: 'real-estate', tab: ['الشركات العقارية', 'Real estate'], service: CRM, items: [
        ['تسجيل العملاء الجدد وتصنيفهم حسب الاهتمام والمنطقة', 'Capturing new leads and classifying them by interest and area'],
        ['توزيع العملاء على المستشارين بمسؤولية واضحة', 'Assigning leads to consultants with clear ownership'],
        ['تنبيهات متابعة عند تأخر الرد أو اقتراب موعد', 'Follow-up alerts when a reply is late or a date approaches'],
        ['ردود أولية بصياغات معتمدة من إدارتكم', 'First replies in wording approved by your management'],
        ['تقارير نشاط ومتابعة للإدارة', 'Activity and follow-up reports for management']] },
      { id: 'ecommerce', tab: ['التجارة الإلكترونية', 'E-commerce'], service: ASSISTANT, items: [
        ['إجابة أسئلة المنتجات والشحن والاستبدال من سياسات متجركم', 'Answering product, shipping, and exchange questions from your store policies'],
        ['تصنيف تذاكر الدعم وتحويل الحساس إلى موظف', 'Classifying support tickets and escalating sensitive ones to staff'],
        ['متابعة الطلبات وحالاتها وتنبيهات التأخير', 'Tracking orders and statuses with delay alerts'],
        ['تقارير مبيعات دورية دون تجميع يدوي', 'Periodic sales reports without manual assembly'],
        ['مسودات وصف منتجات تُراجع بشرياً قبل النشر', 'Product-description drafts reviewed by a human before publishing']] },
      { id: 'agencies', tab: ['الوكالات', 'Agencies'], service: AUTOMATION, items: [
        ['تقارير عملاء تُجمع من مصادرها بدل النسخ اليدوي', 'Client reports assembled from their sources instead of manual copying'],
        ['متابعة مهام واعتمادات بين الفريق والعميل', 'Tracking tasks and approvals between team and client'],
        ['ملخصات اجتماعات وقرارات ومسؤوليات', 'Meeting summaries with decisions and responsibilities'],
        ['مسودات محتوى أولى بمراجعة بشرية كاملة', 'First content drafts with full human review'],
        ['لوحة واحدة لحالة المشاريع والمواعيد', 'One board for project status and deadlines']] },
      { id: 'services', tab: ['الشركات الخدمية', 'Service companies'], service: AUTOMATION, items: [
        ['استقبال طلبات الخدمة وتصنيفها وتوزيعها', 'Receiving service requests, classifying and assigning them'],
        ['حجوزات وتذكيرات مواعيد للعملاء والفريق', 'Bookings and appointment reminders for clients and team'],
        ['إجابة الأسئلة المتكررة وتحويل الخاص إلى موظف', 'Answering repetitive questions and escalating private cases to staff'],
        ['متابعة بعد تقديم الخدمة بصياغات معتمدة', 'Post-service follow-up in approved wording'],
        ['تقارير طلبات وشكاوى للمراجعة والتحسين', 'Request and complaint reports for review and improvement']] },
      { id: 'admin-hr', tab: ['الإدارات والموارد البشرية', 'Administration & HR'], service: TRAINING, items: [
        ['فرز أولي للطلبات الداخلية وتوجيهها للقسم المعني', 'Initial sorting of internal requests to the right department'],
        ['تلخيص مستندات وسير ذاتية للمراجعة البشرية — دون قرارات توظيف آلية', 'Summarizing documents and CVs for human review — no automated hiring decisions'],
        ['تقارير مهام وحضور ومتابعة دورية', 'Periodic task, attendance, and follow-up reports'],
        ['قاعدة معرفة بسياسات الشركة يبحث فيها الموظفون', 'A company-policy knowledge base employees can search'],
        ['تنبيهات مواعيد ومهام إدارية متكررة', 'Alerts for recurring administrative dates and tasks']] }
    ];

    /* ---------- 7) أعمال موثقة بتصنيف صريح ---------- */
    const work = [
      { kind: ['مشروع داخلي حي', 'Live internal project'], img: '', alt: '',
        title: ['منصة مناسة ديجيتال (Manasa Digital)', 'Manasa Digital platform'],
        challenge: ['إدارة محتوى وطلبات وبرامج تدريبية من مكان واحد بدل ملفات ومحادثات متفرقة', 'Managing content, requests, and training programs from one place instead of scattered files and chats'],
        solution: ['منصة حية بموقع ولوحة إدارة ونماذج طلبات تُحفظ في قاعدة بيانات، يعمل عليها نواف ويطوّرها', 'A live platform with a website, admin dashboard, and request forms saved to a database, built and developed by Nawaf'],
        output: ['موقع منشور ولوحة تحكم ونماذج استقبال طلبات تعمل فعلياً — هذا الموقع نفسه', 'A published website, dashboard, and working request intake — this very site'],
        role: ['بناء وتطوير وتشغيل', 'Build, development, and operation'] },
      { kind: ['ورشة تدريبية', 'Training workshop'], img: '/assets/agri-automation-01.webp',
        alt: ['ورشة أتمتة المهام الزراعية في حاضنة تقانة المعلومات والاتصالات، حمص — 6 تموز 2025', 'Agricultural task automation workshop at the ICT Incubator, Homs — 6 July 2025'],
        title: ['ورشة أتمتة المهام الزراعية — حاضنة حمص', 'Agricultural Task Automation workshop — Homs Incubator'],
        challenge: ['مهندسون زراعيون يحتاجون توظيف الأتمتة في مهامهم العملية', 'Agricultural engineers needing to apply automation to their practical tasks'],
        solution: ['ورشة تطبيقية في حاضنة تقانة المعلومات والاتصالات بحمص، 6 تموز 2025', 'A hands-on workshop at the ICT Incubator in Homs, 6 July 2025'],
        output: ['تدريب مباشر على أتمتة مهام زراعية بأمثلة من مجال المشاركين', 'Live training on automating agricultural tasks with examples from participants’ field'],
        role: ['مدرب الورشة', 'Workshop trainer'] },
      { kind: ['محاضرة بدعوة', 'Invited lecture'], img: '/assets/forum-board.webp',
        alt: ['لوحة ملتقى التسويق الذي قدّم فيه نواف محاضرة بدعوة من شركة خبرة', 'Board of the marketing forum where Nawaf lectured at the invitation of Khubara company'],
        title: ['محاضرة في ملتقى التسويق بدعوة من شركة خبرة', 'Lecture at the Marketing Forum, invited by Khubara'],
        challenge: ['جمهور تسويقي واسع يحتاج تطبيقات عملية للذكاء الاصطناعي في التسويق', 'A large marketing audience needing practical AI applications in marketing'],
        solution: ['محاضرة قدّمها نواف بدعوة من شركة خبرة ضمن ملتقى التسويق', 'A lecture Nawaf delivered at Khubara’s invitation within the Marketing Forum'],
        output: ['حضور تجاوز 1100 شخص بتقدير نواف', 'Attendance above 1,100 by Nawaf’s own estimate'],
        role: ['محاضر مدعو', 'Invited lecturer'] },
      { kind: ['نموذج فريق جامعي', 'University team prototype'], img: '/assets/pulse-ring.webp',
        alt: ['لوحة عرض مشروع Pulse Ring الجماعي', 'Display board of the Pulse Ring team project'],
        title: ['Pulse Ring — نموذج فريق في جامعة الحدود الشمالية', 'Pulse Ring — team prototype at Northern Border University'],
        challenge: ['بناء نموذج أولي ضمن فريق جامعي يربط حساسات بتنبيهات آلية', 'Building a university team prototype connecting sensors to automated alerts'],
        solution: ['مشروع فريق في جامعة الحدود الشمالية؛ مساهمة نواف في جانب الأتمتة والتنبيه', 'A team project at Northern Border University; Nawaf contributed on the automation and alerting side'],
        output: ['نموذج أولي معروض — ليس منتجاً طبياً معتمداً ولا يُقدَّم كذلك', 'A displayed prototype — not a certified medical product and not presented as one'],
        role: ['عضو فريق — جانب الأتمتة', 'Team member — automation side'] },
      { kind: ['قدرات قابلة للبناء — ليست دراسة حالة', 'Buildable capabilities — not a case study'], img: '', alt: '',
        title: ['مساعدون أذكياء وأتمتة مبيعات', 'AI assistants and sales automation'],
        challenge: ['أسئلة عملاء متكررة ومتابعة مبيعات تعتمد على الذاكرة', 'Repetitive customer questions and memory-based sales follow-up'],
        solution: ['قدرات نبنيها لشركتك: مساعد يجيب من معرفة معتمدة ويحوّل الحساس لبشري، ومتابعة مبيعات بتنبيهات وحالات واضحة', 'Capabilities we build for your company: an assistant answering from approved knowledge and escalating sensitive cases, and sales follow-up with alerts and clear statuses'],
        output: ['جرّب النماذج التوضيحية التفاعلية في هذه الصفحة لترى الفكرة عملياً قبل أي التزام', 'Try the interactive illustrative demos on this page to see the idea in practice before any commitment'],
        role: ['تصميم وبناء وتدريب فريقك عليها عند التعاقد', 'Design, build, and team training upon engagement'] }
    ];

    /* ---------- 8) رحلة التعاون (7 مراحل) ---------- */
    const journey = [
      [['استشارة مجانية (30 دقيقة)', 'Free consultation (30 minutes)'], ['نفهم احتياجك ونحدد إن كان هناك اتجاه يستحق المتابعة', 'We understand your need and whether there is a direction worth pursuing']],
      [['فهم الاحتياج', 'Understanding the need'], ['من يستخدم الحل؟ وما العملية أو المهارة المستهدفة بالضبط؟', 'Who will use the solution, and which process or skill exactly is targeted?']],
      [['تحليل العملية أو مستوى الفريق', 'Analyzing the process or team level'], ['نراجع سير العمل الحالي أو مستوى الفريق لتحديد نقطة البداية', 'We review the current workflow or team level to set the starting point']],
      [['اقتراح الحل والنطاق', 'Proposing the solution and scope'], ['نقترح الأنسب: تدريب، أتمتة، أو حلاً متكاملاً — بنطاق واضح', 'We propose the best fit: training, automation, or an integrated solution — with clear scope']],
      [['عرض مخصص مكتوب', 'Written custom offer'], ['النطاق والمخرجات والجدول وآلية العمل قبل أي تنفيذ', 'Scope, deliverables, timeline, and way of working before any implementation']],
      [['تنفيذ واختبار وتدريب', 'Implementation, testing, and training'], ['بناء أو تدريب على مراحل، مع اختبار ومراجعة بشرية للحساس', 'Staged build or training, with testing and human review of sensitive steps']],
      [['تسليم ومتابعة', 'Delivery and follow-up'], ['تسليم موثق على حسابات شركتك ومتابعة ضمن نطاق متفق عليه', 'Documented delivery on your company’s accounts and follow-up within an agreed scope']]
    ];

    /* ---------- 12) الأسئلة الشائعة (17) ---------- */
    const faqList = [
      [['هل الاستشارة المجانية مجانية فعلاً؟ وما حدودها؟', 'Is the free consultation really free? What are its limits?'],
       ['نعم، 30 دقيقة أونلاين بالعربية دون التزام. هدفها فهم الاحتياج وتحديد اتجاه أولي؛ لا تشمل تدقيقاً تقنياً شاملاً ولا بناء نموذج ولا تقريراً استشارياً مفصلاً ولا سعراً نهائياً قبل فهم النطاق.', 'Yes — 30 minutes online in Arabic, with no commitment. Its goal is understanding your need and an initial direction; it does not include a full technical audit, a prototype, a detailed consulting report, or a final price before the scope is understood.']],
      [['كم مدة الاستشارة وكيف تتم؟', 'How long is the consultation and how does it happen?'],
       ['30 دقيقة أونلاين بالعربية. ترسل الطلب من النموذج أو واتساب، وننسّق الموعد معك قبل تأكيده؛ النموذج نفسه لا يحجز موعداً تلقائياً.', '30 minutes online in Arabic. You send the request via the form or WhatsApp, and we coordinate the time with you before confirming; the form itself does not book an appointment automatically.']],
      [['هل يحتاج فريقنا خبرة تقنية سابقة؟', 'Does our team need prior technical experience?'],
       ['لا. التدريب يبدأ من مستوى الفريق الفعلي، والأنظمة تُبنى لتُستخدم من غير التقنيين مع شرح وتدريب على التشغيل.', 'No. Training starts from the team’s actual level, and systems are built to be used by non-technical staff with an operation walkthrough and training.']],
      [['هل التدريب حضوري أم عن بُعد؟', 'Is training in person or remote?'],
       ['عن بُعد بالعربية بشكل أساسي، ويمكن مناقشة الحضوري حسب المكان والاحتياج والاتفاق.', 'Mainly remote, in Arabic; in-person delivery can be discussed depending on location, need, and agreement.']],
      [['كم عدد المتدربين في المجموعة الواحدة؟', 'How many trainees per group?'],
       ['التأسيسي حتى 20 مشاركاً، والتخصصي حسب القسم حتى 15، والمتقدم حتى 10، وتدريب القيادات لمجموعة صغيرة، إضافة إلى تدريب فردي VIP. العدد النهائي يُتفق عليه حسب الهدف.', 'Foundation up to 20, department-specialized up to 15, advanced up to 10, leadership for a small group, plus VIP one-to-one. The final number is agreed according to the goal.']],
      [['هل محتوى التدريب مخصص لقسمنا؟', 'Is the training content customized to our department?'],
       ['نعم في التدريب التخصصي والمتكامل: الأمثلة والتطبيقات من مهام قسمكم نفسه (مبيعات، تسويق، إدارة، موارد بشرية، خدمة عملاء)، لا أمثلة عامة.', 'Yes in specialized and integrated training: examples and practice come from your own department’s tasks (sales, marketing, administration, HR, customer service), not generic examples.']],
      [['هل تشترطون أدوات أو منصات بعينها؟', 'Do you require specific tools or platforms?'],
       ['لا. لا أداة بعينها شرطاً — لا Make ولا n8n ولا غيرهما. نختار ما يناسب حسابات شركتك وأنظمتها الحالية، ونشرح سبب الاختيار قبل التنفيذ.', 'No. No specific tool is a condition — not Make, not n8n, nor others. We choose what fits your company’s accounts and current systems, and explain the choice before implementation.']],
      [['كيف يُحدد سعر الخدمة؟', 'How is the service priced?'],
       ['لا أسعار ثابتة منشورة لأن النطاق يختلف من شركة لأخرى. بعد فهم الاحتياج نرسل عرضاً مخصصاً مكتوباً بالنطاق والمخرجات قبل أي التزام منك.', 'No fixed prices are published because scope differs by company. After understanding the need, we send a written custom offer with scope and deliverables before any commitment from you.']],
      [['كم يستغرق التنفيذ؟', 'How long does implementation take?'],
       ['يعتمد على نطاق العملية أو التدريب؛ يُحدد الجدول الزمني في العرض المخصص بعد تحليل العملية، ولا نعد بمدة قبل فهم النطاق.', 'It depends on the scope of the process or training; the timeline is set in the custom offer after process analysis, and we do not promise a duration before understanding the scope.']],
      [['هل تبقى الحسابات والبيانات باسم شركتنا وتحت إدارتها؟', 'Do accounts and data stay in our company’s name and under its management?'],
       ['نعم، هذا هو الأصل: الأنظمة تُبنى على حسابات شركتك وتحت إدارتها، ونتفق قبل التنفيذ على مكان حفظ البيانات والصلاحيات وأي مزوّد خارجي يلزم الحل.', 'Yes, that is the default: systems are built on your company’s accounts under its management, and before implementation we agree on data location, permissions, and any external provider the solution requires.']],
      [['هل يرسل النظام رسائل لعملائنا دون مراجعة بشرية؟', 'Does the system message our customers without human review?'],
       ['الخطوات الحساسة والرسائل الخارجية تخضع لاعتماد بشري من فريقك. نحدد معاً ما يمكن أن يعمل تلقائياً وما يجب أن ينتظر موافقة موظف.', 'Sensitive steps and outbound messages require human approval from your team. Together we define what may run automatically and what must wait for staff approval.']],
      [['هل يمكن البدء بعملية واحدة صغيرة؟', 'Can we start with one small process?'],
       ['نعم، وهذا ما نفضّله غالباً: عملية واحدة واضحة تختبر الفكرة على نطاق صغير قبل أي توسع.', 'Yes, and that is usually what we prefer: one clear process tests the idea at small scope before any expansion.']],
      [['لدينا نظام CRM أو أدوات حالية؛ هل يجب استبدالها؟', 'We already have a CRM or current tools; must they be replaced?'],
       ['ليس بالضرورة. نراجع ما لديكم أولاً وإمكان الربط عبر API أو التكامل المتاح، ونقترح الاستبدال فقط إن كان له سبب واضح نشرحه لكم.', 'Not necessarily. We first review what you have and the available API or integration options, and suggest replacement only for a clear reason we explain to you.']],
      [['هل تدرّبون فريقنا على النظام بعد بنائه؟', 'Do you train our team on the system after building it?'],
       ['في الحل المتكامل نعم: تدريب كامل على النظام بمهام حقيقية مع أدلة عربية. في الأتمتة وحدها نقدّم شرح تشغيل أساسياً عند التسليم.', 'In the integrated solution, yes: full training on the system with real tasks and Arabic guides. In automation alone, we provide a basic operation walkthrough at delivery.']],
      [['ماذا نستلم عند التسليم؟', 'What do we receive at delivery?'],
       ['حسب الخدمة: نظام يعمل على حساباتكم، فريق مدرّب، دليل استخدام بالعربية، قوالب وبرومبتات، صلاحيات واضحة، وخطة متابعة — تُحدد بدقة في العرض المخصص.', 'Depending on the service: a system running on your accounts, a trained team, an Arabic usage guide, templates and prompts, clear permissions, and a follow-up plan — defined precisely in the custom offer.']],
      [['هل توجد متابعة بعد التسليم؟', 'Is there follow-up after delivery?'],
       ['نعم، ضمن نطاق يُتفق عليه في العرض: معالجة ما يظهر في الاستخدام الفعلي وتحسينات لاحقة. لا نقدّم دعماً مفتوحاً بلا حدود غير متفق عليها.', 'Yes, within a scope agreed in the offer: handling what real usage reveals and later improvements. We do not offer unlimited open-ended support that was not agreed.']],
      [['هل تضمنون نتائج مثل زيادة المبيعات أو توفير نسبة محددة؟', 'Do you guarantee results such as increased sales or a specific saving?'],
       ['لا نقدّم ضمانات نتائج. ما نلتزم به هو نطاق واضح ومخرجات محددة وقياس ومتابعة ضمن المتفق عليه، حتى تقرروا التوسع بناءً على ما ترونه فعلياً.', 'We do not guarantee outcomes. What we commit to is clear scope, defined deliverables, and measurement and follow-up within what is agreed, so you decide on expansion based on what you actually see.']]
    ].map(([q, a]) => ({ q: L(q[0], q[1]), a: L(a[0], a[1]) }));

    /* ---------- بناء الجسم ---------- */
    const flowSteps = [
      ['طلب عميل جديد', 'New customer request'], ['تسجيل وتصنيف تلقائي', 'Automatic capture & classification'],
      ['توزيع على المسؤول', 'Assigned to owner'], ['تنبيه ومتابعة', 'Alert & follow-up'],
      ['مراجعة بشرية للحساس', 'Human review of sensitive steps'], ['تقرير للإدارة', 'Management report']
    ];
    const hero = `
  <div class="sector-hero sector-company co-hero">
    <div>
      <span class="sector-kicker">${escape(L('حلول الشركات · تدريب وأتمتة', 'Company solutions · Training & automation'))}</span>
      <h1>${escape(L('درّب فريقك على الذكاء الاصطناعي وأتمت العمليات التي تستهلك وقت شركتك', 'Train your team on AI and automate the processes consuming your company’s time'))}</h1>
      <p>${escape(L('نساعد شركتك على اختيار نقطة البداية الصحيحة: تدريب الموظفين والقيادات على استخدام الذكاء الاصطناعي في عملهم الفعلي، أو أتمتة العمليات المتكررة وبناء أنظمة ذكية على حسابات شركتك، أو حل متكامل يبني النظام ويدرّب فريقك على استخدامه — بمراجعة بشرية للخطوات الحساسة ودون وعود نتائج مضمونة.', 'We help your company choose the right starting point: training employees and leaders to use AI in their actual work, automating repetitive processes and building smart systems on your company’s accounts, or an integrated solution that builds the system and trains your team to use it — with human review of sensitive steps and no guaranteed-outcome promises.'))}</p>
      <div class="sector-actions">
        ${formBtn(CONSULTATION, 'احجز استشارة مجانية', 'Book a free consultation')}
        <a class="button secondary" href="#services">${escape(L('استكشف حلول الشركات', 'Explore company solutions'))}</a>
      </div>
      <p class="co-hero-note">${escape(L('30 دقيقة أونلاين · بالعربية · دون التزام', '30 minutes online · in Arabic · no commitment'))}</p>
      <p class="co-hero-note">${escape(L('ترسل طلباً للاستشارة، وننسّق الموعد معك قبل تأكيده.', 'You send a consultation request, and we coordinate the time with you before confirming.'))} ${waBtn(CONSULTATION)}</p>
    </div>
    <aside class="sector-flow co-flow" aria-label="${escape(L('مثال على سير عملية مؤتمتة', 'Example of an automated process flow'))}">
      <h2>${escape(L('كيف تبدو العملية بعد الأتمتة؟', 'What does the process look like after automation?'))}</h2>
      <ol class="co-flow-list">${flowSteps.map(([ar, en], i) => `<li><span class="co-flow-n" aria-hidden="true">${i + 1}</span><span>${escape(L(ar, en))}</span></li>`).join('')}</ol>
      <p class="co-flow-note">${escape(L('عنصر توضيحي لسير عملية، وليس مشروع عميل.', 'An illustrative process flow, not a client project.'))}</p>
    </aside>
  </div>`;

    const problemsHtml = `
  <section class="co-section" id="challenges" aria-labelledby="challenges-h">
    <h2 id="challenges-h">${escape(L('هل تواجه شركتك إحدى هذه التحديات؟', 'Does your company face one of these challenges?'))}</h2>
    <p class="co-sub">${escape(L('اختر التحدي الأقرب لشركتك لتصل إلى الحل المناسب له مباشرة.', 'Pick the challenge closest to your company to reach its matching solution directly.'))}</p>
    <div class="co-grid co-grid-4">
      ${problems.map(([p, s, service]) => `<article class="co-card">
        <h3>${escape(L(p[0], p[1]))}</h3>
        <p><b>${escape(L('الحل:', 'Solution:'))}</b> ${escape(L(s[0], s[1]))}</p>
        <p class="co-card-cta"><a href="#companies-form" data-service="${escape(service)}">${escape(L('ناقش هذا الحل لشركتك', 'Discuss this solution for your company'))} ${isEn ? '→' : '←'}</a></p>
      </article>`).join('')}
    </div>
  </section>`;

    const servicesHtml = `
  <section class="co-section" id="services" aria-labelledby="services-h">
    <h2 id="services-h">${escape(L('ثلاث طرق للعمل معنا', 'Three ways to work with us'))}</h2>
    <p class="co-sub">${escape(L('اختر ما يناسب احتياج شركتك الآن؛ ويمكن البدء بخدمة واحدة ثم التوسع بعد أن ترى النتيجة فعلياً.', 'Choose what fits your company’s need now; you can start with one service and expand after seeing the actual result.'))}</p>
    <div class="co-grid co-grid-3">
      <article class="co-card co-service" id="service-training">
        <h3>${escape(L('تدريب الموظفين والقيادات على الذكاء الاصطناعي', 'AI training for employees and leaders'))}</h3>
        <p>${escape(L('تدريب عملي بالعربية على مهام أقسامكم نفسها — مبيعات، تسويق، إدارة، موارد بشرية، خدمة عملاء — حتى يستخدم الفريق الذكاء الاصطناعي بثقة ومراجعة، لا بتجارب متفرقة.', 'Practical Arabic training on your own departments’ tasks — sales, marketing, administration, HR, customer service — so the team uses AI with confidence and review, not scattered experiments.'))}</p>
        ${ul(trainingItems)}
        <h4>${escape(L('أنواع التدريب', 'Training types'))}</h4>
        <dl class="co-types">${trainingTypes.map(([tAr, tEn, dAr, dEn]) => `<div><dt>${escape(L(tAr, tEn))}</dt><dd>${escape(L(dAr, dEn))}</dd></div>`).join('')}</dl>
        <p class="co-note">${escape(L('مدة التدريب ومحتواه يُحددان حسب مستوى الفريق وهدفه — لا ساعات ثابتة مفروضة، ولا أداة بعينها شرطاً للتدريب.', 'Training duration and content are set by the team’s level and goal — no fixed hours imposed, and no specific tool is a condition for training.'))}</p>
        <p class="co-card-cta">${formBtn(TRAINING, 'ناقش تدريب فريقك', 'Discuss training your team')} ${waBtn(TRAINING)}</p>
      </article>
      <article class="co-card co-service" id="service-automation">
        <h3>${escape(L('أتمتة العمليات والأنظمة الذكية', 'Process automation and smart systems'))}</h3>
        <p>${escape(L('نحوّل العمليات المتكررة إلى أنظمة تعمل على حسابات شركتك وتحت إدارتها، مع مراجعة بشرية للخطوات الحساسة والرسائل الخارجية.', 'We turn repetitive processes into systems running on your company’s accounts under its management, with human review of sensitive steps and outbound messages.'))}</p>
        <h4>${escape(L('خدمات فرعية', 'Sub-services'))}</h4>
        ${ul(automationItems)}
        <h4>${escape(L('مراحل التنفيذ', 'Implementation stages'))}</h4>
        <ol class="co-stages">${list(automationStages).map(x => `<li>${escape(x)}</li>`).join('')}</ol>
        <p class="co-note">${escape(L('الأنظمة والحسابات تبقى باسم شركتك وتحت إدارتها، ولا يُرسل شيء حساس لعملائك دون اعتماد بشري من فريقك.', 'Systems and accounts stay in your company’s name under its management, and nothing sensitive is sent to your customers without human approval from your team.'))}</p>
        <p class="co-card-cta">${formBtn(AUTOMATION, 'ناقش أتمتة أعمالك', 'Discuss automating your operations')} ${waBtn(AUTOMATION)}</p>
      </article>
      <article class="co-card co-service co-featured" id="service-integrated">
        <span class="badge solid">${escape(L('الحل المتكامل', 'Integrated solution'))}</span>
        <h3>${escape(L('نبني النظام وندرّب فريقك على استخدامه', 'We build the system and train your team to use it'))}</h3>
        <p>${escape(L('عندما تكون المشكلة مزدوجة — عملية تستهلك الوقت وفريق يحتاج تبنّي الحل — نبني النظام حول سير عمل فريقك وندرّبه عليه حتى يصبح جزءاً من شغله اليومي.', 'When the problem is double — a time-consuming process and a team that must adopt the solution — we build the system around your team’s workflow and train them on it until it becomes part of their daily work.'))}</p>
        ${ul(integratedItems)}
        <h4>${escape(L('ماذا تستلم شركتك؟', 'What does your company receive?'))}</h4>
        ${ul(deliverables)}
        <p class="co-card-cta">${formBtn(INTEGRATED, 'احجز جلسة لتحديد الحل المناسب', 'Book a session to define the right solution')} ${waBtn(INTEGRATED)}</p>
      </article>
    </div>
  </section>`;

    const compareHtml = `
  <section class="co-section" id="compare" aria-labelledby="compare-h">
    <h2 id="compare-h">${escape(L('قارن بين الخدمات الثلاث', 'Compare the three services'))}</h2>
    <p class="co-sub">${escape(L('مقارنة دقيقة بلا أسعار: السعر يُحدد في عرض مخصص بعد فهم النطاق.', 'An accurate comparison without prices: pricing is set in a custom offer after understanding the scope.'))}</p>
    <div class="co-table-wrap">
    <table class="co-table">
      <caption class="co-sr">${escape(L('مقارنة بين تدريب الموظفين والقيادات وأتمتة العمليات والحل المتكامل', 'Comparison of employee training, process automation, and the integrated solution'))}</caption>
      <thead><tr><th scope="col">${escape(L('العنصر', 'Element'))}</th>${compareCols.map(c => `<th scope="col">${escape(L(c[0], c[1]))}</th>`).join('')}</tr></thead>
      <tbody>${compareRows.map(row => `<tr><th scope="row">${escape(L(row[0][0], row[0][1]))}</th>${row.slice(1).map((cell, i) => `<td data-label="${escape(L(compareCols[i][0], compareCols[i][1]))}">${escape(L(cell[0], cell[1]))}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    </div>
  </section>`;

    const sectorsHtml = `
  <section class="co-section" id="industries" aria-labelledby="industries-h">
    <h2 id="industries-h">${escape(L('حلول متخصصة حسب قطاع شركتك', 'Specialised solutions by your sector'))}</h2>
    <p>${escape(L('اختر قطاعك لتصل مباشرة إلى الحلول المصممة لعملياته، مع آلية العمل والمخرجات ومؤشرات القياس ونموذج طلب مخصص.', 'Choose your sector to reach solutions designed for its operations, with how each works, deliverables, metrics and a tailored request form.'))}</p>
    <div class="co-grid">
      <article class="co-card"><h3>${escape(L('العقارات', 'Real estate'))}</h3><p>${escape(L('تأهيل العملاء، متابعة الفرص، مطابقة الطلبات بالمتاح، حجز المعاينات، طلبات المستأجرين والصيانة، وتدريب فرق المبيعات العقارية.', 'Lead qualification, opportunity follow-up, request matching, viewing bookings, tenant and maintenance requests, and training real-estate sales teams.'))}</p><a href="/industries/real-estate">${escape(L('حلول الشركات العقارية ←', 'Real-estate solutions →'))}</a></article>
      <article class="co-card"><h3>${escape(L('التجارة الإلكترونية', 'E-commerce'))}</h3><p>${escape(L('فرز محادثات العملاء حسب نوع الطلب، متابعة الجملة والتوريد المتكرر، تنسيق الهدايا والطلبات العاجلة، وتدريب فرق المتاجر.', 'Conversation triage by order type, wholesale and recurring-supply follow-up, gift and urgent-order coordination, and store-team training.'))}</p><a href="/industries/ecommerce">${escape(L('حلول المتاجر الإلكترونية ←', 'E-commerce solutions →'))}</a></article>
    </div>
  </section>

  <section class="co-section" id="sectors" aria-labelledby="sectors-h">
    <h2 id="sectors-h">${escape(L('أمثلة حسب قطاع شركتك', 'Examples by your company’s sector'))}</h2>
    <p class="co-sub"><span class="badge">${escape(L('أمثلة تطبيقية توضيحية', 'Illustrative application examples'))}</span> ${escape(L('أمثلة على ما يمكن بناؤه أو تدريب فريقك عليه في كل قطاع، وليست مشاريع عملاء منفذة.', 'Examples of what can be built or trained in each sector — not delivered client projects.'))}</p>
    <div class="co-tabs" data-co-tabs>
      <div class="co-tablist" role="tablist" aria-label="${escape(L('القطاعات', 'Sectors'))}">
        ${sectors.map((s, i) => `<button type="button" role="tab" id="tab-${s.id}" aria-controls="panel-${s.id}" aria-selected="${i === 0 ? 'true' : 'false'}"${i === 0 ? '' : ' tabindex="-1"'}>${escape(L(s.tab[0], s.tab[1]))}</button>`).join('')}
      </div>
      ${sectors.map((s, i) => `<div class="co-tabpanel" role="tabpanel" id="panel-${s.id}" aria-labelledby="tab-${s.id}"${i === 0 ? '' : ' hidden'}>
        ${ul(s.items)}
        <p class="co-card-cta"><a href="#companies-form" data-service="${escape(s.service)}">${escape(L('ناقش حلاً مشابهاً لقطاعك', 'Discuss a similar solution for your sector'))} ${isEn ? '→' : '←'}</a></p>
      </div>`).join('')}
    </div>
    <noscript><style>.co-tabpanel[hidden]{display:block}.co-tablist{display:none}</style></noscript>
  </section>`;

    /* ---------- 6) النماذج التفاعلية (بيانات وهمية، محلية) ---------- */
    const demoBadge = `<span class="badge solid">${escape(L('نموذج توضيحي تفاعلي', 'Interactive illustrative demo'))}</span>`;
    const demoNote = escape(L('بيانات وهمية للتجربة فقط — تعمل في متصفحك ولا تُحفظ ولا تُرسل إلى أي مكان.', 'Dummy data for trying only — it runs in your browser and is neither saved nor sent anywhere.'));
    const demoCta = service => `<p class="co-card-cta"><a class="button secondary" href="#companies-form" data-service="${escape(service)}">${escape(L('أريد حلاً مشابهاً لشركتي', 'I want a similar solution for my company'))}</a></p>`;

    const demosHtml = `
  <section class="co-section" id="demos" aria-labelledby="demos-h">
    <h2 id="demos-h">${escape(L('جرّب الفكرة بنفسك قبل أي التزام', 'Try the idea yourself before any commitment'))}</h2>
    <p class="co-sub">${escape(L('ثلاثة نماذج تفاعلية ببيانات وهمية توضح كيف يمكن أن يعمل الحل في شركتك. ليست أنظمة عملاء حقيقية.', 'Three interactive demos with dummy data showing how the solution could work in your company. They are not real client systems.'))}</p>

    <article class="co-card co-demo" data-co-demo="crm" aria-labelledby="demo-crm-h">
      <p>${demoBadge}</p>
      <h3 id="demo-crm-h">${escape(L('نظام إدارة عملاء عقاري (CRM)', 'Real-estate CRM system'))}</h3>
      <p>${escape(L('عميل جديد يُسجَّل ويُصنَّف ويُوزَّع على مستشار، وتتغير حالته وتُجدول متابعته، مع تنبيه عند تأخر الرد وإحصائيات فورية.', 'A new lead is captured, classified, and assigned to a consultant; its status changes and follow-up is scheduled, with a delay alert and instant statistics.'))}</p>
      <div class="co-demo-bar">
        <button type="button" class="button" data-crm-add>${escape(L('جرّب وصول عميل جديد', 'Try a new lead arriving'))}</button>
        <button type="button" class="button secondary" data-demo-reset>${escape(L('إعادة ضبط النموذج', 'Reset demo'))}</button>
      </div>
      <div class="co-demo-stats" data-crm-stats aria-live="polite"></div>
      <div class="co-demo-alert" data-crm-alert role="status"></div>
      <div class="co-table-wrap"><table class="co-table co-demo-table">
        <caption class="co-sr">${escape(L('عملاء وهميون في نموذج CRM التوضيحي', 'Dummy leads in the illustrative CRM demo'))}</caption>
        <thead><tr>${[['العميل', 'Lead'], ['الاهتمام', 'Interest'], ['المستشار', 'Consultant'], ['الحالة', 'Status'], ['المتابعة القادمة', 'Next follow-up']].map(h => `<th scope="col">${escape(L(h[0], h[1]))}</th>`).join('')}</tr></thead>
        <tbody data-crm-rows></tbody>
      </table></div>
      <p class="co-note">${demoNote}</p>
      ${demoCta(CRM)}
    </article>

    <article class="co-card co-demo" data-co-demo="assistant" aria-labelledby="demo-assistant-h">
      <p>${demoBadge}</p>
      <h3 id="demo-assistant-h">${escape(L('مساعد خدمة عملاء', 'Customer-service assistant'))}</h3>
      <p>${escape(L('مساعد يجيب من معرفة معتمدة عن المنتج والطلب والاستبدال، ويحوّل الحالات الخاصة إلى موظف بشري. جرّب الأسئلة الجاهزة.', 'An assistant answering from approved knowledge about products, orders, and exchanges, escalating special cases to a human. Try the ready questions.'))}</p>
      <div class="co-demo-bar" role="group" aria-label="${escape(L('أسئلة جاهزة للتجربة', 'Ready questions to try'))}">
        <button type="button" class="button secondary" data-assistant-q="product">${escape(L('سؤال عن منتج', 'Product question'))}</button>
        <button type="button" class="button secondary" data-assistant-q="order">${escape(L('أين طلبي؟', 'Where is my order?'))}</button>
        <button type="button" class="button secondary" data-assistant-q="exchange">${escape(L('أريد استبدالاً', 'I want an exchange'))}</button>
        <button type="button" class="button secondary" data-assistant-q="human">${escape(L('حالة خاصة: حوّلني لموظف', 'Special case: transfer me to staff'))}</button>
        <button type="button" class="button secondary" data-demo-reset>${escape(L('إعادة ضبط النموذج', 'Reset demo'))}</button>
      </div>
      <div class="co-chat" data-assistant-log aria-live="polite"></div>
      <p class="co-note">${demoNote} ${escape(L('هذا النموذج يعمل محلياً بقواعد جاهزة دون أي API خارجي.', 'This demo runs locally with ready rules and no external API.'))}</p>
      ${demoCta(ASSISTANT)}
    </article>

    <article class="co-card co-demo" data-co-demo="reports" aria-labelledby="demo-reports-h">
      <p>${demoBadge}</p>
      <h3 id="demo-reports-h">${escape(L('تقارير ولوحة مؤشرات', 'Reports and indicator dashboard'))}</h3>
      <p>${escape(L('بيانات مبيعات وهمية لستة أشهر تتحول بضغطة واحدة إلى ملخص ومؤشرات ورسم وتقرير جاهز للإدارة.', 'Six months of dummy sales data turn in one click into a summary, indicators, a chart, and a management-ready report.'))}</p>
      <div class="co-demo-bar">
        <button type="button" class="button" data-reports-run>${escape(L('جرّب إنشاء التقرير', 'Try generating the report'))}</button>
        <button type="button" class="button secondary" data-demo-reset>${escape(L('إعادة ضبط النموذج', 'Reset demo'))}</button>
      </div>
      <div data-reports-out aria-live="polite"></div>
      <p class="co-note">${demoNote}</p>
      ${demoCta(REPORTS)}
    </article>
  </section>`;

    /* ---------- 7) الأعمال ---------- */
    const workHtml = `
  <section class="co-section" id="work" aria-labelledby="work-h">
    <h2 id="work-h">${escape(L('أعمال موثقة وسياقها الصريح', 'Documented work, with explicit context'))}</h2>
    <p class="co-sub">${escape(L('كل عمل مصنّف كما هو فعلاً: مشروع داخلي، ورشة، محاضرة، نموذج فريق، أو قدرة قابلة للبناء. لا نقدّم أياً منها كعقد عميل أو نتيجة مالية مقاسة.', 'Each item is classified as it actually is: internal project, workshop, lecture, team prototype, or buildable capability. None is presented as a client contract or a measured financial outcome.'))}</p>
    <div class="co-grid co-grid-2">
      ${work.map(w => `<article class="co-card">
        ${w.img ? `<div class="card-media"><img src="${w.img}" alt="${escape(L(w.alt[0], w.alt[1]))}" loading="lazy"></div>` : ''}
        <p><span class="badge">${escape(L(w.kind[0], w.kind[1]))}</span></p>
        <h3>${escape(L(w.title[0], w.title[1]))}</h3>
        <dl class="co-work-dl">
          <div><dt>${escape(L('التحدي', 'Challenge'))}</dt><dd>${escape(L(w.challenge[0], w.challenge[1]))}</dd></div>
          <div><dt>${escape(L('الحل', 'Solution'))}</dt><dd>${escape(L(w.solution[0], w.solution[1]))}</dd></div>
          <div><dt>${escape(L('المخرجات', 'Output'))}</dt><dd>${escape(L(w.output[0], w.output[1]))}</dd></div>
          <div><dt>${escape(L('دور نواف', 'Nawaf’s role'))}</dt><dd>${escape(L(w.role[0], w.role[1]))}</dd></div>
        </dl>
      </article>`).join('')}
      ${adminStudies.map(s => `<article class="co-card">
        <p><span class="badge">${escape(L('مثال تعرضه منصة ديجيتال، دون تحقق مستقل من النتائج', 'Example provided by Manasa Digital; outcomes not independently verified'))}</span></p>
        <h3>${escape(s.title)}</h3>
        <p><b>${escape(L('قبل:', 'Before:'))}</b> ${escape(s.before)}</p>
        <p><b>${escape(L('بعد:', 'After:'))}</b> ${escape(s.after)}</p>
      </article>`).join('')}
    </div>
  </section>`;

    /* ---------- 8) الرحلة ---------- */
    const journeyHtml = `
  <section class="co-section" id="journey" aria-labelledby="journey-h">
    <h2 id="journey-h">${escape(L('رحلة التعاون من الاستشارة إلى التسليم', 'The cooperation journey, from consultation to delivery'))}</h2>
    <ol class="co-journey">
      ${journey.map(([t, p], i) => `<li><span class="co-flow-n" aria-hidden="true">${i + 1}</span><div><h3>${escape(L(t[0], t[1]))}</h3><p>${escape(L(p[0], p[1]))}</p></div></li>`).join('')}
    </ol>
    <article class="co-card co-limits">
      <h3>${escape(L('حدود الاستشارة المجانية بوضوح', 'The free consultation’s limits, clearly'))}</h3>
      ${ul([
        ['تشمل: فهم الاحتياج، تحديد اتجاه أولي، واقتراح خطوة تالية إن وجدت', 'Includes: understanding the need, an initial direction, and a proposed next step if one exists'],
        ['لا تشمل: تدقيقاً تقنياً شاملاً لعمليات شركتك', 'Does not include: a full technical audit of your company’s processes'],
        ['لا تشمل: بناء نموذج أولي أو تنفيذ أي جزء من الحل', 'Does not include: building a prototype or implementing any part of the solution'],
        ['لا تشمل: تقريراً استشارياً مفصلاً أو سعراً نهائياً قبل فهم النطاق', 'Does not include: a detailed consulting report or a final price before the scope is understood'],
        ['دون التزام: يمكنك التوقف بعدها دون أي تبعات', 'No commitment: you may stop after it with no consequences']
      ])}
    </article>
  </section>`;

    /* ---------- 9) من سيعمل مع فريقك ---------- */
    const trainerHtml = `
  <section class="co-section" id="trainer" aria-labelledby="trainer-h">
    <h2 id="trainer-h">${escape(L('من سيعمل مع فريقك؟', 'Who will work with your team?'))}</h2>
    <article class="co-card co-trainer">
      <img src="/assets/nawaf-portrait.webp" alt="${escape(L('نواف البوسطة — مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال', 'Nawaf Albosta — AI systems trainer and business automation developer'))}" width="180" height="180" loading="lazy">
      <div>
        <h3>${escape(L('نواف البوسطة', 'Nawaf Albosta'))}</h3>
        <p>${escape(L('مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال من سوريا، يعمل في الذكاء الاصطناعي منذ 2023. يدرّب فرق الشركات والمعاهد بالعربية، ويبني أنظمة أتمتة على حسابات الجهة نفسها مع تدريب فريقها على استخدامها.', 'AI systems trainer and business automation developer from Syria, working in AI since 2023. He trains company and institute teams in Arabic and builds automation systems on the organization’s own accounts, training its team to use them.'))}</p>
        <ul class="co-stats">
          <li><b>+800</b><span>${escape(L('متدرب ومتدربة', 'trainees'))}</span></li>
          <li><b>~90</b><span>${escape(L('دورة تدريبية', 'courses'))}</span></li>
          <li><b>~130</b><span>${escape(L('ورشة تدريبية', 'workshops'))}</span></li>
        </ul>
        <p class="co-note">${escape(L('أرقام تقديرية بحسب إحصاء المدرب.', 'Approximate figures by the trainer’s own count.'))}</p>
        <p class="co-links">
          <a href="${isEn ? '/en/about' : '/about'}">${escape(L('عن نواف وقصته', 'About Nawaf and his story'))}</a>
          <a href="${isEn ? '/en/works' : '/works'}">${escape(L('أعماله ومشاريعه', 'His work and projects'))}</a>
          <a href="/assets/nawaf-cv.pdf" target="_blank" rel="noopener">${escape(L('السيرة الذاتية (PDF)', 'CV (PDF)'))}</a>
          <a href="/assets/nawaf-portfolio.pdf" target="_blank" rel="noopener">${escape(L('ملف الأعمال (PDF)', 'Portfolio (PDF)'))}</a>
        </p>
      </div>
    </article>
  </section>`;

    /* ---------- روابط داخلية + FAQ ---------- */
    const linksHtml = `
  <section class="co-section" id="read-more" aria-labelledby="read-more-h">
    <h2 id="read-more-h">${escape(L('اقرأ قبل أن تقرر', 'Read before you decide'))}</h2>
    <div class="co-grid co-grid-3">
      <article class="co-card"><h3><a href="/blog/ai-team-training-program">${escape(L('تدريب فرق العمل على الذكاء الاصطناعي: كيف تبني برنامجاً يناسب شركتك؟', 'Training work teams on AI: how to build a program that fits your company (Arabic)'))}</a></h3><p>${escape(L('مقال عملي عن تصميم تدريب فريقك حسب أقسامه ومستواه.', 'A practical article on designing team training by department and level.'))}</p></article>
      <article class="co-card"><h3><a href="/blog/ai-automation-where-to-start">${escape(L('أتمتة الأعمال بالذكاء الاصطناعي: من أين تبدأ شركتك؟', 'Business automation with AI: where should your company start? (Arabic)'))}</a></h3><p>${escape(L('مقال عن اختيار أول عملية تؤتمتها دون مخاطرة كبيرة.', 'An article on choosing the first process to automate without large risk.'))}</p></article>
      <article class="co-card"><h3><a href="${isEn ? '/en/services/ai-automation' : '/services/ai-automation'}">${escape(L('أتمتة الأعمال ووكيل واتساب الذكي: صفحة الخدمة', 'AI business automation & WhatsApp agent: the service page'))}</a></h3><p>${escape(L('ماذا تشمل خدمة الأتمتة ومساعد خدمة العملاء على واتساب، وكيف تبدأ باستشارة مجانية 30 دقيقة.', 'What the automation and WhatsApp customer-service assistant service includes, and how to start with a free 30-minute consultation.'))}</p></article>
      <article class="co-card"><h3><a href="${isEn ? '/en/institutes' : '/institutes'}">${escape(L('للمعاهد والمدارس: برنامج الذكاء الاصطناعي للمعلمين', 'For institutes and schools: the AI for Teachers program'))}</a></h3><p>${escape(L('إن كنت معهداً أو مدرسة، فهذا مسارك المنفصل عن حلول الشركات.', 'If you are an institute or school, this is your separate path from company solutions.'))}</p></article>
    </div>
  </section>`;

    const faqHtml = `
  <section class="co-section" id="faq" aria-labelledby="faq-h">
    <h2 id="faq-h">${escape(L('الأسئلة الشائعة', 'Frequently asked questions'))}</h2>
    <div class="faq">
      ${faqList.map(x => `<details class="faq-item"><summary>${escape(x.q)}<span class="plus">+</span></summary><div class="ans">${escape(x.a)}</div></details>`).join('')}
    </div>
  </section>`;

    const floatWa = `<a class="wa-float co-wa-float" href="${waLink(isEn ? COMPANY_SERVICES[0].waEn : COMPANY_SERVICES[0].waAr)}" target="_blank" rel="noopener" aria-label="${escape(L('تواصل عبر واتساب لحجز استشارة مجانية لشركتك', 'Contact on WhatsApp to book a free consultation for your company'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.1.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg><span>${escape(L('استشارة مجانية', 'Free consultation'))}</span></a>`;

    /* deepen-home 2026-12-21 — طبقة تعميق الشركات من المعاينة (قسم قبل النموذج + مبدّل لغة + شريط CTA جوال).
       العربية افتراضية في /companies والإنجليزية في /en/companies، وكلتاهما كاملة في HTML. لا مساس بـ H1/title/النماذج. */
    const deepenHtml = `<link rel="stylesheet" href="/assets/deepen-home.css">
<section class="dp-sec" aria-labelledby="${isEn ? 'dp-co-heading-en' : 'dp-co-heading'}">
<div class="wrap">
<div class="dp-lang" role="group" aria-label="لغة هذا القسم / Section language"><button type="button" data-lang="ar" aria-pressed="${isEn ? 'false' : 'true'}">العربية</button><button type="button" data-lang="en" aria-pressed="${isEn ? 'true' : 'false'}">English</button></div>
<div data-dp-lang="ar" lang="ar" dir="rtl"${isEn ? ' hidden' : ''}>
<span class="dp-kicker">Manasa Digital بقيادة نواف البوسطة</span>
<h2 id="dp-co-heading">ماذا يحدث بعد إرسال طلبك؟</h2>
<p class="dp-lead">طلبك لا يلزمك بشيء. هو بداية تشخيص قصير لعملية واحدة في شركتك، وبعده تقرر بناءً على مقترح مكتوب واضح النطاق.</p>
<ol class="dp-steps">
<li><span class="n">1</span><h3>استلام ومراجعة</h3><p>نراجع بيانات شركتك والخدمة التي اخترتها، ونتأكد أن الطلب مكتمل قبل التواصل.</p></li>
<li><span class="n">2</span><h3>استشارة مجانية</h3><p>جلسة قصيرة نفهم فيها العملية التي تستهلك وقت فريقك ونحدد أين يفيد الذكاء الاصطناعي فعلاً.</p></li>
<li><span class="n">3</span><h3>مقترح مكتوب</h3><p>نطاق ومخرجات ومدة مكتوبة — تدريب فريق، أتمتة عملية، أو الحل المتكامل — دون أسعار مفاجئة لاحقاً.</p></li>
<li><span class="n">4</span><h3>تنفيذ وقياس</h3><p>تنفيذ على عملية حقيقية واحدة أولاً، وقياس أثرها قبل أي توسع داخل الشركة.</p></li>
</ol>
<div class="dp-faq">
<details><summary>هل الاستشارة الأولى مجانية فعلاً؟</summary><p class="a">نعم، جلسة الاستشارة الأولى للشركات مجانية وهدفها التشخيص وتحديد الملاءمة، ولا يترتب عليها أي التزام بالشراء.</p></details>
<details><summary>هل تنشرون أسعاراً ثابتة للخدمات؟</summary><p class="a">لا، لأن نطاق كل شركة مختلف. تستلم التكلفة مكتوبة داخل المقترح بعد التشخيص، قبل أي اتفاق.</p></details>
<details><summary>فريقنا صغير، هل يناسبنا هذا؟</summary><p class="a">نعم، البداية دائماً عملية واحدة واضحة بحجم فريقك، والتدريب مصمم لفرق بلا خبرة تقنية سابقة — بخبرة +800 متدرب و~90 دورة و~130 ورشة.</p></details>
</div>
</div>
<div data-dp-lang="en" class="dp-en" dir="ltr" lang="en"${isEn ? '' : ' hidden'}>
<span class="dp-kicker">Manasa Digital, led by Nawaf Albosta</span>
<h2 id="dp-co-heading-en">What happens after you send your request?</h2>
<p class="dp-lead">Your request commits you to nothing. It starts a short diagnosis of one process in your company, after which you decide based on a written proposal with a clear scope.</p>
<ol class="dp-steps">
<li><span class="n">1</span><h3>Receipt and review</h3><p>We review your company details and the service you chose, and make sure the request is complete before contacting you.</p></li>
<li><span class="n">2</span><h3>Free consultation</h3><p>A short session where we understand the process consuming your team's time and pinpoint where AI genuinely helps.</p></li>
<li><span class="n">3</span><h3>Written proposal</h3><p>Written scope, deliverables, and timeline — team training, process automation, or the integrated solution — with no surprise pricing later.</p></li>
<li><span class="n">4</span><h3>Delivery and measurement</h3><p>Delivery on one real process first, measuring its impact before any wider rollout inside the company.</p></li>
</ol>
<div class="dp-faq">
<details><summary>Is the first consultation really free?</summary><p class="a">Yes. The first consultation session for companies is free; its purpose is diagnosis and fit, with no obligation to buy.</p></details>
<details><summary>Do you publish fixed service prices?</summary><p class="a">No, because every company's scope differs. You receive the cost in writing inside the proposal after the diagnosis, before any agreement.</p></details>
<details><summary>Our team is small — is this for us?</summary><p class="a">Yes. We always start with one clear process sized to your team, and the training is designed for teams with no prior technical experience — backed by 800+ trainees, ~90 courses, and ~130 workshops.</p></details>
</div>
</div>
</div>
</section>`;
    const deepenSticky = `<nav class="dp-sticky" data-watch="${isEn ? '#companies-form' : '#request'}" aria-label="${isEn ? 'Quick action' : 'إجراء سريع'}"><span class="proof"><b>${isEn ? '800+' : '+800'}</b>${isEn ? 'trainees' : 'متدرب'}</span><a href="${isEn ? '#companies-form' : '#request'}">${isEn ? 'Request a free consultation' : 'اطلب استشارة مجانية'}</a></nav><script src="/assets/deepen-home.js" defer></script>`;

    const redesignAr = `<link rel="stylesheet" href="/assets/redo-2026.css">
<style>
.co2026{--red:#E31E24;--ink:#141414;--pink:#FFF0F2;--grey:#f6f6f7;--line:#e7e7ea;--mut:#555}
.co2026 *{box-sizing:border-box}
.co2026 [hidden]{display:none!important}
.co2026 .wrap{max-width:1240px;margin:auto;padding:0 20px}
.co2026 .nav{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:13px 0}
.co2026 .logo{font-weight:900;font-size:22px;white-space:nowrap}
.co2026 .logo b{color:var(--red)}
.co2026 .btn{display:inline-block;background:var(--red);color:#fff;padding:12px 24px;border-radius:11px;text-decoration:none;font-weight:800;border:2px solid var(--red);cursor:pointer;font:inherit;transition:.15s}
.co2026 .btn:hover{background:#c2141a;border-color:#c2141a}
.co2026 .btn2{background:#fff;color:var(--ink);border-color:var(--ink)}
.co2026 .btn2:hover{background:var(--ink);color:#fff}
.co2026 .btn:focus-visible,.co2026 a:focus-visible,.co2026 button:focus-visible,.co2026 input:focus-visible,.co2026 select:focus-visible,.co2026 textarea:focus-visible{outline:3px solid #ffb3b8;outline-offset:2px}
.co2026 .hero{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center;padding:58px 0 46px}
.co2026 .eyebrow{display:inline-flex;gap:8px;align-items:center;background:var(--pink);color:#a30f15;font-weight:800;border-radius:999px;padding:5px 14px;font-size:14px}
.co2026 .eyebrow i{width:8px;height:8px;border-radius:50%;background:var(--red);display:inline-block}
.co2026 h1{font-size:clamp(30px,4.2vw,50px);line-height:1.28;margin:16px 0 14px;letter-spacing:-.5px}
.co2026 .lead{font-size:19px;color:#3d3d42;max-width:34em}
.co2026 .hero-cta{display:flex;gap:12px;flex-wrap:wrap;margin:22px 0 10px}
.co2026 .note{color:var(--mut);font-size:14px}
.co2026 .proof{display:flex;gap:26px;flex-wrap:wrap;margin-top:26px;padding-top:20px;border-top:1px solid var(--line)}
.co2026 .proof b{font-size:26px;color:var(--red);display:block;line-height:1.2}
.co2026 .proof span{color:var(--mut);font-size:14px}
.co2026 .panel{background:var(--md-inverse,#141414);color:#fff;border-radius:20px;padding:22px;box-shadow:0 24px 50px rgba(20,20,20,.18)}
.co2026 .panel-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}
.co2026 .tag{background:var(--red);color:#fff;border-radius:999px;padding:2px 11px;font-size:12.5px;font-weight:800;white-space:nowrap}
.co2026 .kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}
.co2026 .kpi{background:#202024;border:1px solid #2e2e33;border-radius:13px;padding:12px}
.co2026 .kpi b{font-size:24px;display:block;line-height:1.2}
.co2026 .kpi span{color:#b9b9c0;font-size:13px}
.co2026 .flow{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:14px 0 4px;font-size:13.5px;font-weight:700}
.co2026 .flow span{background:#202024;border:1px solid #2e2e33;border-radius:999px;padding:4px 12px}
.co2026 .flow em{color:var(--red);font-style:normal;font-weight:900}
.co2026 .row{background:#202024;border:1px solid #2e2e33;border-radius:12px;padding:11px 14px;margin:9px 0;display:flex;justify-content:space-between;gap:10px;align-items:center}
.co2026 .pill{border-radius:999px;padding:1px 11px;font-size:12.5px;font-weight:800;white-space:nowrap}
.co2026 .pill.r{background:var(--red);color:#fff}
.co2026 .pill.g{background:#e7f6ec;color:#14713a}
.co2026 .pill.y{background:#fff4d6;color:#8a6100}
.co2026 .pill.n{background:#eee;color:#444}
.co2026 section{padding:46px 0}
.co2026 .sec-head{max-width:44em}
.co2026 h2{font-size:clamp(26px,3vw,34px);margin:0 0 6px;letter-spacing:-.4px}
.co2026 .sub{color:var(--mut);margin:0 0 26px}
.co2026 .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.co2026 .grid2{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.co2026 .card{border:1px solid var(--line);border-radius:18px;padding:26px;background:#fff;transition:.15s}
.co2026 .card:hover{border-color:#f3b8bc;box-shadow:0 14px 34px rgba(20,20,20,.07)}
.co2026 .card h3{margin:0 0 8px;font-size:21px}
.co2026 .card p{color:#3d3d42}
.co2026 .card ul{padding-inline-start:19px;color:#3d3d42;margin:10px 0 16px}
.co2026 .num{width:44px;height:44px;border-radius:13px;background:var(--pink);color:var(--red);font-weight:900;font-size:20px;display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.co2026 .card.featured{background:var(--ink);color:#fff;border-color:var(--ink)}
.co2026 .card.featured p,.co2026 .card.featured ul{color:#d8d8de}
.co2026 .card.featured .num{background:var(--red);color:#fff}
.co2026 .mini{background:var(--grey);border:1px solid var(--line);border-radius:13px;padding:13px 15px;margin:14px 0;font-size:14.5px}
.co2026 .mini .row{background:#fff;border-color:var(--line);margin:7px 0;padding:8px 12px}
.co2026 .chal{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.co2026 .chal div{background:var(--pink);border-radius:15px;padding:17px}
.co2026 .chal b{display:block;margin-bottom:4px}
.co2026 .chal p{margin:0;color:#4a3a3c;font-size:14.5px}
.co2026 .chal a{color:#a30f15;font-weight:800;font-size:14px}
.co2026 .dark{background:var(--md-inverse,#141414);color:#fff;border-radius:24px;padding:34px}
.co2026 .dark .sub{color:#b9b9c0}
.co2026 .tabs{display:flex;gap:8px;flex-wrap:wrap}
.co2026 .tabs button{background:#26262b;color:#fff;border:1px solid #38383f;padding:10px 18px;border-radius:11px;cursor:pointer;font-weight:800;font:inherit}
.co2026 .tabs button.on{background:var(--red);border-color:var(--red)}
.co2026 .demo{background:#fff;color:var(--ink);border-radius:17px;padding:24px;margin-top:18px;min-height:280px}
.co2026 .kanban{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.co2026 .col{background:var(--grey);border-radius:13px;padding:12px}
.co2026 .col h4{margin:0 0 10px;font-size:15px}
.co2026 .tkt{background:#fff;border:1px solid var(--line);border-radius:11px;padding:10px 12px;margin:8px 0;font-size:14px}
.co2026 .tkt b{display:block}
.co2026 .tkt .pill{display:inline-block;margin-top:6px}
.co2026 .bars{display:flex;align-items:flex-end;gap:16px;height:190px;border-bottom:2px solid #ddd;padding-top:28px}
.co2026 .bar{flex:1;background:var(--red);border-radius:8px 8px 0 0;position:relative;min-height:6px}
.co2026 .bar:nth-child(even){background:#f26d72}
.co2026 .bar span{position:absolute;top:-27px;right:0;left:0;text-align:center;font-weight:900}
.co2026 .axis{display:flex;gap:16px;color:var(--mut);font-size:13px}
.co2026 .axis span{flex:1;text-align:center;padding-top:6px}
.co2026 .chat p{background:#f3f3f4;border-radius:15px;padding:10px 15px;max-width:78%;margin:9px 0}
.co2026 .chat p.me{background:var(--pink);margin-inline-start:auto}
.co2026 .chat .who{font-size:12.5px;color:var(--mut);font-weight:800}
.co2026 .tl{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.co2026 .tl div{border-top:4px solid var(--red);padding-top:11px}
.co2026 .tl b{display:block}
.co2026 .tl p{color:var(--mut);margin:3px 0;font-size:14.5px}
.co2026 .trust{display:grid;grid-template-columns:280px 1fr;gap:32px;align-items:center;background:var(--grey);border:1px solid var(--line);border-radius:22px;padding:30px}
.co2026 .trust img{width:100%;border-radius:17px;display:block;aspect-ratio:4/5;object-fit:cover}
.co2026 .stats{display:flex;gap:30px;flex-wrap:wrap;margin-top:16px}
.co2026 .stats b{font-size:31px;color:var(--red);display:block;line-height:1.2}
.co2026 .stats span{color:var(--mut);font-size:14px}
.co2026 details{border:1px solid var(--line);border-radius:13px;padding:15px 19px;margin:10px 0;background:#fff}
.co2026 summary{font-weight:800;cursor:pointer}
.co2026 details p{color:#3d3d42;margin:8px 0 2px}
.co2026 .tbl-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:15px;margin-top:22px}
.co2026 table{width:100%;border-collapse:collapse;min-width:520px}
.co2026 td,.co2026 th{padding:12px 14px;text-align:right;border-bottom:1px solid var(--line)}
.co2026 th{background:var(--grey)}
.co2026 tr:last-child td{border-bottom:0}
.co2026 .req{display:grid;grid-template-columns:.85fr 1.15fr;gap:34px;align-items:start;background:var(--pink);border-radius:24px;padding:34px}
.co2026 .req ul{padding-inline-start:19px;color:#4a3a3c}
.co2026 form{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:14px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px}
.co2026 label{font-weight:700;font-size:14.5px;display:block}
.co2026 label small{color:var(--mut);font-weight:400}
.co2026 input,.co2026 select,.co2026 textarea{width:100%;padding:12px;border:1px solid #cfcfd5;border-radius:11px;font:inherit;margin-top:5px;background:#fff}
.co2026 .full{grid-column:1/-1}
.co2026 .consent{display:flex;gap:9px;align-items:flex-start;font-weight:400}
.co2026 .consent input{width:auto;margin-top:6px}
.co2026 form .hp{position:absolute;inset:0 auto auto 0!important;min-width:0;padding:0;border:0;margin:0;width:1px;height:1px;opacity:0;pointer-events:none;clip-path:inset(50%)}
.co2026 #msg{margin:0;font-weight:800}
.co2026 .ok{color:#14713a}
.co2026 .err{color:#a30f15}
@media(max-width:1024px){.co2026 .chal{grid-template-columns:1fr 1fr}
.co2026 .tl{grid-template-columns:repeat(3,1fr)}
.co2026 .kanban{grid-template-columns:1fr 1fr}}
@media(max-width:900px){.co2026 .hero,.co2026 .grid3,.co2026 .grid2,.co2026 .trust,.co2026 .req{grid-template-columns:1fr}
.co2026 form{grid-template-columns:1fr}
.co2026 .dark,.co2026 .req{padding:24px 18px}
.co2026 section{padding:36px 0}}
@media(max-width:480px){.co2026 table{min-width:0;font-size:14px}
.co2026 td,.co2026 th{padding:9px}
.co2026 .chal,.co2026 .tl,.co2026 .kanban{grid-template-columns:1fr}
.co2026 .kpis{grid-template-columns:1fr 1fr 1fr;gap:7px}
.co2026 .kpi b{font-size:19px}
.co2026 .chat p{max-width:92%}
.co2026 .btn{padding:11px 18px}}
@media(prefers-reduced-motion:reduce){.co2026 *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
.co2026 .skip{position:absolute;inset-inline-start:16px;top:-60px;background:#141414;color:#fff;padding:10px 16px;z-index:50;border-radius:8px}
.co2026 .skip:focus{top:12px}
.co2026 .assets{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.co2026 .assets figure{margin:0}
.co2026 .assets img{width:100%;height:260px;object-fit:cover;border-radius:16px}
@media(max-width:700px){.co2026 .assets{grid-template-columns:1fr}}
.co2026{max-width:1240px;margin:auto;padding:0 20px}
/* redo 2026-12-21 — طبقة الشركات من المعاينة، مقيدة بـ .co2026 حتى لا تتسرب إلى هيدر/فوتر الموقع الموحّد؛ قواعد html/body والهيدر في المعاينة مغطاة بـ redo-2026.css (.nav-cta) */
.co2026 h1,.co2026 h2{letter-spacing:0}
.co2026 .btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px}
.co2026 .hero-cta .btn2{border-color:transparent;text-decoration:underline;text-underline-offset:5px}
.co2026 .hero-cta .btn:not(.btn2){min-height:52px;padding-inline:30px;font-size:17px}
.co2026 .card .btn:not(.featured .btn){background:#fff;color:#141414;border-color:#141414}
.co2026 .card .btn:not(.featured .btn):hover{background:#FFF0F2}
.co2026 .card.featured .btn,.co2026 form .btn{background:#E31E24;color:#fff;border-color:#E31E24}
.co2026 .num{color:#141414}
.co2026 .chal a{display:inline-flex;align-items:center;min-height:44px}
.co2026 .tabs button,.co2026 summary{min-height:44px}
.co2026 summary{display:flex;align-items:center}
.co2026 input,.co2026 select,.co2026 textarea{min-height:48px}
.co2026 .consent input{min-height:24px;width:24px;height:24px;flex-shrink:0}
.co2026 a:focus-visible,.co2026 button:focus-visible,.co2026 input:focus-visible,.co2026 select:focus-visible,.co2026 textarea:focus-visible,.co2026 summary:focus-visible{outline:3px solid #141414!important;outline-offset:2px}
.co2026 .dark a:focus-visible,.co2026 .dark button:focus-visible,.co2026 .panel a:focus-visible{outline-color:#fff!important}
@media(max-width:640px){.co2026 .hero-cta .btn:not(.btn2){width:100%}}
@media(prefers-reduced-motion:reduce){.co2026 *,.co2026 *::before,.co2026 *::after{transition:none!important;animation:none!important}}
</style>
<div class="co2026">
<div class="hero"><div>
<p class="eyebrow"><i></i>Manasa Digital بقيادة نواف البوسطة</p>
<h1>درّب فريقك على الذكاء الاصطناعي وأتمت العمليات التي تستهلك وقت شركتك</h1>
<p class="lead">حوّل عمليات شركتك إلى أنظمة ذكية: تدريب متخصص، أتمتة عمليات، وبناء أنظمة مخصصة بمخرجات واضحة وقياس بعد التسليم.</p>
<div class="hero-cta"><a class="btn" href="#request">احجز استشارة مجانية</a><a class="btn btn2" href="#demo">جرّب الحلول</a></div>
<p class="note">استشارة 30 دقيقة دون التزام، تبدأ بتشخيص عمليتك قبل أي عرض.</p>
<div class="proof"><span><b>+800</b>متدرب</span><span><b>~90</b>دورة</span><span><b>~130</b>ورشة</span></div>
</div>
<div class="panel" aria-label="واجهة نظام توضيحية ببيانات تجريبية">
<div class="panel-head"><b>لوحة تشغيل الشركة</b><span class="tag">بيانات تجريبية</span></div>
<div class="kpis"><div class="kpi"><b>128</b><span>طلب هذا الأسبوع</span></div><div class="kpi"><b>86</b><span>طلب مؤهل</span></div><div class="kpi"><b>9</b><span>يحتاج متابعة</span></div></div>
<div class="flow"><span>استقبال</span><em>←</em><span>تصنيف</span><em>←</em><span>تأهيل</span><em>←</em><span>توزيع</span><em>←</em><span>متابعة</span><em>←</em><span>تقرير</span></div>
<div class="row"><span>استقبال العملاء وتصنيفهم حسب النوع</span><span class="pill r">جديد</span></div>
<div class="row"><span>تأهيل الطلبات وتوزيعها على الفريق</span><span class="pill y">قيد المتابعة</span></div>
<div class="row"><span>تنبيهات الحالات المتأخرة عن موعدها</span><span class="pill r">تنبيه</span></div>
<div class="row"><span>تقارير الأداء اليومية للإدارة</span><span class="pill g">جاهز</span></div>
</div></div>

<section class="md-matrix"><h2>أي عملية تستحق أن تبدأ بها؟</h2><p>نقيس الوضع الحالي أولاً، ثم نقارن عينة مماثلة بعد التجربة لنقرر معك توسيع التنفيذ أو تعديل الحل.</p><details><summary>تدريب فرق العمل</summary><p>تفاوت جودة العمل بين الموظفين</p><strong>ما تستلمه</strong><p>ورشة على مهمة من عمل الفريق ودليل مراجعة</p><strong>كيف نقيس الأثر؟</strong><p>وقت إنجاز المهمة وأخطاء العينة</p><a href="#request">ناقش هذا الحل ←</a></details><details><summary>أتمتة العمليات</summary><p>نسخ الطلبات يدوياً</p><strong>ما تستلمه</strong><p>مسار تسجيل وإسناد مع تنبيه عند التعثر</p><strong>كيف نقيس الأثر؟</strong><p>الطلبات غير المسندة وزمن الإسناد</p><a href="#request">ناقش هذا الحل ←</a></details><details><summary>وكلاء الذكاء الاصطناعي</summary><p>تكرار الأسئلة في المحادثات</p><strong>ما تستلمه</strong><p>وكيل يجيب من مصادر تعتمدها ويحوّل الحالات الاستثنائية للموظف</p><strong>كيف نقيس الأثر؟</strong><p>دقة الإجابات في عينة مراجعة</p><a href="#request">ناقش هذا الحل ←</a></details><details><summary>تطوير الأنظمة والتطبيقات</summary><p>ضياع فرص البيع بين الملفات</p><strong>ما تستلمه</strong><p>سجل عملاء يوضح المسؤول وموعد المتابعة</p><strong>كيف نقيس الأثر؟</strong><p>عدد المتابعات المتأخرة</p><a href="#request">ناقش هذا الحل ←</a></details><details><summary>ربط الأنظمة والبيانات</summary><p>تعارض سجلات العميل</p><strong>ما تستلمه</strong><p>ربط الحقول بين النموذج ونظام العملاء مع سجل للأخطاء</p><strong>كيف نقيس الأثر؟</strong><p>السجلات المكررة وفشل المزامنة</p><a href="#request">ناقش هذا الحل ←</a></details><details><summary>استشارات التحول بالذكاء الاصطناعي</summary><p>صعوبة تحديد أولوية الاستثمار</p><strong>ما تستلمه</strong><p>خريطة عمليات وتجربة محددة النطاق ومعيار قبول</p><strong>كيف نقيس الأثر؟</strong><p>تكلفة المعاملة قبل التجربة وبعدها</p><a href="#request">ناقش هذا الحل ←</a></details></section>
<section><div class="sec-head"><h2>حلول حسب قطاعك</h2><p class="sub">ابدأ من العملية الأقرب لنشاط شركتك، لا من خدمة عامة.</p></div><div class="grid2">
<div class="card"><div class="num">ع</div><h3>العقارات</h3><p>تأهيل العملاء، مطابقة الطلبات بالعقارات، حجز المعاينات، ومتابعة فرص المبيعات.</p>
<div class="mini"><div class="row"><span>طلب معاينة — منطقة وميزانية محددة</span><span class="pill g">مؤهل</span></div><div class="row"><span>مطابقة مع 3 عقارات متاحة</span><span class="pill n">جاهز للإرسال</span></div></div>
<a class="btn" href="/industries/real-estate">استكشف الحلول العقارية</a></div>
<div class="card"><div class="num">ت</div><h3>التجارة الإلكترونية</h3><p>فرز المحادثات، تأهيل طلبات الجملة والتوريد، متابعة التوريد المتكرر، وتنسيق الهدايا والعاجل.</p>
<div class="mini"><div class="row"><span>طلب جملة لمقهى — توريد أسبوعي</span><span class="pill g">مؤهل</span></div><div class="row"><span>هدية عاجلة — تسليم اليوم</span><span class="pill y">تنسيق</span></div></div>
<a class="btn" href="/industries/ecommerce">استكشف حلول المتاجر</a></div></div></section>

<section><div class="sec-head"><h2>ثلاث طرق للعمل معنا</h2><p class="sub">اختر نقطة البداية المناسبة، والمخرجات محددة قبل التنفيذ.</p></div><div class="grid3">
<div class="card"><img src="/assets/agri-automation-01.webp" alt="ورشة أتمتة المهام الزراعية في حاضنة تقانة المعلومات والاتصالات، حمص" loading="lazy" style="width:100%;height:190px;object-fit:cover;border-radius:14px;margin-bottom:14px"><div class="num">1</div><h3>تدريب فرق العمل</h3><ul><li>تدريب متخصص حسب القسم والمهمة</li><li>تطبيقات على مهام الفريق الفعلية</li><li>مخرجات ومواد تبقى مع الفريق</li></ul><a class="btn btn2" href="/services">استكشف التدريب</a></div>
<div class="card"><div class="num">2</div><h3>أتمتة العمليات والأنظمة الذكية</h3><ul><li>من العمل اليدوي إلى سير عمل آلي</li><li>خدمة عملاء وتأهيل ومتابعة</li><li>تقارير ولوحات مؤشرات للإدارة</li></ul><a class="btn btn2" href="/services/whatsapp-customer-service">استكشف الأتمتة</a></div>
<div class="card featured"><div class="num">3</div><h3>الحل المتكامل</h3><ul><li>بناء النظام وتدريب الموظفين عليه</li><li>تشغيل ومتابعة بعد التسليم</li><li>قياس الأثر في اليوم 30</li></ul><a class="btn" href="#request" data-svc="الحل المتكامل: بناء النظام وتدريب الفريق">اطلب الحل المتكامل</a></div></div></section>

<section><div class="sec-head"><h2>تحديات نعالجها</h2><p class="sub">كل تحدٍّ مرتبط بحل محدد، لا بقائمة خدمات عامة.</p></div><div class="chal">
<div><b>ردود متأخرة</b><p>فرز وتصنيف تلقائي للمحادثات عند وصولها.</p><a href="/services/whatsapp-customer-service">حل خدمة العملاء</a></div>
<div><b>طلبات غير مؤهلة</b><p>تأهيل الطلب قبل وصوله إلى فريق المبيعات.</p><a href="/services/lead-qualification-sales">حل التأهيل</a></div>
<div><b>متابعة ضائعة</b><p>حالات موحدة وتنبيه عند تأخر أي طلب.</p><a href="#demo">شاهد النموذج</a></div>
<div><b>تقارير يدوية</b><p>لوحات مؤشرات يومية دون تجميع يدوي.</p><a href="#demo">شاهد النموذج</a></div>
<div><b>حجز فوضوي</b><p>حجز معاينات وزيارات بمواعيد مؤكدة.</p><a href="/industries/real-estate">حلول العقارات</a></div>
<div><b>محتوى بطيء</b><p>أتمتة صناعة المحتوى والإعلانات.</p><a href="/services">كل الخدمات</a></div>
<div><b>طلبات صيانة</b><p>تصنيف طلبات المستأجرين ومتابعتها.</p><a href="/industries/real-estate">حلول العقارات</a></div>
<div><b>أنظمة منفصلة</b><p>ربط الأنظمة وقواعد البيانات ببعضها.</p><a href="#request">اطلب تشخيصاً</a></div></div></section>

<section id="demo"><div class="dark"><h2>جرّب شكل النظام</h2><p class="sub">نماذج توضيحية ببيانات تجريبية معلنة، ليست مشاريع منفذة لعملاء.</p>
<div class="tabs" role="group" aria-label="اختر نموذج النظام"><button aria-pressed="true" class="on" onclick="coTab(0,this)">نظام إدارة العملاء CRM</button><button aria-pressed="false" onclick="coTab(1,this)">مساعد خدمة العملاء</button><button aria-pressed="false" onclick="coTab(2,this)">التقارير ولوحات المؤشرات</button><button aria-pressed="false" onclick="coTab(3,this)">متابعة المبيعات</button></div>
<div class="demo" id="d0"><h3>حالات العملاء</h3><div class="kanban">
<div class="col"><h4>جديد</h4><div class="tkt"><b>طلب 1044</b>استفسار عام<span class="pill n">بانتظار الفرز</span></div></div>
<div class="col"><h4>مؤهل</h4><div class="tkt"><b>طلب 1042</b>معاينة — ميزانية محددة<span class="pill g">مؤهل</span></div></div>
<div class="col"><h4>موعد</h4><div class="tkt"><b>طلب 1040</b>معاينة غداً 11 صباحاً<span class="pill y">مؤكد</span></div></div>
<div class="col"><h4>متابعة</h4><div class="tkt"><b>طلب 1043</b>طلب جملة — توريد متكرر<span class="pill r">متأخر يوماً</span></div></div>
</div><p class="note">تنبيه تلقائي عند تأخر أي حالة عن موعد متابعتها.</p></div>
<div class="demo chat" id="d1" hidden><p><span class="who">العميل</span><br>مرحباً، أريد حجز معاينة غداً.</p><p class="me"><span class="who">المساعد</span><br>تمام، ما المنطقة والميزانية المناسبة؟</p><p><span class="who">العميل</span><br>حمص، حتى 50 ألفاً.</p><p class="me"><span class="who">المساعد</span><br>سجّلت طلبك وسيتواصل الفريق لتأكيد الموعد. هل تفضّل الصباح أم المساء؟</p><p class="note">المساعد يجمع ويؤهل، والقرار النهائي يبقى لفريقك.</p></div>
<div class="demo" id="d2" hidden><h3>طلبات مؤهلة أسبوعياً (بيانات تجريبية)</h3><div class="bars">
<div class="bar" style="height:35%"><span>12</span></div><div class="bar" style="height:65%"><span>22</span></div><div class="bar" style="height:50%"><span>17</span></div><div class="bar" style="height:100%"><span>34</span></div><div class="bar" style="height:79%"><span>27</span></div></div>
<div class="axis"><span>الأسبوع 1</span><span>الأسبوع 2</span><span>الأسبوع 3</span><span>الأسبوع 4</span><span>الأسبوع 5</span></div>
<p class="note">ارتفاع كل عمود متناسب مع قيمته الفعلية.</p></div>
<div class="demo" id="d3" hidden>
<h3>فرصة بيع عقارية · طلب ١٠٤٢</h3>
<p>الميزانية محددة والمنطقة معروفة. اختر الخطوة التالية لتحديث قائمة المتابعة التجريبية.</p>
<label for="saleStage">مرحلة الفرصة</label>
<select id="saleStage"><option>مؤهلة</option><option>أُرسلت الخيارات</option><option>حُجزت المعاينة</option></select>
<p id="saleNext" aria-live="polite">قارن المتطلبات بالعقارات المتاحة.</p>
<button type="button" class="btn" id="saleReset">إعادة ضبط النموذج</button>
</div>
<a class="btn" href="#request">أريد حلاً مشابهاً لشركتي</a>
</div></section>

<section><div class="sec-head"><h2>أعمال موثقة</h2><p class="sub">نميّز بوضوح بين المنفذ فعلياً والنموذج التجريبي.</p></div><div class="grid3">
<div class="card"><h3>Manasa Digital</h3><p>منصة ولوحة تحكم ونظام طلبات بناه نواف مع وكلاء ذكاء اصطناعي، ويعمل اليوم على استقبال طلبات هذا الموقع.</p><span class="pill g">مشروع منفذ</span></div>
<div class="card"><h3>ورشات تدريبية</h3><p>ورشات ذكاء اصطناعي لجهات تعليمية ومؤسسية، ضمن +800 متدرب و~130 ورشة موثقة.</p><span class="pill g">تدريب منفذ</span></div>
<div class="card"><h3>حلول قطاعية</h3><p>نماذج توضيحية للعقارات والتجارة الإلكترونية ببيانات وهمية معلنة، لعرض آلية العمل قبل التنفيذ.</p><span class="pill y">نموذج تجريبي</span></div></div></section>

<section><div class="sec-head"><h2>رحلة التعاون</h2><p class="sub">من التشخيص إلى قياس الأثر، بخطوات واضحة.</p></div><div class="tl">
<div><b>1 التشخيص</b><p>فهم العملية الحالية</p></div><div><b>2 الحل والنطاق</b><p>تحديد المخرجات</p></div><div><b>3 العرض</b><p>عرض مخصص بالنطاق</p></div><div><b>4 التنفيذ والاختبار</b><p>بناء وتجربة على بياناتك</p></div><div><b>5 التدريب والتسليم</b><p>تأهيل الفريق للتشغيل</p></div><div><b>6 المتابعة</b><p>قياس الأثر في اليوم 30</p></div></div></section>

<section><div class="trust"><img src="/assets/nawaf-portrait.webp" alt="نواف البوسطة، مؤسس Manasa Digital">
<div><h2>تعرف على من يقود Manasa Digital</h2><p>نواف البوسطة، مؤسس Manasa Digital ومدرب ومطور حلول الذكاء الاصطناعي وأتمتة الأعمال. العلامة التجارية هي Manasa Digital، ونواف هو الوجه المهني الذي يشرف على التشخيص والتنفيذ والتدريب.</p>
<div class="stats"><span><b>+800</b>متدرب</span><span><b>~90</b>دورة</span><span><b>~130</b>ورشة</span></div></div></div></section>

<section><div class="sec-head"><h2>أسئلة شائعة ومقارنة</h2></div>
<details><summary>هل تحتاج شركتي فريقاً تقنياً؟</summary><p>لا، نبني النظام وندرّب فريقك على تشغيله، مع متابعة بعد التسليم.</p></details>
<details><summary>هل تبدأون بتشخيص؟</summary><p>نعم، نفهم العملية الحالية أولاً قبل أي عرض أو تنفيذ.</p></details>
<details><summary>هل الأسعار ثابتة؟</summary><p>العرض مخصص حسب النطاق بعد التشخيص، دون أسعار معلنة مسبقاً.</p></details>
<div class="tbl-wrap"><table><tr><th></th><th>تدريب</th><th>أتمتة</th><th>حل متكامل</th></tr>
<tr><td><b>المخرج</b></td><td>فريق مؤهل</td><td>نظام يعمل</td><td>نظام وفريق مؤهل</td></tr>
<tr><td><b>المتابعة</b></td><td>مواد للفريق</td><td>تشغيل ومراقبة</td><td>قياس في اليوم 30</td></tr>
<tr><td><b>البداية</b></td><td>تشخيص احتياج الفريق</td><td>تشخيص العملية</td><td>تشخيص شامل</td></tr></table></div></section>

${deepenHtml}
<section id="request"><div class="req"><div>
<h2>اطلب حلاً مخصصاً لشركتك</h2><p class="sub">الخطوة التالية: نراجع طلبك ونرد عليك عبر وسيلة التواصل المفضلة لترتيب استشارة 30 دقيقة دون التزام.</p>
<ul><li>تشخيص قبل أي عرض أو سعر</li><li>مخرجات محددة قبل التنفيذ</li><li>تدريب فريقك على التشغيل</li><li>قياس الأثر في اليوم 30</li></ul>
<p class="note">تفضّل التواصل المباشر؟ <a href="https://wa.me/963985323170">واتساب +963 985 323 170</a></p></div>
<form id="f" method="post" action="/api/workshop-request" novalidate>
<input type="hidden" name="source_page" value="/companies">
<input type="hidden" name="channel" value="web">
<label>اسمك *<input name="contact_name" required maxlength="120" autocomplete="name"></label>
<label>اسم الشركة *<input name="organization_name" required maxlength="150" autocomplete="organization"></label>
<label>الدولة *<input name="country" required maxlength="80" autocomplete="country-name"></label>
<label>الخدمة المطلوبة<select name="service_type" id="svc">
<option>جلسة استشارية مجانية للشركات</option>
<option selected>الحل المتكامل: بناء النظام وتدريب الفريق</option>
<option>تدريب الموظفين والقيادات</option>
<option>أتمتة العمليات والأنظمة الذكية</option>
<option>مساعد خدمة عملاء ذكي</option>
<option>نظام إدارة عملاء ومتابعة مبيعات (CRM)</option>
<option>تقارير ولوحات مؤشرات</option>
<option>حل مخصص / غير متأكد بعد</option></select></label>
<label>قطاع الشركة <small>(اختياري)</small><input name="sector" maxlength="80" placeholder="مثال: عقارات، تجارة إلكترونية"></label>
<label>وسيلة التواصل المفضلة<select name="preferred_contact" id="pref"><option value="whatsapp">واتساب</option><option value="email">البريد الإلكتروني</option></select></label>
<label id="phone-wrap">رقم واتساب *<input name="phone" inputmode="tel" maxlength="40" autocomplete="tel" placeholder="+963 ..."></label>
<label id="email-wrap" hidden>البريد الإلكتروني *<input name="email" type="email" maxlength="150" autocomplete="email"></label>
<label class="full">وصف مختصر للاحتياج <small>(اختياري)</small><textarea name="notes" rows="3" maxlength="1000" placeholder="ما العملية التي تريد تطويرها؟"></textarea></label>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="full consent"><input type="checkbox" name="consent" required><span>أوافق على استخدام بياناتي للرد على هذا الطلب والتواصل بشأنه. * <a href="/privacy.html">سياسة الخصوصية</a></span></label>
<label class="full consent"><input type="checkbox" name="marketing_consent"><span>أوافق اختيارياً على تلقي رسائل تسويقية مستقبلية من Manasa Digital، ويمكنني إيقافها في أي وقت.</span></label>
<button class="btn full" type="submit" id="submit-btn">إرسال الطلب</button>
<p class="full" id="msg" role="status" aria-live="polite"></p>
</form></div></section>
<section class="wrap"><h2>من أعمالنا الموثقة</h2><div class="assets"><figure><img src="/assets/pulse-ring.webp" alt="مشروع Pulse Ring" loading="lazy"><figcaption>Pulse Ring — مشروع فريق، نموذج تقني موثق.</figcaption></figure><figure><img src="/assets/agri-automation-01.webp" alt="ورشة أتمتة المهام الزراعية بقيادة نواف البوسطة، حاضنة حمص" loading="lazy"><figcaption>ورشة أتمتة المهام الزراعية — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.</figcaption></figure><figure><img src="/assets/forum-board.webp" alt="لوحة مشروع ملتقى" loading="lazy"><figcaption>واجهة مشروع من أعمال Manasa Digital الموثقة.</figcaption></figure></div></section></div>
<script>
const saleStage=document.getElementById('saleStage');
function updateSale(){
 document.getElementById('saleNext').textContent=['قارن المتطلبات بالعقارات المتاحة.','حدّد موعد اتصال لمراجعة الخيارات مع العميل.','أرسل عنوان العقار وذكّر مسؤول المعاينة بالموعد.'][saleStage.selectedIndex];
}
saleStage.addEventListener('change',updateSale);
document.getElementById('saleReset').addEventListener('click',()=>{saleStage.selectedIndex=0;updateSale()});
function coTab(i,b){document.querySelectorAll(".tabs button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');[0,1,2,3].forEach(j=>document.getElementById('d'+j).hidden=j!==i)}
const form=document.getElementById('f'),msg=document.getElementById('msg'),pref=document.getElementById('pref');
function syncPref(){const wa=pref.value==='whatsapp';document.getElementById('phone-wrap').hidden=!wa;document.getElementById('email-wrap').hidden=wa}
pref.addEventListener('change',syncPref);syncPref();
document.querySelectorAll('[data-svc]').forEach(a=>a.addEventListener('click',()=>{form.elements.service_type.value=a.dataset.svc}));
try{const q=new URLSearchParams(location.search).get('solution');if(q){const sel=form.elements.service_type;[...sel.options].forEach(o=>{if(o.text===q)sel.value=o.value})}}catch(e){}
let idemKey=null;
form.addEventListener('submit',async e=>{e.preventDefault();
 const data=Object.fromEntries(new FormData(form).entries());
 data.consent=form.elements.consent.checked;data.marketing_consent=form.elements.marketing_consent.checked;
 const fail=t=>{msg.textContent=t;msg.className='full err'};
 if(!data.contact_name||data.contact_name.trim().length<2)return fail('أدخل اسمك.');
 if(!data.organization_name||data.organization_name.trim().length<2)return fail('أدخل اسم الشركة.');
 if(!data.country||data.country.trim().length<2)return fail('أدخل الدولة.');
 if(data.preferred_contact==='whatsapp'&&!data.phone)return fail('أدخل رقم واتساب أو غيّر وسيلة التواصل.');
 if(data.preferred_contact==='email'&&!data.email)return fail('أدخل البريد الإلكتروني أو غيّر وسيلة التواصل.');
 if(!data.consent)return fail('الموافقة على الرد على الطلب مطلوبة.');
 if(!idemKey)idemKey=crypto.randomUUID();
 const btn=document.getElementById('submit-btn');btn.disabled=true;msg.textContent='جارٍ الإرسال…';msg.className='full';
 try{const res=await fetch('/api/workshop-request',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':idemKey},body:JSON.stringify(data)});
  const j=await res.json().catch(()=>({}));
  if(res.ok){msg.textContent='وصل طلبك، سنرد عليك عبر وسيلة التواصل المفضلة لترتيب الاستشارة.';msg.className='full ok';form.reset();syncPref();idemKey=null}
  else fail('تعذر الإرسال: '+(j.error||'حاول مجدداً أو تواصل واتساب.'));
 }catch(err){fail('تعذر الاتصال، حاول مجدداً أو تواصل واتساب.')}
 btn.disabled=false;
});

</script>`;
    const body = (!isEn ? redesignAr + linksHtml + faqHtml + deepenSticky + floatWa : hero + problemsHtml + servicesHtml + compareHtml + sectorsHtml + demosHtml + workHtml + journeyHtml + trainerHtml + linksHtml + faqHtml + deepenHtml +
      renderSectorRequest('company',
        L('احجز استشارتك المجانية أو اطلب خدمة لشركتك', 'Book your free consultation or request a service for your company'),
        L('عبّئ الحقول الأساسية وسنتواصل معك لتنسيق الخطوة التالية. الحقول الإضافية اختيارية وتساعدنا على فهم احتياجك قبل أول مكالمة.', 'Fill in the basic fields and we will contact you to arrange the next step. The extra fields are optional and help us understand your need before the first call.'),
        L('أرسل الطلب', 'Send request'), lang) +
      deepenSticky + floatWa + '<script src="/assets/companies-tools.js" defer></script>');

    /* ---------- 15) SEO + Schema ---------- */
    const path = isEn ? '/en/companies' : '/companies';
    const title = L('تدريب الذكاء الاصطناعي للشركات وأتمتة الأعمال', 'AI Training for Companies & Business Automation');
    const description = L(
      'درّب فريق شركتك على الذكاء الاصطناعي وأتمت العمليات المتكررة: تدريب موظفين وقيادات، أنظمة إدارة عملاء ومساعدون أذكياء وتقارير، أو حل متكامل يبني النظام ويدرّب فريقك على استخدامه. ابدأ باستشارة مجانية 30 دقيقة.',
      'Train your company team on AI and automate repetitive processes: employee and leadership training, CRM systems, AI assistants and reports, or an integrated solution that builds the system and trains your team to use it. Start with a free 30-minute consultation.');
    const personId = `${origin}/#nawaf`;
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Service', '@id': `${origin}${path}#service`, name: title, description,
          url: `${origin}${path}`, provider: { '@id': personId },
          areaServed: L('الشركات الناطقة بالعربية', 'Arabic-speaking companies'),
          hasOfferCatalog: { '@type': 'OfferCatalog', name: L('خدمات الشركات', 'Company services'),
            itemListElement: COMPANY_SERVICES.slice(1, 4).map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: isEn ? s.en : s.value } })) } },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: L('الرئيسية', 'Home'), item: origin + (isEn ? '/en' : '/') },
          { '@type': 'ListItem', position: 2, name: L('الشركات', 'Companies'), item: `${origin}${path}` } ] },
        { '@type': 'FAQPage', mainEntity: faqList.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }
      ]
    };
    return page(title, description, path, body, schema, true, '', lang);
  };
};
module.exports.COMPANY_SERVICES = COMPANY_SERVICES;
module.exports.WA_NUMBER = WA_NUMBER;
