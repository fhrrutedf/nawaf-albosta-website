(function () {
  var THEME_KEY = 'nawaf_theme';
  var LANG_KEY = 'nawaf_lang';

  var dict = {
    'نواف البوسطة': 'Nawaf Albosta',
    'تدريب وأتمتة AI': 'AI Training & Automation',
    'مدرّب ذكاء اصطناعي': 'AI Trainer',
    'للمعاهد والمدارس': 'For Institutes',
    'للشركات والأتمتة': 'For Companies & AI',
    'اطلب عرض سعر / ورشة': 'Request Quote / Workshop',
    'خدمات المعاهد والشركات': 'Institute & Company Services',
    'للمتعلمين والكورسات': 'For Learners & Courses',
    'معاهد · شركات · أفراد ومعلمون': 'Institutes · Companies · Individuals',
    'حلول متكاملة': 'Integrated Solutions',
    'للمعاهد والشركات': 'For Institutes & Companies',
    'أساعد المعاهد والشركات على تدريب فرقها وأتمتة المهام المتكررة بالذكاء الاصطناعي، وأقدّم مسارات تطبيقية للأفراد بالعربية ومن الهاتف.': 'I help institutes and companies train their teams and automate repetitive tasks with AI, while offering practical mobile-first tracks for individuals.',
    'أتمتة استقبال العملاء وتقارير المبيعات': 'Lead Capture & Sales Report Automation',
    'اكتشف أتمتة الشركات': 'Explore Company Automation',
    'اختر مسارك': 'Choose Your Path',
    'حلول للمؤسسات': 'Solutions for Teams',
    'ومسار للأفراد': '& Tracks for Individuals',
    'حدد المسار المناسب لاحتياجك الآن للوصول مباشرة للخدمة أو التدريب المناسب.': 'Pick the track that fits your needs to jump straight to the right service or training.',
    '١. للمعاهد والمدارس والشركات': '1. For Institutes, Schools & Companies',
    'تدريب الكوادر التعليمية وفرق العمل على الذكاء الاصطناعي، وبناء أنظمة أتمتة تختصر المهام المتكررة وتضاعف الإنتاجية.': 'Train teaching staff and company teams on AI, and build workflow automations that cut repetitive tasks and multiply productivity.',
    '٢. للأفراد والمعلمين': '2. For Individuals & Teachers',
    'كورس «الذكاء الاصطناعي للمعلمين» (22$) والدليل المجاني بـ 5 برومبتات عملية لتطوير شغلك اليومي من هاتفك.': '"AI for Teachers" course ($22) and the free 5-prompt guide to upgrade your daily work from mobile.',
    'ابدأ الكورس الآن': 'Start Course Now',
    'احجز مقعدك الآن': 'Reserve Your Seat Now',
    'تأهيل طلبات المؤسسات': 'B2B Lead Qualification',
    'اطلب عرض سعر أو': 'Request a Quote or',
    'جلسة تشخيص': 'Diagnostic Session',
    'عبّئ بيانات جهتك ليتم حفظ الطلب في نظامنا ويظهر لك زر إرسال التفاصيل مباشرة إلى واتساب برسالة منسقة.': 'Fill in your organization details to save your request and get a pre-formatted WhatsApp message button.',
    'الاسم والصفة': 'Name & Role',
    'مثال: أحمد — مدير المعهد': 'e.g. Ahmad — Institute Director',
    'اسم الجهة (المعهد / الشركة)': 'Organization Name',
    'مثال: معهد النور / شركة الأفق': 'e.g. Al-Noor Institute / Horizon Co.',
    'نوع الخدمة': 'Service Type',
    'تدريب معلمين': 'Teacher Training',
    'تدريب شركة': 'Company Team Training',
    'أتمتة': 'Workflow Automation',
    'استشارة': 'Consultation',
    'حجم الفريق': 'Team Size',
    'مثال: 15 معلماً / 20 موظفاً': 'e.g. 15 teachers / 20 employees',
    'رقم الواتساب': 'WhatsApp Number',
    'إرسال الطلب': 'Submit Request',
    'تم استلام طلبك بنجاح': 'Request Received Successfully',
    'يمكنك الآن إرسال التفاصيل مباشرة إلى واتساب برسالة منسقة أو انتظار تواصلنا معك:': 'You can now send the details directly to WhatsApp or wait for our reply:',
    'إرسال التفاصيل مباشرة إلى واتساب ←': 'Send Details Directly on WhatsApp →',
    'أساعد أي شخص — معلماً أو مدير مشاريع أو مسوّقاً أو صانع محتوى — على توظيف الذكاء الاصطناعي عملياً في شغله: وقت أقل في المهام المتكررة، وجودة أعلى في الناتج. من سوريا إلى الخليج، بالعربية، ومن الهاتف.': 'I help teachers, project managers, marketers, and creators apply AI practically in daily work: less time on repetitive tasks, higher quality output — from mobile.',
    'البرامج التدريبية': 'Training Programs',
    'واتساب:': 'WhatsApp:',
    'إنستغرام: noaf.ai@': 'Instagram: @noaf.ai',
    'فيسبوك: صفحة noaf.ai': 'Facebook: noaf.ai Page',
    'منصة Manasa Digital': 'Manasa Digital Platform',
    'حلول التعليم · B2B': 'Education Solutions · B2B',
    'تأهيل كوادر المعاهد والمدارس بالذكاء الاصطناعي': 'AI Upskilling for Institutes & Schools',
    'نساعد المدارس والمعاهد على تحويل الذكاء الاصطناعي إلى مهارة يومية عملية لدى المعلمين — دون تعقيد تقني ومن الهاتف.': 'We help schools and institutes turn AI into a practical daily skill for teachers — from mobile, with zero tech friction.',
    'تحميل الملف التعريفي للمعاهد (PDF)': 'Download Institutes Brochure (PDF)',
    'حلول الشركات والأتمتة · B2B': 'Business & Automation · B2B',
    'تدريب فرق العمل وأتمتة المهام المتكررة': 'Team AI Training & Workflow Automation',
    'احجز جلسة تشخيص مجانية': 'Book a Free Diagnostic Session',
    'أمثلة قبل وبعد (Case Studies)': 'Before & After Case Studies',
    'المحتوى': 'Articles',
    'الكورسات': 'Courses',
    'عني': 'About',
    'التعاون والشركات': 'Work With Me',
    'تواصل معي': 'Contact',
    'الدليل المجاني': 'Free Guide',
    'الرئيسية': 'Home',
    'المقالات والأدلة': 'Articles & Guides',
    'الكورسات والبرامج': 'Courses & Programs',
    'أمثلة الأتمتة': 'Automation Examples',
    'متدرّب في الورشات والكورسات': 'Trained in Workshops & Courses',
    '90 دقيقة': '90 Minutes',
    'ورشة عملية مركّزة للمعاهد': 'Focused Hands-on Institute Workshop',
    'تطبيق عملي بالعربية ومن الهاتف': 'Practical Arabic Training from Mobile',
    '4 مسارات': '4 Tracks',
    'معلمون · مسوّقون · مشاريع · شركات': 'Teachers · Marketers · Founders · Companies',
    'شوف شغلي': 'Featured Work',
    'أمثلة من التدريب وتطبيقات الذكاء الاصطناعي بالشغل اليومي.': 'Real examples from training sessions and daily AI workflows.',
    'ورشة إعداد معلم رقمي': 'Digital Teacher Workshop',
    'تدريب للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.': 'Hands-on AI training for educators in the classroom.',
    'شاهد صورة من الورشة': 'View Workshop Photo',
    'نموذج عملي لتحضير درس': 'Practical Lesson Plan Prompt',
    'برومبت قابل للتعديل لدرس دورة الماء، يحدّد الهدف والنشاط وأسئلة التقييم.': 'Customizable prompt for a water cycle lesson with objectives, activity, and assessment.',
    'افتح نموذج الدرس': 'Open Lesson Example',
    'أتمتة المهام الزراعية': 'Agricultural Workflow Automation',
    'تجربة تدريبية في جامعة حمص عن استخدام الأتمتة في شغل المهندسين الزراعيين.': 'Training session at Homs University on automating daily tasks for agricultural engineers.',
    'شاهد صورة من التدريب': 'View Training Photo',
    'آخر المقالات': 'Latest Articles',
    'كيف تكتب برومبت يعطيك خطة درس واضحة؟': 'How to Write a Prompt That Gives You a Clear Lesson Plan?',
    'مثال للمعلمين على تحديد الهدف والنشاط والتقييم.': 'A practical example for teachers on defining goals, activities, and assessments.',
    'كيف تحوّل المنشور إلى فرصة تواصل؟': 'How to Turn a Post Into a Lead Opportunity?',
    'من كتابة المنشور إلى قياس التسجيلات.': 'From writing the post to measuring sign-ups.',
    'كل المقالات والأدلة': 'All Articles & Guides',
    'هرم العروض والمنتجات': 'Offers & Products',
    'من البداية المجانية إلى': 'From Free Guides to',
    'تدريب فريقك': 'Training Your Team',
    'تدرّج واضح يناسب مرحلتك: ابدأ بالمحتوى المجاني، انتقل للكورسات الرقمية، أو اطلب تدريباً وأتمتة لشركتك.': 'A clear path for your stage: start with free resources, join digital courses, or book team training & automation.',
    '١. ابدأ مجاناً': '1. Start Free',
    'دليل ٥ برومبتات جاهزة للنسخ ومقالات عملية أسبوعية لتجربة الذكاء الاصطناعي في عملك اليومي فوراً.': '5 copy-paste prompts and weekly practical articles to apply AI in your daily work immediately.',
    'احصل على الدليل المجاني': 'Get Free Guide',
    '٢. الكورسات والمنتجات': '2. Courses & Digital Products',
    'كورس مسجل للمعلمين: «الذكاء الاصطناعي للمعلمين» — تدريب تطبيقي متكامل من التحضير حتى التقييم.': 'Recorded course: "AI for Teachers" — complete practical training from lesson prep to grading.',
    'تصفّح الكورسات': 'Browse Courses',
    '٣. الورشات والتعاون': '3. Workshops & Partnerships',
    'ورشات ٩٠ دقيقة للمعاهد والمدارس، وأتمتة المهام المتكررة ورعاية المحتوى للبراندات والشركات.': '90-minute workshops for institutes, business workflow automation, and brand partnerships.',
    'من أين تبدأ؟': 'Where to Start?',
    'ثلاث خطوات': 'Three Steps',
    'للبدء اليوم': 'to Start Today',
    'ابدأ بالدليل المجاني، طبّق على شغلك الحقيقي، وإن كنت تدير معهداً أو مدرسة فاطلب ورشة لفريقك.': 'Start with the free guide, apply it to real work, or book a workshop for your institute.',
    'حمّل الدليل المجاني': 'Download Free Guide',
    'خمسة برومبتات أساسية جاهزة للنسخ تطبّقها على أي شغل: خطط وكتابة واختبارات وعروض وأسئلة نقاش.': 'Five essential copy-paste prompts for plans, writing, quizzes, slides, and discussion questions.',
    'للمعاهد: اطلب الورشة': 'For Institutes: Book a Workshop',
    'ورشة ٩٠ دقيقة لفريقك: مهارة واحدة — تحضير الدروس بالذكاء الاصطناعي — تُطبَّق على دروس حقيقية.': 'A 90-minute team workshop focused on one skill: AI lesson planning applied to real lessons.',
    'طبّق وقِس وقتك': 'Apply & Measure Time Saved',
    'جرّب برومبتاً واحداً على مهمة من شغلك غداً، وقارن الوقت قبل وبعد — النتيجة هي ما يقرر استمرارك.': 'Try one prompt on a real task tomorrow and compare the time before and after.',
    'دليل مجاني': 'Free Guide',
    'دليل البدء العملي مع': 'Practical Starter Guide to',
    'الذكاء الاصطناعي': 'Artificial Intelligence',
    'دليل PDF مركّز يجمع': 'A focused PDF guide with',
    'خمسة برومبتات أساسية': '5 essential prompts',
    'جاهزة للنسخ والتطبيق فوراً على شغلك — هي نفس البرومبتات التي أبدأ بها مع كل متدرب، مهما كان مجاله: معلماً أو مدير مشاريع أو مسوّقاً أو صانع محتوى.': 'ready to copy and use immediately — the exact same prompts I start with for teachers, project managers, marketers, and creators.',
    '١ — خطة عمل أو درس': '1 — Work or Lesson Plan',
    'برومبت يحوّل هدفك إلى خطة منظمة: أهداف وخطوات ومهام مرتبة قابلة للتنفيذ.': 'Turns your goal into a structured plan with clear objectives and actionable steps.',
    '٢ — تبسيط فكرة صعبة': '2 — Simplify Complex Ideas',
    'برومبت يحوّل أي فكرة معقدة إلى شرح واضح يناسب جمهورك، مع مثال من حياتهم اليومية.': 'Turns any complex concept into a clear explanation with an everyday example.',
    '٣ — أسئلة واختبار': '3 — Quiz & Assessment',
    'برومبت أسئلة متوازنة على مستويات مختلفة مع مفتاح إجابة منفصل — للتقويم أو لاختبار فهم فريقك وجمهورك.': 'Balanced multi-level questions with a separate answer key for grading or team checks.',
    '٤ — هيكل عرض تقديمي': '4 — Presentation Outline',
    'من نصّك الخام إلى هيكل عرض من ١٠ شرائح في دقائق — لدرس أو اجتماع أو عرض عميل.': 'Turns raw notes into a 10-slide presentation outline in minutes.',
    '٥ — أسئلة نقاش': '5 — Discussion Questions',
    'برومبت أسئلة تفتح نقاشاً حقيقياً وتكشف مستوى الفهم — في الصف أو الاجتماع أو فريق العمل.': 'Generates thoughtful discussion prompts that reveal true understanding.',
    'عيّنة من الدليل — برومبت الاختبار المتوازن': 'Guide Sample — Balanced Quiz Prompt',
    'نسخ البرومبت': 'Copy Prompt',
    'اشترك واحصل على الدليل المجاني': 'Subscribe & Get the Free Guide',
    'سجّل بريدك ليصلك ملف الـ PDF مباشرة وتنضم للنشرة الأسبوعية العملية.': 'Enter your email to receive the PDF directly and join the weekly practical newsletter.',
    'الاسم': 'Name',
    'البريد الإلكتروني': 'Email',
    'مجالك': 'Your Field',
    'اختر مجالك': 'Select your field',
    'معلّم': 'Teacher',
    'مسوّق': 'Marketer',
    'صاحب مشروع': 'Business Owner',
    'صانع محتوى': 'Content Creator',
    'أخرى': 'Other',
    'أرسل لي الدليل المجاني': 'Send Me the Free Guide',
    'بتسجيلك أنت توافق على': 'By signing up you agree to the',
    '. لا رسائل مزعجة أبداً.': '. No spam, ever.',
    'أهلاً بك! دليلك جاهز': 'Welcome! Your Guide Is Ready',
    'أرسلنا نسخة إلى بريدك الإلكتروني، ويمكنك تحميل الملف الآن مباشرة:': 'We sent a copy to your email, and you can download the PDF right now:',
    'تحميل الدليل (PDF)': 'Download Guide (PDF)',
    'مكتبة الموارد': 'Resource Library',
    'روابط': 'Links That',
    'تنفعك': 'Actually',
    'فعلاً': 'Help',
    'كل ما تحتاجه في مكان واحد: الدليل، وحساباتي، وقناة تواصل مباشرة معي.': 'Everything you need in one place: the guide, my channels, and direct contact.',
    'جاهز تستعيد ساعتين من يومك؟': 'Ready to Reclaim 2 Hours of Your Day?',
    'ابدأ بالدليل المجاني اليوم وطبّق أول برومبت على شغلك غداً. تدير معهداً أو مدرسة؟ اطلب ورشة لفريقك. وعندك سؤال أو استفسار؟ راسلني واتساب مباشرة.': 'Start with the free guide today and test your first prompt tomorrow. Running an institute? Book a team workshop or message me on WhatsApp.',
    'تحدث معي على واتساب': 'Chat on WhatsApp',
    'اطلب ورشة لمعهدك': 'Book a Workshop for Your Institute',
    'روابط سريعة': 'Quick Links',
    'تواصل ومتابعة': 'Connect & Follow',
    'كيف أستطيع مساعدتك؟': 'How can I help?',
    '© 2026 نواف البوسطة — جميع الحقوق محفوظة': '© 2026 Nawaf Albosta — All rights reserved',
    'سياسة الخصوصية': 'Privacy Policy',
    'شروط الاستخدام': 'Terms of Use',
    'الخصوصية': 'Privacy',
    'الشروط': 'Terms',
    'الروابط': 'Links',
    'تعلّم مجاناً': 'Learn Free',
    'واتساب': 'WhatsApp',
    'مركز المحتوى والمقالات': 'Content & Articles Hub',
    'مقالات وأدلة عملية عن توظيف الذكاء الاصطناعي في الشغل اليومي للمعلمين، المسوّقين، وصنّاع المحتوى.': 'Practical articles and guides on applying AI in daily work for teachers, marketers, and creators.',
    'حمّل دليل ٥ برومبتات مجاني': 'Download 5 Free Prompts Guide',
    'اقرأ المزيد ←': 'Read more →',
    'شارك المقال': 'Share Article',
    'محتويات المقال': 'Table of Contents',
    'الكاتب': 'Author',
    'عني ←': 'About me →',
    'نسخ الرابط': 'Copy Link',
    'قصتي ورسالتي': 'My Story & Mission',
    'أهلاً، أنا نواف البوسطة': "Hi, I'm Nawaf Albosta",
    'مدرّب ذكاء اصطناعي من سوريا، أساعد المعلمين والمسوّقين وصنّاع المحتوى وأصحاب المشاريع على توظيف الذكاء الاصطناعي في عملهم اليومي ببساطة — بالعربية، ومن الهاتف.': 'AI trainer from Syria helping teachers, marketers, creators, and founders apply AI practically in daily work — in Arabic, and from mobile.',
    'لماذا بدأت؟': 'Why I Started',
    'التحدي الذي أركز على حله': 'The Problem I Solve',
    'أين وصلنا اليوم؟': 'Where We Are Today',
    'ابدأ بالدليل المجاني': 'Start with Free Guide',
    'Media Kit · للشركات والمعاهد والبراندات': 'Media Kit · For Companies, Institutes & Brands',
    'نعمل مع المعاهد التعليمية، الشركات، والعلامات التجارية على تقديم محتوى تقني مؤثر، ورشات تطبيقية للفرق، وحلول أتمتة ذكية.': 'We partner with educational institutes, companies, and brands on impactful tech content, team workshops, and smart workflow automation.',
    'طلب تعاون أو تدريب مؤسسي': 'Request Partnership or Team Training',
    'إرسال طلب التعاون': 'Send Partnership Request',
    'التواصل والحجز': 'Contact & Booking',
    'تواصل معي مباشرة': 'Contact Me Directly',
    'نموذج التواصل والحجز': 'Contact & Booking Form',
    'إرسال الرسالة': 'Send Message',
    'محادثة واتساب مباشرة': 'Direct WhatsApp Chat',
    'تواصل مباشر عبر واتساب': 'Direct WhatsApp Contact',
    'الموقع الكامل': 'Full Website',
    'إنستغرام': 'Instagram',
    'فيسبوك': 'Facebook',
    'اسمك الكريم': 'Your name',
    'ابحث في المقالات والأدلة…': 'Search articles & guides…',
    'تصفّح البرامج التدريبية': 'Browse Workshops',
    'أتمتة الشركات': 'Business Automation',
    'تدريب المعاهد': 'Institute Training',
    'تدريب عملي على الذكاء الاصطناعي': 'Practical AI Training',
    'أدرّب كوادر المعاهد وفرق الشركات على استخدام الذكاء الاصطناعي في شغلهم اليومي، وأقدّم كورسات للأفراد. وللشركات اللي بدها تختصر المهام المتكررة، بقدّم خدمة أتمتة منفصلة.': 'I train institute staff and company teams to use AI in their daily work, and I offer courses for individuals. For companies that want to cut repetitive tasks, I offer a separate automation service.',
    'اطّلع على برامج المعاهد': 'Explore Institute Programs',
    'اكتشف خدمات الشركات': 'Discover Company Services',
    'شوف الكورسات والموارد': 'Browse Courses & Resources',
    'تدريب فرق التسويق والمبيعات والإدارة على استخدام الذكاء الاصطناعي، وتنفيذ أتمتة للمهام المتكررة.': 'Training marketing, sales, and management teams on using AI, and implementing automation for repetitive tasks.',
    'الكورس المتاح الآن «الذكاء الاصطناعي للمعلمين» (22$)، والدليل المجاني بـ 5 برومبتات عملية ينفع لأي مجال.': 'The course available now, "AI for Teachers" ($22), plus the free 5-prompt guide that works for any field.',
    'تدريب وأتمتة للشركات': 'Company Training & Automation',
    'ثلاثة مسارات — اختر مسارك': 'Three Tracks — Pick Yours',
    'للشركات': 'For Companies',
    'للأفراد والمعلمين': 'For Individuals & Teachers',
    'تدريب الكوادر التعليمية على الذكاء الاصطناعي: تحضير الدروس والاختبارات والعروض من الهاتف — ورشة ٩٠ دقيقة لمهارة واحدة بعمق، أو برنامج تأهيل متكامل من ٤ جلسات.': 'Training teaching staff on AI: lesson plans, exams, and slides from mobile — a 90-minute workshop on one skill in depth, or a full 4-session qualification program.',
    'اطلب ورشة لفريقك': 'Request a Workshop for Your Team',
    'تدريب فريقك على استخدام الذكاء الاصطناعي في شغله اليومي، وأتمتة مهمة متكررة توفّر وقت الفريق وتمنع ضياع الطلبات.': 'Train your team to use AI in daily work, and automate one repetitive task that saves team time and stops requests from getting lost.',
    'ورشة عملية للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.': 'A practical workshop for teachers on using AI in education.',
    'مثال توضيحي': 'Illustrative example',
    'على شكل الحل — وليس نتيجة عميل موثقة: نموذج طلبات على الموقع يرتبط بسجل وتنبيه فوري للفريق، بدل ضياع الطلبات وتأخر الردود اليدوية.': 'of what the solution looks like — not a documented client result: a website request form linked to a record and an instant team alert, instead of lost requests and slow manual replies.',
    'المخرج:': 'Outcome:',
    'كل طلب يُسجَّل ويصل تنبيهه للفريق فوراً.': 'Every request is logged and its alert reaches the team immediately.',
    'اسأل عن الأتمتة واتساب': 'Ask About Automation on WhatsApp',
    'من الهاتف': 'From Mobile',
    'تطبيق عملي بالعربية — بلا حاسوب ولا خبرة تقنية': 'Hands-on Arabic training — no computer or tech experience needed'
  };

  var reverseDict = {};
  Object.keys(dict).forEach(function (ar) {
    reverseDict[dict[ar]] = ar;
  });

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(THEME_KEY, theme);
    var btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function translateTextValue(val, toEn) {
    var trimmed = val.replace(/\s+/g, ' ').trim();
    if (!trimmed) return null;
    var target = toEn ? dict[trimmed] : reverseDict[trimmed];
    return target || null;
  }

  function translateNodeText(node, toEn) {
    if (node.nodeType === 3) {
      var target = translateTextValue(node.nodeValue, toEn);
      if (target) {
        var leadSpace = /^\s/.test(node.nodeValue) ? ' ' : '';
        var trailSpace = /\s$/.test(node.nodeValue) ? ' ' : '';
        node.nodeValue = leadSpace + target + trailSpace;
      }
      return;
    }
    if (node.nodeType === 1) {
      if (node.hasAttribute('placeholder')) {
        var phTarget = translateTextValue(node.getAttribute('placeholder'), toEn);
        if (phTarget) node.setAttribute('placeholder', phTarget);
      }
      if (!/^(SCRIPT|STYLE)$/.test(node.tagName)) {
        for (var i = 0; i < node.childNodes.length; i++) {
          translateNodeText(node.childNodes[i], toEn);
        }
      }
    }
  }

  function applyLang(lang) {
    var isEn = lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    localStorage.setItem(LANG_KEY, lang);
    translateNodeText(document.body, isEn);

    var h1 = document.querySelector('.hero h1');
    if (h1) {
      if (isEn) {
        h1.dataset.arHtml = h1.dataset.arHtml || h1.innerHTML;
        h1.innerHTML = 'Practical AI Training';
      } else if (h1.dataset.arHtml) {
        h1.innerHTML = h1.dataset.arHtml;
      }
    }
    var lead = document.querySelector('.hero .lead');
    if (lead) {
      if (isEn) {
        lead.dataset.arText = lead.dataset.arText || lead.textContent;
        lead.textContent = 'I train individuals and institute & company teams to use AI in their daily work, and I build automation solutions for companies’ repetitive tasks.';
      } else if (lead.dataset.arText) {
        lead.textContent = lead.dataset.arText;
      }
    }

    var lbtn = document.getElementById('langToggleBtn');
    if (lbtn) lbtn.textContent = isEn ? 'عربي' : 'EN';
  }

  function injectControls() {
    var nav = document.querySelector('header nav');
    if (!nav || document.getElementById('themeToggleBtn')) return;

    var wrap = document.createElement('span');
    wrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';

    var langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.id = 'langToggleBtn';
    langBtn.className = 'pref-btn';
    langBtn.setAttribute('aria-label', 'Switch language');
    langBtn.addEventListener('click', function () {
      var p = window.location.pathname || '/';
      if (p === '/en' || p.indexOf('/en/') === 0) {
        var arUrl = p.slice(3) || '/';
        localStorage.setItem(LANG_KEY, 'ar');
        document.cookie = 'nawaf_lang_pref=ar; Path=/; Max-Age=2592000; SameSite=Lax';
        window.location.assign(arUrl);
        return;
      }
      var isCurrentlyEn = document.documentElement.lang === 'en';
      if (p === '/companies' || p === '/companies/') {
        var nextLang = isCurrentlyEn ? 'ar' : 'en';
        localStorage.setItem(LANG_KEY, nextLang);
        document.cookie = 'nawaf_lang_pref=' + nextLang + '; Path=/; Max-Age=2592000; SameSite=Lax';
        window.location.assign(nextLang === 'en' ? '/en/companies' : '/companies');
        return;
      }
      var bilingualPrefixes = ['/', '/institutes', '/companies', '/about', '/blog', '/learn', '/courses'];
      var hasEnRoute = p === '/' || bilingualPrefixes.some(function (pref) { return pref !== '/' && (p === pref || p.indexOf(pref + '/') === 0); });
      if (hasEnRoute && p !== '/learn/editor.html' && p !== '/courses/ai-for-teachers') {
        var enUrl = '/en' + (p === '/' ? '' : p);
        localStorage.setItem(LANG_KEY, 'en');
        document.cookie = 'nawaf_lang_pref=en; Path=/; Max-Age=2592000; SameSite=Lax';
        window.location.assign(enUrl);
        return;
      }
      var cur = isCurrentlyEn ? 'ar' : 'en';
      document.cookie = 'nawaf_lang_pref=' + cur + '; Path=/; Max-Age=2592000; SameSite=Lax';
      applyLang(cur);
    });

    var themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.id = 'themeToggleBtn';
    themeBtn.className = 'pref-btn';
    themeBtn.setAttribute('aria-label', 'Toggle dark mode');
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur);
    });

    wrap.append(langBtn, themeBtn);
    nav.append(wrap);
  }

  var style = document.createElement('style');
  style.textContent = [
    '.pref-btn{background:var(--surface,#fff);color:var(--ink,#141414)!important;border:1px solid var(--line-strong,#e3cfd3);border-radius:999px;padding:6px 11px!important;min-height:34px!important;font-size:13px!important;font-weight:800;cursor:pointer;margin:0!important;line-height:1;display:inline-flex;align-items:center;justify-content:center;}',
    '.pref-btn:hover{border-color:var(--red,#E31E24);color:var(--red,#E31E24)!important;}',
    'html[data-theme="dark"]{--bg:#0f0f12;--bg-soft:#16161b;--surface:#1c1c22;--surface-2:#271a1d;--line:#2b2b34;--line-strong:#3c3c48;--ink:#f4f4f6;--muted:#b4b4c0;--faint:#858594;--ink-on-light:#f4f4f6;--muted-on-light:#b4b4c0;--red-soft:#2c171b;}',
    'html[data-theme="dark"] body{background:var(--bg);color:var(--ink);}',
    'html[data-theme="dark"] header.site,html[data-theme="dark"] .site-header{background:rgba(15,15,18,0.92);border-bottom-color:var(--line);}',
    'html[data-theme="dark"] footer,html[data-theme="dark"] .site-footer{background:var(--surface);border-top-color:var(--line);}',
    'html[data-theme="dark"] input,html[data-theme="dark"] select,html[data-theme="dark"] textarea{background:#121216;color:var(--ink);border-color:var(--line-strong);}',
    'html[data-theme="dark"] .btn-ghost,html[data-theme="dark"] .button.secondary{background:var(--surface);color:var(--ink)!important;border-color:var(--line-strong);}'
  ].join('\n');
  document.head.appendChild(style);

  function init() {
    injectControls();
    var savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(savedTheme);
    var p = window.location.pathname || '/';
    var isEnPath = p === '/en' || p.indexOf('/en/') === 0;
    var lbtn = document.getElementById('langToggleBtn');
    if (isEnPath) {
      if (lbtn) lbtn.textContent = 'عربي';
      return;
    }
    var savedLang = localStorage.getItem(LANG_KEY) || 'ar';
    if (savedLang === 'en' && document.documentElement.lang !== 'en') applyLang('en');
    else if (lbtn) lbtn.textContent = document.documentElement.lang === 'en' ? 'عربي' : 'EN';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
