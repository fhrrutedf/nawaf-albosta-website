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
    waAr: 'مرحباً نواف، أريد طلب استشارة تعريفية لشركتي لمناقشة تدريب الفريق أو أتمتة العمليات.',
    waEn: 'Hello Nawaf, I would like to request an introductory consultation for my company to discuss team training or process automation.' },
  { value: 'تدريب الموظفين والقيادات', en: 'Employee & leadership training',
    waAr: 'مرحباً نواف، أريد مناقشة تدريب موظفي شركتي على الذكاء الاصطناعي.',
    waEn: 'Hello Nawaf, I would like to discuss AI training for my company’s employees.' },
  { value: 'أتمتة العمليات والأنظمة الذكية', en: 'Process automation & smart systems',
    waAr: 'مرحباً نواف، أريد مناقشة أتمتة عملية متكررة في شركتي بأدواتنا الحالية حيث يمكن الربط.',
    waEn: 'Hello Nawaf, I would like to discuss automating a process in my company and building a smart system for it.' },
  { value: 'الحل المتكامل: بناء النظام وتدريب الفريق', en: 'Integrated solution: train the team & automate one process with your tools',
    waAr: 'مرحباً نواف، أريد جلسة لتحديد الحل المتكامل المناسب لشركتي: تدريب الفريق وأتمتة عملية ذات أولوية بأدواتنا الحالية.',
    waEn: 'Hello Nawaf, I would like a session to define the right integrated solution for my company: training the team and automating one priority process with our current tools.' },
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
       ['حل متكامل: تدريب الفريق وأتمتة عملية ذات أولوية بأدواتكم الحالية حيث يمكن الربط', 'An integrated solution: train the team and automate one priority process with your current tools where they can connect'], INTEGRATED]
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
      ['تشخيص العملية وتحديد أين تفيد الأتمتة وأين يفيد التدريب', 'Diagnosing the process: where automation helps and where training helps'],
      ['تصميم حل يناسب سير عمل فريقك لا العكس', 'Designing a solution that fits your team’s workflow, not the reverse'],
      ['أتمتة عملية ذات أولوية باستخدام أنظمتكم الحالية حيث يمكن الربط — دون اشتراط نظام جديد', 'Automating one priority process using your current systems where they can connect — no new system required'],
      ['إعداد ما يلزم على حسابات شركتك وتحت إدارتها إن احتجتم أداة غير متاحة، بعد شرح السبب والموافقة', 'Setting up what is needed on your company’s accounts, under its management, only if a tool is missing — after explaining why and getting approval'],
      ['اختباره مع الفريق قبل الإطلاق', 'Testing it with the team before launch'],
      ['تدريب الفريق على العملية والأدوات المستخدمة بمهام حقيقية', 'Training the team on the process and the tools used, with real tasks'],
      ['تدريب القيادات على متابعة الاستخدام والمؤشرات', 'Training leadership to follow up usage and indicators'],
      ['أدلة استخدام بالعربية مكتوبة لطريقة شغلكم', 'Arabic usage guides written for how you work'],
      ['برومبتات وقوالب جاهزة داخل سير العمل', 'Ready prompts and templates inside the workflow'],
      ['خطة إطلاق تدريجي بمسؤوليات واضحة', 'A gradual launch plan with clear responsibilities'],
      ['متابعة التطبيق وفق النطاق المتفق عليه لمعالجة ما يظهر في الاستخدام الفعلي', 'Implementation follow-up within the agreed scope, addressing what real usage reveals'],
      ['قياس النتائج وفق خطة المشروع، مع تقرير نتائج وتوصيات حسب البيانات المتاحة', 'Measuring results on the agreed schedule, with a results report and recommendations based on the available data']
    ];
    const deliverables = [
      ['عملية مؤتمتة تعمل بأدوات شركتك الحالية حيث يمكن الربط، وعلى حساباتها وتحت إدارتها', 'An automated process running with your company’s current tools where they can connect, on its accounts and under its management'],
      ['فريق مدرّب على العملية في مهامه الفعلية', 'A team trained on the process in their actual tasks'],
      ['دليل استخدام بالعربية', 'An Arabic usage guide'],
      ['قوالب وبرومبتات جاهزة للمهام المتكررة', 'Ready templates and prompts for recurring tasks'],
      ['صلاحيات ومسؤوليات واضحة لكل خطوة حساسة', 'Clear permissions and responsibilities for every sensitive step'],
      ['المتابعة وقياس النتائج وفق خطة المشروع مع تقرير نتائج وتوصيات حسب البيانات المتاحة', 'Follow-up and measurement as agreed with a results report and recommendations based on the available data']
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
       ['عملية مؤتمتة بأدواتكم وفريق يستخدمها فعلياً', 'An automated process with your tools that the team actually uses']],
      [['لمن يناسب أكثر', 'Best suited for'],
       ['فريق لم يبنِ عادة استخدام منظمة بعد', 'A team without an organized usage habit yet'],
       ['عملية واضحة ومتكررة تستهلك وقتاً', 'A clear, repetitive, time-consuming process'],
       ['عملية مهمة وتبنّي الفريق لها حاسم', 'An important process where team adoption is decisive']],
      [['ماذا نبني أو نقدّم', 'What we build or deliver'],
       ['تدريب عملي ومواد مرجعية وبرومبتات', 'Practical training, reference materials, and prompts'],
       ['نظام أو أتمتة على حسابات شركتك', 'A system or automation on your company’s accounts'],
       ['أتمتة عملية بأدواتكم + تدريب الفريق + أدلة استخدام', 'Process automation with your tools + team training + usage guides']],
      [['تدريب الفريق', 'Team training'],
       ['هو جوهر الخدمة', 'It is the core of the service'],
       ['شرح تشغيل أساسي عند التسليم', 'Basic operation walkthrough at delivery'],
       ['تدريب كامل على العملية والأدوات بمهام حقيقية', 'Full training on the process and tools with real tasks']],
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
       ['عملية مؤتمتة + فريق مدرّب + أدلة + خطة متابعة', 'Automated process + trained team + guides + follow-up plan']],
      [['المتابعة بعد التسليم', 'Post-delivery follow-up'],
       ['ضمن نطاق متفق عليه', 'Within an agreed scope'],
       ['ضمن نطاق متفق عليه', 'Within an agreed scope'],
       ['المتابعة وقياس النتائج وفق خطة المشروع، مع تقرير نتائج وتوصيات حسب البيانات المتاحة', 'Follow-up and measurement as agreed, with a results report and recommendations based on the available data']],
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
      [['مراجعة الطلب والاستشارة التعريفية', 'Request review and introductory consultation'], ['نفهم احتياجك ونحدد إن كان هناك اتجاه يستحق المتابعة', 'We understand your need and whether there is a direction worth pursuing']],
      [['فهم الاحتياج', 'Understanding the need'], ['من يستخدم الحل؟ وما العملية أو المهارة المستهدفة بالضبط؟', 'Who will use the solution, and which process or skill exactly is targeted?']],
      [['تحليل العملية أو مستوى الفريق', 'Analyzing the process or team level'], ['نراجع سير العمل الحالي أو مستوى الفريق لتحديد نقطة البداية', 'We review the current workflow or team level to set the starting point']],
      [['اقتراح الحل والنطاق', 'Proposing the solution and scope'], ['نقترح الأنسب: تدريب، أتمتة، أو حلاً متكاملاً — بنطاق واضح', 'We propose the best fit: training, automation, or an integrated solution — with clear scope']],
      [['عرض مخصص مكتوب', 'Written custom offer'], ['النطاق والمخرجات والجدول وآلية العمل قبل أي تنفيذ', 'Scope, deliverables, timeline, and way of working before any implementation']],
      [['تنفيذ واختبار وتدريب', 'Implementation, testing, and training'], ['بناء أو تدريب على مراحل، مع اختبار ومراجعة بشرية للحساس', 'Staged build or training, with testing and human review of sensitive steps']],
      [['تسليم ومتابعة', 'Delivery and follow-up'], ['تسليم موثق على حسابات شركتك ومتابعة ضمن نطاق متفق عليه', 'Documented delivery on your company’s accounts and follow-up within an agreed scope']]
    ];

    /* ---------- 12) الأسئلة الشائعة (15 بعد دمج المكرر — دوت C04) ---------- */
    const faqList = [
      [['ماذا تشمل الاستشارة التعريفية المجانية وكم مدتها وكيف تتم؟', 'What does the free introductory consultation include, how long is it, and how does it happen?'],
       ['استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب، تُعقد عن بُعد بالعربية. نحدد خلالها مدى ملاءمة خدماتنا لاحتياجات مؤسستك. إرسال الطلب لا يحجز موعداً ولا يضمن القبول، ولا تشمل الاستشارة تنفيذاً مجانياً أو دراسة تقنية تفصيلية؛ وقد يُقدّم التشخيص الفني التفصيلي كخدمة مدفوعة باتفاق منفصل.', 'A free 30-minute introductory consultation after we review your request, held online in Arabic. We assess whether our services fit your organization’s needs. Submitting a request does not reserve an appointment or guarantee acceptance, and the consultation does not include implementation or a detailed technical study; a detailed technical diagnosis may be offered separately for a fee.']],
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
       ['لا نبدأ باستبدال النظام. نراجع ما تستخدمونه ونحدد ما يمكن ربطه أو تنظيمه بأدواتكم الحالية. إذا احتجنا تطويراً خاصاً نشرح السبب قبل الموافقة.', 'We do not start by replacing your system. We review what you use and identify what can be connected or organized with your current tools. If custom development is needed, we explain why before you approve.']],
      [['هل يشترط الحل المتكامل بناء نظام جديد؟ وهل تدرّبون فريقنا؟', 'Does the integrated solution require building a new system? And do you train our team?'],
       ['لا يشترط نظاماً جديداً: الحل المتكامل تدريب الفريق وأتمتة عملية ذات أولوية باستخدام أنظمتكم الحالية حيث يمكن الربط، مع تدريب كامل على العملية والأدوات بمهام حقيقية وأدلة عربية. في الأتمتة وحدها نقدّم شرح تشغيل أساسياً عند التسليم.', 'No new system is required: the integrated solution trains your team and automates one priority process using your current systems where they can connect, with full training on the process and tools through real tasks and Arabic guides. In automation alone, we provide a basic operation walkthrough at delivery.']],
      [['ماذا نستلم عند التسليم؟ وهل توجد متابعة بعده؟', 'What do we receive at delivery, and is there follow-up afterwards?'],
       ['حسب الخدمة: عملية مؤتمتة بأدواتكم الحالية حيث يمكن الربط وعلى حساباتكم، فريق مدرّب، دليل استخدام بالعربية، قوالب وبرومبتات، صلاحيات واضحة، وخطة متابعة — تُحدد بدقة في العرض المخصص. المتابعة ضمن نطاق يُتفق عليه في العرض: معالجة ما يظهر في الاستخدام الفعلي وتحسينات لاحقة، دون دعم مفتوح بلا حدود غير متفق عليها.', 'Depending on the service: an automated process with your current tools where they can connect, on your accounts, a trained team, an Arabic usage guide, templates and prompts, clear permissions, and a follow-up plan — defined precisely in the custom offer. Follow-up is within a scope agreed in the offer: handling what real usage reveals and later improvements, without unlimited open-ended support that was not agreed.']],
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
      <p>${escape(L('ندرب فريقك على مهامه الفعلية، ونؤتمت عملية متفقاً عليها بأدوات شركتك الحالية حيث يمكن الربط. نقيس الأثر قبل التوسع، بمراجعة بشرية للخطوات الحساسة ودون وعود نتائج مضمونة.', 'We train your team on its actual tasks and automate an agreed process with your company’s current tools where they can connect. We measure the impact before expanding, with human review of sensitive steps and no guaranteed outcomes.'))}</p>
      <div class="sector-actions">
        ${formBtn(CONSULTATION, 'اطلب استشارة تعريفية', 'Request an introductory consultation')}
        <a class="button secondary" href="#services">${escape(L('استكشف حلول الشركات', 'Explore company solutions'))}</a>
      </div>
      <p class="co-hero-note">${escape(L('عن بُعد · بالعربية · دون التزام', 'Online · in Arabic · no commitment'))}</p>
      <p class="co-hero-note">${escape(L('استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب. لا تشمل تنفيذاً أو تشخيصاً تقنياً تفصيلياً.', 'A free 30-minute introductory consultation after we review your request. It does not include implementation or a detailed technical diagnosis.'))} ${waBtn(CONSULTATION)}</p>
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
    <h2 id="services-h">${escape(L('ثلاثة نماذج للعمل مع شركتك', 'Three ways to work with us'))}</h2>
    <p class="co-sub">${escape(L('اختر ما يناسب احتياج شركتك الآن؛ ويمكن البدء بخدمة واحدة ثم التوسع بعد أن ترى النتيجة فعلياً.', 'Choose what fits your company’s need now; you can start with one service and expand after seeing the actual result.'))}</p>
    <div class="co-grid co-grid-3">
      <article class="co-card co-service" id="service-training">
        <h3>A · ${escape(L('تدريب الموظفين والقيادات على الذكاء الاصطناعي', 'AI training for employees and leaders'))}</h3>
        <p>${escape(L('تدريب عملي بالعربية على مهام أقسامكم نفسها — مبيعات، تسويق، إدارة، موارد بشرية، خدمة عملاء — حتى يستخدم الفريق الذكاء الاصطناعي بثقة ومراجعة، لا بتجارب متفرقة.', 'Practical Arabic training on your own departments’ tasks — sales, marketing, administration, HR, customer service — so the team uses AI with confidence and review, not scattered experiments.'))}</p>
        ${ul(trainingItems)}
        <h4>${escape(L('أنواع التدريب', 'Training types'))}</h4>
        <dl class="co-types">${trainingTypes.map(([tAr, tEn, dAr, dEn]) => `<div><dt>${escape(L(tAr, tEn))}</dt><dd>${escape(L(dAr, dEn))}</dd></div>`).join('')}</dl>
        <p class="co-note">${escape(L('مدة التدريب ومحتواه يُحددان حسب مستوى الفريق وهدفه — لا ساعات ثابتة مفروضة، ولا أداة بعينها شرطاً للتدريب.', 'Training duration and content are set by the team’s level and goal — no fixed hours imposed, and no specific tool is a condition for training.'))}</p>
        <p class="co-card-cta">${formBtn(TRAINING, 'ناقش تدريب فريقك', 'Discuss training your team')} ${waBtn(TRAINING)}</p>
      </article>
      <article class="co-card co-service" id="service-automation">
        <h3>B · ${escape(L('أتمتة العمليات والأنظمة الذكية', 'Process automation and smart systems'))}</h3>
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
        <h3>C · ${escape(L('الحل المتكامل: تدريب الفريق وأتمتة عملية بأدواتكم', 'Integrated solution: train the team and automate one process with your tools'))}</h3>
        <p>${escape(L('عندما يحتاج الفريق إلى مهارة جديدة وعملية متكررة قابلة للأتمتة. نبدأ مما لديكم: تدريب على المهام الفعلية وأتمتة عملية ذات أولوية بأنظمتكم الحالية حيث يمكن الربط، دون اشتراط نظام جديد.', 'When the team needs a new skill and a repetitive process can be automated. We start from what you have: training on actual tasks and automating one priority process with your current systems where they can connect — no new system required.'))}</p>
        ${ul(integratedItems)}
        <h4>${escape(L('ماذا تستلم شركتك؟', 'What does your company receive?'))}</h4>
        ${ul(deliverables)}
        <p class="co-card-cta">${formBtn(INTEGRATED, 'اطلب تقييماً لحالتك', 'Request an assessment')} ${waBtn(INTEGRATED)}</p>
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
        <p class="co-note">${escape(L('أرقام تقديرية بحسب إحصاء المدرب منذ 2023، تشمل متدربي الدورات والورش، وليست عدد عملاء الشركات.', 'Approximate figures by the trainer’s own count since 2023, covering course and workshop trainees — not a count of company clients.'))}</p>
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
      <article class="co-card"><h3><a href="/companies/decision-guide">${escape(L('كيف تختار بين التدريب والأتمتة؟', 'How to choose between training and automation? (Arabic)'))}</a></h3><p>${escape(L('دليل قرار: متى تدرب فريقك ومتى تؤتمت عملية، وكيف تقيس الأثر بعد 30 يوماً.', 'A decision guide: when to train your team, when to automate a process, and how to measure impact after 30 days.'))}</p></article>
    </div>
    <p class="co-note"><a href="${isEn ? '/en/services/ai-automation' : '/services/ai-automation'}">${escape(L('صفحة خدمة أتمتة الأعمال ومساعد خدمة العملاء على واتساب', 'AI business automation & WhatsApp customer-service assistant service page'))}</a> · <a href="${isEn ? '/en/institutes' : '/institutes'}">${escape(L('للمعاهد والمدارس: برنامج الذكاء الاصطناعي للمعلمين', 'For institutes and schools: the AI for Teachers program'))}</a></p>
  </section>`;

    const faqHtml = `
  <section class="co-section" id="faq" aria-labelledby="faq-h">
    <h2 id="faq-h">${escape(L('الأسئلة الشائعة', 'Frequently asked questions'))}</h2>
    <div class="faq">
      ${faqList.map(x => `<details class="faq-item"><summary>${escape(x.q)}<span class="plus">+</span></summary><div class="ans">${escape(x.a)}</div></details>`).join('')}
    </div>
  </section>`;

    const floatWa = `<a class="wa-float co-wa-float" href="${waLink(isEn ? COMPANY_SERVICES[0].waEn : COMPANY_SERVICES[0].waAr)}" target="_blank" rel="noopener" aria-label="${escape(L('طلب استشارة تعريفية عبر واتساب', 'Request an introductory consultation on WhatsApp'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.1.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg><span>${escape(L('اطلب استشارة تعريفية', 'Request a consultation'))}</span></a>`;

    /* deepen-home 2026-12-21 — طبقة تعميق الشركات من المعاينة (قسم قبل النموذج + مبدّل لغة + شريط CTA جوال).
       العربية افتراضية في /companies والإنجليزية في /en/companies، وكلتاهما كاملة في HTML. لا مساس بـ H1/title/النماذج. */
    const deepenHtml = `<link rel="stylesheet" href="/assets/deepen-home.css">`;
    const deepenSticky = `<nav class="dp-sticky" data-watch="${isEn ? '#companies-form' : '#request'}" aria-label="${isEn ? 'Quick action' : 'إجراء سريع'}"><span class="proof">${isEn ? 'A free 30-minute introductory consultation after request review' : 'استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب'}</span><a data-model="intro" href="${isEn ? '#companies-form' : '#request'}">${isEn ? 'Request an introductory consultation' : 'اطلب استشارة تعريفية'}</a></nav><script src="/assets/deepen-home.js" defer></script>`;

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
.co2026 .ferr{display:none;color:#a30f15;font-weight:700;font-size:13.5px;margin-top:4px}
.co2026 .ferr.on{display:block}
.co2026 [aria-invalid="true"]{border-color:#c2141a!important;box-shadow:0 0 0 2px rgba(227,30,36,.18)}
.co2026 button[disabled]{opacity:.6;cursor:wait}
.wa-float.co-wa-hidden{opacity:0;visibility:hidden;pointer-events:none;transform:translateY(8px)}
.wa-float{transition:opacity .2s,transform .2s,visibility .2s}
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
/* companies mockup 2026-12-24 — هيرو داكن كالصورة التخيلية، بلا أرقام غير موثقة */
.co2026 .hero{background:radial-gradient(720px 460px at 88% 0,rgba(227,30,36,.42),transparent 62%),radial-gradient(560px 380px at 6% 88%,rgba(227,30,36,.20),transparent 64%),linear-gradient(155deg,#050505,#141414 58%,#200608);color:#fff;border:1px solid rgba(227,30,36,.45);border-radius:26px;padding:52px 44px;margin-top:22px;box-shadow:0 28px 64px rgba(20,20,20,.28)}
.co2026 .hero .eyebrow{background:rgba(227,30,36,.12);color:#ff8a8e;border:1px solid rgba(227,30,36,.65)}
.co2026 .hero h1{color:#fff}
.co2026 .hero .lead{color:#e3e3e7}
.co2026 .hero .note{color:#bcbcc3}
.co2026 .hero .btn2{background:transparent;color:#fff;border-color:rgba(255,255,255,.55)}
.co2026 .hero .btn2:hover{background:rgba(255,255,255,.10);color:#fff}
.co2026 .hero .proof{border-top-color:rgba(255,255,255,.18)}
.co2026 .hero .proof b{color:#ff4d52}
.co2026 .hero .proof span{color:#c9c9cf}
.co2026 .co-photo{position:relative;margin:0}
.co2026 .co-photo img{width:100%;display:block;border-radius:20px;border:1px solid rgba(227,30,36,.55);box-shadow:0 24px 54px rgba(0,0,0,.5);aspect-ratio:4/3;object-fit:cover}
.co2026 .co-chip{position:absolute;background:rgba(10,10,12,.88);border:1px solid rgba(227,30,36,.7);color:#fff;border-radius:14px;padding:9px 14px;font-weight:800;font-size:14px;box-shadow:0 14px 32px rgba(0,0,0,.45)}
.co2026 .co-chip small{display:block;color:#ffb3b8;font-weight:700;font-size:12px}
.co2026 .co-chip.top{top:14px;inset-inline-start:14px}
.co2026 .co-chip.bottom{bottom:14px;inset-inline-end:14px}
.co2026 .co-models{background:linear-gradient(160deg,#0a0a0b,#17171a 62%,#1d0507)!important;color:#fff!important;border:1px solid rgba(227,30,36,.4);border-radius:26px;padding:42px 34px;margin-top:26px}
.co2026 .co-models .sub{color:#c4c4cb!important}
.co2026 .co-models h2,.co2026 .co-models h3{color:#fff!important}
.co2026 .co-models .card{background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(227,30,36,.06))!important;border-color:rgba(227,30,36,.45);color:#fff!important}
.co2026 .co-models .card p,.co2026 .co-models .card ul{color:#dcdce1!important}
.co2026 .co-models .num{background:rgba(227,30,36,.14);color:#ff6b70;border:1px solid rgba(227,30,36,.6)}
.co2026 .co-models .card.featured{border-color:#e31e24;box-shadow:0 0 0 1px #e31e24,0 22px 48px rgba(227,30,36,.22)}
.co2026 .co-models .card .btn:not(.featured .btn){background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
@media(max-width:900px){.co2026 .hero{padding:34px 22px}.co2026 .co-models{padding:30px 20px}}
@media(max-width:480px){.co2026 .co-chip{font-size:12.5px;padding:7px 10px}}
</style>
<div class="co2026">
<div class="hero"><div>
<p class="eyebrow"><i></i>Manasa Digital بقيادة نواف البوسطة</p>
<h1>تدريب الذكاء الاصطناعي وأتمتة أعمال شركتك</h1>
<p class="lead">ندرب فريقك على مهامه الفعلية، ونؤتمت عملية متفقاً عليها بأدوات شركتك الحالية حيث يمكن الربط. نقيس الأثر قبل التوسع.</p>
<div class="hero-cta"><a class="btn" href="#request" data-model="intro">اطلب استشارة تعريفية</a><a class="btn btn2" href="#demo">شاهد أمثلة تطبيقية</a></div>
<p class="note">استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب. لا تشمل تنفيذاً أو تشخيصاً تقنياً تفصيلياً.</p>
<p class="note"><b>دليل عمل موثق:</b> طوّر نواف منصة Manasa Digital ولوحة إدارة طلبات هذا الموقع، وقدّم ورشة أتمتة تطبيقية موثقة في حاضنة حمص في 6 تموز 2025. <a href="/works">استعرض أعماله ودوره في كل مشروع</a> — أمثلة موثقة، لا ادعاء عقد عميل.</p>
</div>
<figure class="co-photo"><img src="data:image/webp;base64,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" alt="نواف البوسطة يقود اجتماع تدريب وأتمتة مع فريق عمل داخل شركة" width="1280" height="960" fetchpriority="high"><span class="co-chip top">تدريب فرق العمل<small>على مهام القسم الفعلية</small></span></figure></div>

<section class="co-models"><div class="sec-head"><h2>ثلاثة نماذج للعمل مع شركتك</h2><p class="sub">اختر التدريب أو الأتمتة بشكل مستقل، أو اجمعهما في حل متكامل: تدريب الفريق وأتمتة عملية ذات أولوية باستخدام أنظمتكم الحالية حيث يمكن الربط — دون اشتراط نظام جديد.</p></div><div class="grid3">
<div class="card"><img src="/assets/agri-automation-01.webp" alt="ورشة أتمتة المهام الزراعية في حاضنة تقانة المعلومات والاتصالات، حمص" loading="lazy" style="width:100%;height:190px;object-fit:cover;border-radius:14px;margin-bottom:14px"><div class="num">A</div><h3>تدريب الفريق</h3><p>عندما تكون الأدوات متاحة ويحتاج الفريق إلى مهارة استخدامها.</p><ul><li>المخرج: تطبيق على مهمة واقعية من عمل القسم</li><li>قوالب ودليل لمراجعة المخرجات</li><li>البداية: تشخيص احتياج الفريق — والمتابعة مواد مرجعية للفريق</li></ul><a class="btn btn2" href="#request" data-model="A">اطلب تدريب الفريق</a></div>
<div class="card"><div class="num">B</div><h3>أتمتة عملية محددة</h3><p>عندما تتكرر مهمة واضحة، مثل جمع تقارير الأقسام ومراجعة النواقص.</p><ul><li>تحديد المدخلات وقواعد الإحالة إلى الموظف</li><li>المخرج: عملية تعمل بأدواتك الحالية حيث يمكن الربط، بحسب النطاق المتفق عليه، مع اختبار ودليل تشغيل</li><li>البداية: تشخيص العملية — والمتابعة تشغيل ومراقبة ضمن النطاق</li></ul><a class="btn btn2" href="#request" data-model="B">اطلب أتمتة عملية</a></div>
<div class="card featured"><div class="num">C</div><h3>الحل المتكامل</h3><p>عندما يحتاج الفريق إلى مهارة جديدة وعملية متكررة قابلة للأتمتة. نبدأ مما لديكم.</p><ul><li>تشخيص الاحتياج وتحديد مؤشر للمقارنة</li><li>أتمتة عملية ذات أولوية بأنظمتكم الحالية حيث يمكن الربط واختبارها وتدريب الفريق عليها</li><li>المخرج: عملية وفريق مدرّب ومؤشر للمقارنة، وقياس الأثر وفق نطاق المشروع</li></ul><a class="btn" href="#request" data-model="C">اطلب تقييماً لحالتك</a></div></div></section>

<section class="md-matrix" id="services"><h2>خدمات بحسب الحاجة</h2><p>اختر المشكلة الأقرب إليك لترى المخرجات والمؤشر المحتمل. إذا لم تعرف ما الأنسب، ابدأ بالاستشارة.</p><details><summary>تدريب فرق العمل</summary><p>تفاوت جودة العمل بين الموظفين</p><strong>ما تستلمه</strong><p>ورشة على مهمة من عمل الفريق ودليل مراجعة</p><strong>كيف نقيس الأثر؟</strong><p>وقت إنجاز المهمة وأخطاء العينة</p><a data-model="A" href="#request">ناقش هذا الحل ←</a></details><details><summary>أتمتة العمليات</summary><p>نسخ الطلبات يدوياً</p><strong>ما تستلمه</strong><p>مسار تسجيل وإسناد مع تنبيه عند التعثر</p><strong>كيف نقيس الأثر؟</strong><p>الطلبات غير المسندة وزمن الإسناد</p><a data-model="B" href="#request">ناقش هذا الحل ←</a></details><details><summary>وكلاء الذكاء الاصطناعي</summary><p>تكرار الأسئلة في المحادثات</p><strong>ما تستلمه</strong><p>وكيل يجيب من مصادر تعتمدها ويحوّل الحالات الاستثنائية للموظف</p><strong>كيف نقيس الأثر؟</strong><p>دقة الإجابات في عينة مراجعة</p><a data-model="custom" href="#request">ناقش هذا الحل ←</a></details><details><summary>تطوير الأنظمة والتطبيقات</summary><p>إن احتجتم أداة غير متاحة في أنظمتكم الحالية</p><strong>ما تستلمه</strong><p>نحدد ما يُبنى أو يُربط، بسجل يوضح المسؤول وموعد المتابعة</p><strong>كيف نقيس الأثر؟</strong><p>عدد المتابعات المتأخرة</p><a data-model="custom" href="#request">ناقش هذا الحل ←</a></details><details><summary>ربط الأنظمة والبيانات</summary><p>تعارض سجلات العميل</p><strong>ما تستلمه</strong><p>ربط الحقول بين النموذج ونظام العملاء مع سجل للأخطاء</p><strong>كيف نقيس الأثر؟</strong><p>السجلات المكررة وفشل المزامنة</p><a data-model="custom" href="#request">ناقش هذا الحل ←</a></details><details><summary>استشارات التحول بالذكاء الاصطناعي</summary><p>صعوبة تحديد أولوية الاستثمار</p><strong>ما تستلمه</strong><p>خريطة عمليات وتجربة محددة النطاق ومعيار قبول — والتشخيص التفصيلي عند الحاجة بعرض منفصل</p><strong>كيف نقيس الأثر؟</strong><p>تكلفة المعاملة قبل التجربة وبعدها</p><a data-model="intro" href="#request">ناقش هذا الحل ←</a></details></section>
<section><div class="sec-head"><h2>حلول حسب قطاعك</h2><p class="sub">ابدأ من العملية الأقرب لنشاط شركتك، لا من خدمة عامة.</p></div><div class="grid2">
<div class="card"><div class="num">ع</div><h3>العقارات</h3><p>تأهيل العملاء، مطابقة الطلبات بالعقارات، حجز المعاينات، ومتابعة فرص المبيعات.</p>
<div class="mini"><div class="row"><span>طلب معاينة — منطقة وميزانية محددة</span><span class="pill g">مؤهل</span></div><div class="row"><span>مطابقة مع 3 عقارات متاحة</span><span class="pill n">جاهز للإرسال</span></div></div>
<a class="btn" href="/industries/real-estate">استكشف الحلول العقارية</a></div>
<div class="card"><div class="num">ت</div><h3>التجارة الإلكترونية</h3><p>فرز المحادثات، تأهيل طلبات الجملة والتوريد، متابعة التوريد المتكرر، وتنسيق الهدايا والعاجل.</p>
<div class="mini"><div class="row"><span>طلب جملة لمقهى — توريد أسبوعي</span><span class="pill g">مؤهل</span></div><div class="row"><span>هدية عاجلة — تسليم اليوم</span><span class="pill y">تنسيق</span></div></div>
<a class="btn" href="/industries/ecommerce">استكشف حلول المتاجر</a></div></div></section>

<p><a href="/services/whatsapp-customer-service">فرز محادثات واتساب</a> · <a href="/services/lead-qualification-sales">تأهيل فرص البيع</a> · <a href="/services">دليل الخدمات</a></p>

<section id="demo"><div class="dark"><h2>أمثلة تطبيقية توضيحية</h2><p class="sub">أمثلة توضيحية ببيانات افتراضية، وليست نتائج عملاء أو تكاملاً حياً مع أنظمتك.</p>
<div class="tabs" role="group" aria-label="اختر نموذج النظام"><button aria-pressed="true" class="on" onclick="coTab(0,this)">نظام إدارة العملاء CRM</button><button aria-pressed="false" onclick="coTab(1,this)">مساعد خدمة العملاء</button><button aria-pressed="false" onclick="coTab(2,this)">التقارير ولوحات المؤشرات</button><button aria-pressed="false" onclick="coTab(3,this)">متابعة المبيعات</button></div>
<div class="demo" id="d0"><h3>حالات العملاء</h3><div class="kanban">
<div class="col"><h4>جديد</h4><div class="tkt"><b>طلب 1044</b>استفسار عام<span class="pill n">بانتظار الفرز</span></div></div>
<div class="col"><h4>مؤهل</h4><div class="tkt"><b>طلب 1042</b>معاينة — ميزانية محددة<span class="pill g">مؤهل</span></div></div>
<div class="col"><h4>موعد</h4><div class="tkt"><b>طلب 1040</b>معاينة غداً 11 صباحاً<span class="pill y">مؤكد</span></div></div>
<div class="col"><h4>متابعة</h4><div class="tkt"><b>طلب 1043</b>طلب جملة — توريد متكرر<span class="pill r">متأخر يوماً</span></div></div>
</div><p class="note">تنبيه تلقائي عند تأخر أي حالة عن موعد متابعتها.</p></div>
<div class="demo chat" id="d1" hidden><p><span class="who">العميل</span><br>مرحباً، أريد حجز معاينة غداً.</p><p class="me"><span class="who">المساعد</span><br>تمام، ما المنطقة والميزانية المناسبة؟</p><p><span class="who">العميل</span><br>حمص، وميزانيتي محددة.</p><p class="me"><span class="who">المساعد</span><br>سجّلت طلبك وسيتواصل الفريق لتأكيد الموعد. هل تفضّل الصباح أم المساء؟</p><p class="note">المساعد يجمع ويؤهل، والقرار النهائي يبقى لفريقك.</p></div>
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

<section><div class="sec-head"><h2>أعمال موثقة</h2><p class="sub">طوّر نواف منصة Manasa Digital ولوحة إدارة طلبات هذا الموقع، وقدّم ورشة أتمتة تطبيقية موثقة في حاضنة حمص في 6 تموز 2025. كل عمل مصنّف كما هو فعلاً، ولا يُقدَّم أي منها كعقد عميل أو نتيجة مقاسة.</p></div><div class="assets"><figure><img src="/assets/pulse-ring.webp" alt="مشروع Pulse Ring" loading="lazy"><figcaption>Pulse Ring — مشروع فريق، نموذج تقني موثق.</figcaption></figure><figure><img src="/assets/agri-automation-01.webp" alt="ورشة أتمتة المهام الزراعية بقيادة نواف البوسطة، حاضنة حمص" loading="lazy"><figcaption>ورشة أتمتة المهام الزراعية — حاضنة تقانة المعلومات والاتصالات، حمص، 6 تموز 2025.</figcaption></figure><figure><img src="/assets/forum-board.webp" alt="لوحة مشروع ملتقى" loading="lazy"><figcaption>لوحة عرض من الملتقى العلمي.</figcaption></figure></div><a href="/works">استعرض الأعمال ودور نواف في كل مشروع ←</a></section>

<section><div class="sec-head"><h2>من التشخيص إلى التسليم</h2></div><div class="grid3">
<div class="card"><h3>١. نراجع الاحتياج</h3><p>نراجع معك مثالاً من العمل ونحدد العملية أو المهارة المستهدفة ومؤشراً مثل زمن المعالجة أو عدد الأخطاء.</p></div>
<div class="card"><h3>٢. نحدد مخرجاً ونطاقاً مكتوباً</h3><p>تستلم عرضاً يحدّد المخرج والمؤشر والنطاق والمدة والتكلفة ومسؤوليات الطرفين قبل أي تنفيذ.</p></div>
<div class="card"><h3>٣. ننفّذ أو ندرّب ونختبر</h3><p>وفق الاتفاق: أتمتة بأدواتكم حيث يمكن الربط أو تدريب على المهام، مع اختبار وقياس المؤشر مقارنة بالوضع السابق.</p></div></div></section>

<section><div class="trust"><img src="/assets/nawaf-portrait.webp" alt="نواف البوسطة، مؤسس Manasa Digital">
<div><h2>تعرف على من يقود Manasa Digital</h2><p>يقود <a href="/about">نواف البوسطة</a>، مؤسس Manasa Digital، التدريب وتطوير الأنظمة. شارك في تنفيذ ورش تطبيقية للجهات التعليمية والمؤسسات في سوريا.</p>
<div class="stats"><span><b>+800</b>متدرب</span><span><b>~90</b>دورة</span><span><b>~130</b>ورشة</span></div><p class="note">أرقام تقديرية بحسب إحصاء المدرب منذ 2023، تشمل متدربي الدورات والورش، وليست عدد عملاء الشركات.</p></div></div></section>

${deepenHtml}
<section id="request"><div class="req" id="companies-form"><div>
<h2>اطلب حلاً مخصصاً لشركتك</h2><p class="sub">استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب. إرسال الطلب لا يحجز موعداً ولا يضمن القبول؛ إذا كان مناسباً، نتواصل معك عبر وسيلتك المفضلة لتنسيق الاستشارة.</p><p class="note">تبحث عن خدمة محددة؟ <a href="/consultation.html">نموذج الاستشارة حسب الخدمة</a></p>
<ul><li>قد يُقدّم التشخيص الفني التفصيلي كخدمة مدفوعة باتفاق منفصل</li><li>مخرجات محددة قبل التنفيذ</li><li>تدريب فريقك على التشغيل</li><li>قياس الأثر وفق نطاق المشروع</li></ul>
<p class="note">تفضّل التواصل المباشر؟ <a href="https://wa.me/963985323170">واتساب +963 985 323 170</a></p></div>
<form id="f" method="post" action="/api/workshop-request" novalidate>
<input type="hidden" name="source_page" value="/companies">
<input type="hidden" name="channel" value="web">
<noscript><p class="full err">إرسال هذا النموذج يحتاج تفعيل JavaScript حتى لا تُرسل بياناتك بصيغة غير آمنة. يمكنك بدلاً من ذلك التواصل مباشرة عبر <a href="https://wa.me/963985323170">واتساب</a>.</p><style>#submit-btn{display:none}</style></noscript>
<label for="fld-name">اسمك *<input id="fld-name" name="contact_name" required maxlength="120" autocomplete="name" aria-describedby="err-contact_name"><small class="ferr" id="err-contact_name" role="alert"></small></label>
<label for="fld-org">اسم الشركة *<input id="fld-org" name="organization_name" required maxlength="150" autocomplete="organization" aria-describedby="err-organization_name"><small class="ferr" id="err-organization_name" role="alert"></small></label>
<label for="fld-country">الدولة *<input id="fld-country" name="country" required maxlength="80" autocomplete="country-name" aria-describedby="err-country"><small class="ferr" id="err-country" role="alert"></small></label>
<label for="svc">الخدمة المطلوبة<select name="service_type" id="svc">
<option data-model="intro" value="جلسة استشارية مجانية للشركات">استشارة تعريفية مجانية (30 دقيقة بعد مراجعة الطلب)</option>
<option data-model="C" value="الحل المتكامل: بناء النظام وتدريب الفريق">الحل المتكامل: تدريب الفريق وأتمتة عملية بأدواتكم الحالية</option>
<option data-model="A">تدريب الموظفين والقيادات</option>
<option data-model="B">أتمتة العمليات والأنظمة الذكية</option>
<option>مساعد خدمة عملاء ذكي</option>
<option>نظام إدارة عملاء ومتابعة مبيعات (CRM)</option>
<option>تقارير ولوحات مؤشرات</option>
<option data-model="custom">حل مخصص / غير متأكد بعد</option></select></label>
<label for="fld-sector">قطاع الشركة <small>(اختياري)</small><input id="fld-sector" name="sector" maxlength="80" placeholder="مثال: عقارات، تجارة إلكترونية"></label>
<label for="pref">وسيلة التواصل المفضلة<select name="preferred_contact" id="pref"><option value="whatsapp">واتساب</option><option value="email">البريد الإلكتروني</option></select></label>
<label id="phone-wrap" for="fld-phone">رقم واتساب *<input id="fld-phone" name="phone" type="tel" inputmode="tel" maxlength="40" autocomplete="tel" dir="ltr" placeholder="+963 ..." aria-describedby="err-phone"><small class="ferr" id="err-phone" role="alert"></small></label>
<label id="email-wrap" for="fld-email" hidden>البريد الإلكتروني *<input id="fld-email" name="email" type="email" inputmode="email" maxlength="150" autocomplete="email" dir="ltr" aria-describedby="err-email"><small class="ferr" id="err-email" role="alert"></small></label>
<label class="full" for="fld-notes">وصف مختصر للاحتياج <small>(اختياري)</small><textarea id="fld-notes" name="notes" rows="3" maxlength="1000" placeholder="ما العملية التي تريد تطويرها؟"></textarea></label>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="full consent" for="fld-consent"><input id="fld-consent" type="checkbox" name="consent" required aria-describedby="err-consent"><span>أوافق على استخدام بياناتي للرد على هذا الطلب والتواصل بشأنه. * <a href="/privacy.html">سياسة الخصوصية</a></span></label>
<small class="ferr full" id="err-consent" role="alert"></small>
<label class="full consent" for="fld-marketing"><input id="fld-marketing" type="checkbox" name="marketing_consent"><span>أوافق اختيارياً على تلقي رسائل تسويقية مستقبلية من Manasa Digital، ويمكنني إيقافها في أي وقت. (اختياري — غير محدد افتراضياً)</span></label>
<button class="btn full" type="submit" id="submit-btn">إرسال الطلب</button>
<p class="full" id="msg" role="status" aria-live="polite"></p>
</form></div></section>
</div>
<script>
const saleStage=document.getElementById('saleStage');
function updateSale(){
 document.getElementById('saleNext').textContent=['قارن المتطلبات بالعقارات المتاحة.','حدّد موعد اتصال لمراجعة الخيارات مع العميل.','أرسل عنوان العقار وذكّر مسؤول المعاينة بالموعد.'][saleStage.selectedIndex];
}
saleStage.addEventListener('change',updateSale);
document.getElementById('saleReset').addEventListener('click',()=>{saleStage.selectedIndex=0;updateSale()});
function coTab(i,b){document.querySelectorAll(".tabs button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');[0,1,2,3].forEach(j=>document.getElementById('d'+j).hidden=j!==i)}
const form=document.getElementById('f'),msg=document.getElementById('msg'),pref=document.getElementById('pref');
function syncPref(){const wa=pref.value==='whatsapp';document.getElementById('phone-wrap').hidden=!wa;document.getElementById('email-wrap').hidden=wa;form.elements.phone.required=wa;form.elements.email.required=!wa;form.elements.phone.setAttribute('aria-required',String(wa));form.elements.email.setAttribute('aria-required',String(!wa));clearErr(wa?'email':'phone')}
pref.addEventListener('change',syncPref);syncPref();
document.querySelectorAll('[data-svc]').forEach(a=>a.addEventListener('click',()=>{form.elements.service_type.value=a.dataset.svc}));
function selectService(key) {
  const select = form.elements.service_type;
  const option = Array.from(select.options).find(o => o.dataset.model === key || o.value === key);
  if (option) select.value = option.value;
}
const params = new URLSearchParams(location.search);
selectService(params.get('model') || params.get('solution') || params.get('service'));
document.addEventListener('click', e => {
  const link = e.target.closest('a[data-model]');
  if (link) selectService(link.dataset.model);
});
/* C02 دوت: تحقق محلي + تطبيع أرقام عربية/فارسية + قناة مختارة فقط +
   أخطاء عربية مرتبطة بالحقل + قفل تكرار + idempotency ثابت لنفس الحمولة. */
const normDigits=v=>String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const normPhone=v=>{let p=normDigits(v).trim().replace(/[\\s().-]/g,'');if(p.startsWith('00'))p='+'+p.slice(2);return p};
const FIELD_LABEL={contact_name:'الاسم',organization_name:'اسم الشركة',country:'الدولة',phone:'رقم واتساب',email:'البريد الإلكتروني',consent:'الموافقة على الرد على الطلب'};
function setErr(name,text){const box=document.getElementById('err-'+name);const field=form.elements[name];if(box){box.textContent=text;box.classList.toggle('on',!!text)}if(field)field.setAttribute('aria-invalid',text?'true':'false');return !text}
function clearErr(name){setErr(name,'')}
form.addEventListener('input',e=>{if(e.target.name&&FIELD_LABEL[e.target.name])clearErr(e.target.name)});
let idemKey=null,idemPayload=null,submitting=false;
form.addEventListener('submit',async e=>{e.preventDefault();
 if(submitting)return;
 const btn=document.getElementById('submit-btn');
 const fail=t=>{msg.textContent=t;msg.className='full err'};
 const data=Object.fromEntries(new FormData(form).entries());
 ['contact_name','organization_name','country','sector','notes'].forEach(k=>{data[k]=String(data[k]||'').trim().replace(/\\s+/g,' ')});
 const channel=data.preferred_contact==='email'?'email':'whatsapp';
 data.preferred_contact=channel;
 /* القناة المختارة فقط تُرسل؛ قيمة القناة الأخرى القديمة تُفرَّغ ولا تُتحقق */
 data.phone=channel==='whatsapp'?normPhone(data.phone):'';
 data.email=channel==='email'?normDigits(data.email).trim():'';
 data.consent=form.elements.consent.checked;
 data.marketing_consent=form.elements.marketing_consent.checked;
 const errors={};
 const needText=(name,min)=>{const v=data[name];if(v.length<min||!/\\p{L}/u.test(v))errors[name]='أدخل '+FIELD_LABEL[name]+' بشكل صحيح (حرفان على الأقل).'};
 needText('contact_name',2);needText('organization_name',2);needText('country',2);
 if(channel==='whatsapp'){
   if(!data.phone)errors.phone='أدخل رقم واتساب أو غيّر وسيلة التواصل إلى البريد الإلكتروني.';
   else if(!/^\\+?\\d{7,16}$/.test(data.phone))errors.phone='رقم واتساب غير صالح. أدخله مع رمز الدولة، مثال: ‎+963 9XX XXX XXX‎.';
 }else{
   if(!data.email)errors.email='أدخل البريد الإلكتروني أو غيّر وسيلة التواصل إلى واتساب.';
   else if(data.email.length>150||!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(data.email))errors.email='البريد الإلكتروني غير صالح. تحقق من الصيغة، مثال: name@company.com.';
 }
 if(!data.consent)errors.consent='الموافقة على استخدام بياناتك للرد على هذا الطلب مطلوبة للإرسال.';
 Object.keys(FIELD_LABEL).forEach(k=>setErr(k,errors[k]||''));
 const bad=Object.keys(errors);
 if(bad.length){fail('تحقق من الحقول المعلّمة ثم أعد الإرسال.');const f=form.elements[bad[0]];if(f)f.focus();return}
 /* مفتاح ثابت عند إعادة محاولة نفس الحمولة؛ أي تعديل = طلب جديد بمفتاح جديد
    (الخادم يربط المفتاح ببصمة المحتوى ويرفض إعادة استخدامه لمحتوى مختلف). */
 const payload=JSON.stringify(data);
 if(!idemKey||idemPayload!==payload){idemKey=crypto.randomUUID();idemPayload=payload}
 submitting=true;btn.disabled=true;form.setAttribute('aria-busy','true');
 msg.textContent='جارٍ إرسال الطلب…';msg.className='full';
 try{const res=await fetch('/api/workshop-request',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':idemKey},body:payload});
  const j=await res.json().catch(()=>({}));
  if(res.ok&&j.ok!==false){msg.textContent='وصل طلبك للمراجعة. إذا كان مناسباً، نتواصل معك عبر وسيلتك المفضلة لتنسيق استشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب.';msg.className='full ok';form.reset();syncPref();idemKey=null;idemPayload=null}
  else if(j.field&&FIELD_LABEL[j.field]){setErr(j.field,j.error||'تحقق من هذا الحقل.');fail('تحقق من الحقل المعلّم ثم أعد الإرسال.');form.elements[j.field].focus()}
  else fail('تعذر إرسال الطلب الآن. يرجى المحاولة مجدداً أو التواصل عبر واتساب.');
 }catch(err){fail('تعذر إرسال الطلب الآن. يرجى المحاولة مجدداً أو التواصل عبر واتساب.')}
 submitting=false;btn.disabled=false;form.removeAttribute('aria-busy');
});
/* C05 دوت: إخفاء زر واتساب العائم عند ظهور النموذج أو الفوتر */
(function(){const init=()=>{const fl=document.querySelector('.wa-float');if(!fl||!('IntersectionObserver' in window))return;
 const targets=[document.getElementById('request'),document.querySelector('footer')].filter(Boolean);
 if(!targets.length)return;const seen=new Set();
 const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)seen.add(en.target);else seen.delete(en.target)});fl.classList.toggle('co-wa-hidden',seen.size>0);fl.setAttribute('aria-hidden',seen.size>0?'true':'false');if(seen.size>0)fl.setAttribute('tabindex','-1');else fl.removeAttribute('tabindex')},{rootMargin:'0px 0px -40px 0px'});
 targets.forEach(t=>io.observe(t));};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
</script>`;
    const body = (!isEn ? redesignAr + linksHtml + faqHtml + deepenSticky + floatWa : hero + problemsHtml + servicesHtml + compareHtml + sectorsHtml + demosHtml + workHtml + journeyHtml + trainerHtml + linksHtml + faqHtml + deepenHtml +
      renderSectorRequest('company',
        L('اطلب خدمة أو استشارة تعريفية', 'Request a service or introductory consultation'),
        L('عبّئ الحقول الأساسية وسنتواصل معك لتنسيق الخطوة التالية. الحقول الإضافية اختيارية وتساعدنا على فهم احتياجك قبل أول مكالمة.', 'Submitting a request does not guarantee acceptance or reserve an appointment. Detailed technical diagnosis may be a separate paid service.'),
        L('أرسل الطلب', 'Send request'), lang) +
      deepenSticky + floatWa + '<script src="/assets/companies-tools.js" defer></script>' +
      `<script>(function(){var fl=document.querySelector('.wa-float');if(!fl||!('IntersectionObserver' in window))return;var targets=[document.getElementById('companies-form'),document.querySelector('footer')].filter(Boolean);if(!targets.length)return;var seen=new Set();var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting)seen.add(en.target);else seen.delete(en.target)});fl.classList.toggle('co-wa-hidden',seen.size>0);fl.setAttribute('aria-hidden',seen.size>0?'true':'false');if(seen.size>0)fl.setAttribute('tabindex','-1');else fl.removeAttribute('tabindex')},{rootMargin:'0px 0px -40px 0px'});targets.forEach(function(t){io.observe(t)})})();</script><style>.wa-float.co-wa-hidden{opacity:0;visibility:hidden;pointer-events:none;transform:translateY(8px)}.wa-float{transition:opacity .2s,transform .2s,visibility .2s}</style>`);

    /* ---------- 15) SEO + Schema ---------- */
    const path = isEn ? '/en/companies' : '/companies';
    const title = L('تدريب الذكاء الاصطناعي للشركات وأتمتة الأعمال', 'AI Training for Companies & Business Automation');
    const description = L(
      'درّب فريق شركتك على الذكاء الاصطناعي وأتمت عملية متكررة بأدواتكم الحالية حيث يمكن الربط: تدريب موظفين وقيادات، أتمتة عمليات، أو حل متكامل يدرّب الفريق ويؤتمت عملية ذات أولوية دون اشتراط نظام جديد. ابدأ باستشارة تعريفية مجانية لمدة 30 دقيقة بعد مراجعة الطلب.',
      'Train your company team on AI and automate a repetitive process with your current tools where they can connect: employee and leadership training, process automation, or an integrated solution that trains the team and automates one priority process with no new system required. Start with a free 30-minute introductory consultation after request review.');
    /* B01 دوت: مقدم الخدمة المنظمة #organization، والمؤسس #nawaf؛
       حسابات sameAs الشخصية المؤكدة على الشخص فقط لا على المنظمة. */
    const personId = `${origin}/#nawaf`;
    const orgId = `${origin}/#organization`;
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Organization', '@id': orgId, name: 'Manasa Digital',
          alternateName: 'منصة مناسة الرقمية',
          url: `${origin}/`, logo: `${origin}/assets/favicon.svg`,
          founder: { '@id': personId } },
        { '@type': 'Person', '@id': personId, name: L('نواف البوسطة', 'Nawaf Albosta'),
          jobTitle: L('مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال', 'AI systems trainer and business automation developer'),
          alternateName: isEn ? 'Nawaf Ahmed Albostaa' : 'نواف أحمد الإبراهيم البوسطة',
          url: `${origin}${isEn ? '/en/about' : '/about'}`,
          image: `${origin}/assets/nawaf-portrait.webp`,
          worksFor: { '@id': orgId },
          sameAs: ['https://www.instagram.com/noaf.ai', 'https://www.facebook.com/noafai',
            'https://www.linkedin.com/in/noaf-albostaa-47691b425/', 'https://x.com/noaf_ai'] },
        { '@type': 'Service', '@id': `${origin}${path}#service`, name: title, description,
          url: `${origin}${path}`, provider: { '@id': orgId },
          areaServed: L('الشركات الناطقة بالعربية', 'Arabic-speaking companies'),
          hasOfferCatalog: { '@type': 'OfferCatalog', name: L('خدمات الشركات', 'Company services'),
            itemListElement: COMPANY_SERVICES.slice(1, 4).map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: isEn ? s.en : (s.value === INTEGRATED ? 'الحل المتكامل: تدريب الفريق وأتمتة عملية بأدواتكم الحالية' : s.value) } })) } },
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
