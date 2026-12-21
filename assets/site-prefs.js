(function () {
  var THEME_KEY = 'nawaf_theme';
  var LANG_KEY = 'nawaf_lang';
  var readPref = function (key) { try { return localStorage.getItem(key); } catch (_) { return null; } };
  var savePref = function (key, value) { try { localStorage.setItem(key, value); } catch (_) {} };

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
    'كورس «الذكاء الاصطناعي للمعلمين» والدليل المجاني بـ 5 برومبتات عملية لتطوير شغلك اليومي من هاتفك.': '"AI for Teachers" course and the free 5-prompt guide to upgrade your daily work from mobile.',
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
    'قدّم برامج الذكاء الاصطناعي عبر معهدك بالشراكة مع مدرب متخصص': 'Deliver AI Programs Through Your Institute — in Partnership with a Specialist Trainer',
    'برامج تدريبية عملية قابلة للتخصيص للمعلمين والمهنيين، نقدمها بالتعاون مع المعاهد التدريبية، من إعداد المحتوى إلى تنفيذ الجلسات والتطبيقات العملية.': 'Practical, customizable training programs for teachers and professionals, delivered in cooperation with training institutes — from content design to live sessions and hands-on application.',
    'اطلب عرض شراكة تدريبية': 'Request a Training Partnership Offer',
    'تحميل دليل البرامج التدريبية PDF': 'Download the Training Programs Guide (PDF)',
    'لماذا تتعاون معنا؟': 'Why partner with us?',
    'برامج جاهزة لعروضك': 'Ready programs for your catalog',
    'برامج كاملة ومجرّبة بمحاورها وتطبيقاتها وقوالبها، تضيفها إلى عروض معهدك دون بناء أي شيء من الصفر.': 'Complete, tried-and-tested programs — axes, applications, and templates — that you add to your offerings without building anything from scratch.',
    'دون عبء بناء المحتوى': 'No content-building burden',
    'لا تتحمل كلفة إعداد برنامج جديد أو البحث عن مدرب: المحتوى والتقديم يصلان جاهزين.': 'You do not carry the cost of preparing a new program or searching for a trainer: the content and the delivery come ready.',
    'تخصيص على جمهورك': 'Customized to your audience',
    'أمثلة وتطبيقات على مناهج المعهد ومواده، لا أمثلة عامة بعيدة عن الصف أو العمل.': 'Examples and applications use your institute’s curricula and materials — not generic examples far from the classroom or the workplace.',
    'مخرجات ملموسة لكل متدرب': 'Tangible outcomes for every trainee',
    'كل جلسة تنتهي بمادة جاهزة يستخدمها المتدرب في عمله مباشرة: خطة درس، عرض تقديمي، اختبار جاهز للطباعة.': 'Every session ends with a ready-made item the trainee uses at work right away: a lesson plan, a presentation, a printable exam.',
    'مرونة في المدة والجدولة': 'Flexible duration and schedule',
    'صيغ تنفيذ مرنة تناسب جداول المعهد وحجم المجموعة، وتُثبَّت في العرض المخصص.': 'Delivery formats adapt to your institute’s timetables and group size, and are fixed in the custom offer.',
    'نماذج التعاون': 'Cooperation Models',
    'اختر النموذج الأقرب لاحتياج معهدك — التفاصيل والأتعاب والمسؤوليات تُحدد في عرض مخصص بعد الاجتماع التعريفي.': 'Choose the model closest to your institute’s needs — details, fees, and responsibilities are set in a custom offer after the introductory meeting.',
    'النموذج الرئيسي': 'Main Model',
    'شراكة لتقديم برامج عبر معهدك': 'Partnership to deliver programs through your institute',
    'يتولى المعهد التسويق والتسجيل والتنظيم وفق الاتفاق، ونتولى نحن تصميم المحتوى وتقديم التدريب عملياً.': 'Your institute handles marketing, registration, and organization under the agreement; we handle content design and practical delivery.',
    'ناقش شراكة تدريبية': 'Discuss a Training Partnership',
    'تدريب معلمي مدرسة أو جهة تعليمية': 'Training teachers of a school or educational institution',
    'يتعاون المعهد معنا لتنفيذ تدريب لمعلمي مدرسة أو جهة تعليمية، مع تخصيص البرنامج وفق احتياجاتها.': 'Your institute cooperates with us to deliver training for the teachers of a school or educational institution, with the program customized to their needs.',
    'اطلب برنامجاً للمعلمين': 'Request a Program for Teachers',
    'تدريب مدربي المعهد وفريقه': 'Training your institute’s trainers and staff',
    'تدريب المدربين أو الموظفين داخل المعهد، أو فرق الشركات والمؤسسات التي يتعامل معها.': 'Training the trainers or staff inside your institute, or the teams of the companies and institutions you work with.',
    'اطلب تدريباً لفريقك': 'Request Training for Your Team',
    'البرنامج الرئيسي': 'Main Program',
    'الذكاء الاصطناعي للمعلمين: من التحضير إلى التقييم': 'AI for Teachers: From Preparation to Assessment',
    'برنامج عملي مباشر يعلّم المعلمين توظيف الذكاء الاصطناعي في مهامهم اليومية — من تحضير الدرس إلى بناء الاختبار وتقييمه — بالعربية ومن الهاتف، دون خلفية تقنية.': 'A practical live program that teaches teachers to use AI in their daily tasks — from preparing a lesson to building and grading an exam — in Arabic, from a mobile phone, with no technical background.',
    'الفئة المستهدفة: المعلمون والمعلمات · المدربون · المشرفون التربويون · العاملون في التعليم': 'Who it is for: teachers · trainers · educational supervisors · education professionals',
    'ماذا ينجز المعلم في البرنامج؟': 'What does a teacher produce in the program?',
    'محاور البرنامج — كل جلسة تنتهي بمخرج جاهز': 'Program axes — every session ends with a ready-made output',
    'تُثبَّت الصيغة النهائية للبرنامج (عدد الجلسات ومدتها وجدولها) في العرض المخصص حسب احتياج المعهد.': 'The final format of the program (number of sessions, their length, and schedule) is fixed in the custom offer, according to your institute’s needs.',
    'صيغتا التنفيذ': 'Two ways to run it',
    'برامج أخرى يمكن تقديمها عبر معهدك': 'Other programs you can offer through your institute',
    'تُقدَّم بالاتفاق نفسه، وتفتح للمعهد جمهوراً خارج التعليم — دون أن تطغى على البرنامج الرئيسي.': 'Delivered under the same agreement — they open your institute to audiences beyond education, without overshadowing the main program.',
    'الذكاء الاصطناعي في بيئة العمل': 'AI at Work & Productivity',
    'الذكاء الاصطناعي للتسويق وصناعة المحتوى': 'AI for Marketing & Content Creation',
    'الذكاء الاصطناعي لرواد الأعمال': 'AI for Entrepreneurs',
    'أتمتة الأعمال بالذكاء الاصطناعي': 'Business Automation with AI',
    'استفسر عن البرنامج': 'Ask About This Program',
    'خبرة مثبتة بالتنفيذ، لا بالكلام': 'Experience proven by delivery, not words',
    'عن المدرب': 'About the trainer',
    'نواف البوسطة — مدرب تطبيقات الذكاء الاصطناعي من سوريا. يقدّم تدريباً عملياً بالعربية، مباشرة وعن بُعد، من الهاتف دون خلفية تقنية. قدّم ورشات تطبيقية للمعاهد والمدارس وتدريبات متخصصة في الجامعات، وأطلق كورس «الذكاء الاصطناعي للمعلمين» (نحو 4.5 ساعات مسجلة بالكامل، بلا جلسات مباشرة).': 'Nawaf Albosta — applied AI trainer from Syria. He delivers practical training in Arabic, live and online, from a mobile phone, with no technical background needed. He has delivered hands-on workshops for institutes and schools and specialized training at universities, and launched the course “AI for Teachers” (about 4.5 fully recorded hours, no live sessions).',
    'اقرأ قصته كاملة': 'Read his full story',
    'ورشة إعداد معلم رقمي — تدريب عملي للمعلمين على تطبيقات الذكاء الاصطناعي في التعليم.': 'Digital Teacher workshop — hands-on training for teachers on AI applications in education.',
    'تدريب أتمتة المهام في جامعة حمص (2025) — تجربة تدريبية على استخدام الأتمتة في العمل اليومي.': 'Task-automation training at Homs University (2025) — a hands-on session on using automation in daily work.',
    'ورشة جامعة حماة — 29 تشرين الثاني 2026: ورشة «كيف تدرس بالذكاء الاصطناعي» لطلاب جامعيين (40–50 طالباً) — تطبيق عملي مباشر على الدراسة بالذكاء الاصطناعي.': 'Hama University workshop — 29 November 2026: “How to Study with AI” for university students (40–50 students) — direct hands-on application of studying with AI.',
    'آلية التعاون': 'How cooperation works',
    'خطوات مقترحة لبدء التعاون، وليست التزاماً تعاقدياً — تُثبَّت التفاصيل كتابياً في الاتفاق قبل بدء التسويق.': 'Suggested steps to start cooperating — not a final contractual commitment. Details are fixed in writing in the agreement before marketing begins.',
    'أرسل طلب تعاون': 'Send a cooperation request',
    'عبّئ النموذج أدناه ببيانات المعهد والبرنامج الذي يهمك.': 'Fill in the form below with your institute’s details and the program that interests you.',
    'اجتماع تعريفي قصير': 'Short introductory meeting',
    'نتعرف على احتياج المعهد وجمهوره وجداوله، ونحدد البرنامج الأنسب — دون التزام.': 'We learn about your institute’s needs, audience, and timetables, and identify the most suitable program — with no obligation.',
    'عرض تدريبي مخصص': 'Custom training proposal',
    'نحدد البرنامج والمدة وحجم المجموعة والتخصيص، ونرسل عرضاً يشمل الأتعاب والمسؤوليات.': 'We set the program, duration, group size, and customization, and send an offer covering fees and responsibilities.',
    'الاتفاق': 'Agreement',
    'نثبّت البرنامج والمدة والأتعاب والمسؤوليات كتابياً قبل بدء التسويق.': 'We fix the program, duration, fees, and responsibilities in writing before marketing begins.',
    'التنفيذ والتقييم': 'Delivery & evaluation',
    'المعهد يسوّق ويسجّل وينظّم؛ ونحن نصمم المحتوى ونقدّم التدريب، ثم نراجع مخرجات المتدربين معاً.': 'Your institute markets, registers, and organizes; we design the content and deliver the training — then we review the trainees’ outputs together.',
    'نوع التعاون': 'Cooperation Type',
    'البرنامج المطلوب': 'Requested Program',
    'الدولة': 'Country',
    'مثال: السعودية': 'e.g. Saudi Arabia',
    'المدينة': 'City',
    'مثال: الرياض': 'e.g. Riyadh',
    'البريد الإلكتروني': 'Email',
    'العدد المتوقع للمتدربين (اختياري)': 'Expected Number of Trainees (optional)',
    'تفاصيل إضافية (اختياري)': 'Extra Details (optional)',
    'أوافق على استخدام بيانات التواصل هذه للرد على طلب التعاون فقط.': 'I agree to my contact details being used only to reply to this cooperation request.',
    'أو راسلنا واتساب مباشرة': 'Or message us directly on WhatsApp',
    'إرسال طلب التعاون': 'Send the Cooperation Request',
    'أدخل بيانات جهتك، وبعد حفظ الطلب سيظهر لك زر إرسال التفاصيل مباشرة إلى واتساب.': 'Enter your institute’s details and, once the request is saved, you will see a button to send them directly on WhatsApp.',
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
    'الكورس المتاح الآن «الذكاء الاصطناعي للمعلمين»، والدليل المجاني بـ 5 برومبتات عملية ينفع لأي مجال.': 'The course available now, "AI for Teachers", plus the free 5-prompt guide that works for any field.',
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
,
    /* deepen 2026-12-21: works/about/contact/homs/blog new copy — full EN */
    "18 تشرين الثاني 2026": "18 November 2026",
    "22 تشرين الثاني 2026": "22 November 2026",
    "28 تشرين الثاني 2026": "28 November 2026",
    "30 تشرين الثاني 2026": "30 November 2026",
    "أتمتة الأعمال بالذكاء الاصطناعي: من أين تبدأ شركتك؟": "Business automation with AI: where should your company start? (Arabic)",
    "أتمتة الأعمال ووكيل واتساب": "AI business automation & WhatsApp agent",
    "أدلة (1)": "Guides (1)",
    "أو": "or",
    "إذا أردت تطبيق ما تقرأه على فريقك أو عملك، فهذه المسارات المباشرة — دون أسعار علنية ودون وعود نتائج.": "If you want to apply what you read to your team or business, these are the direct paths — no public service prices and no promised results.",
    "ابحث في المقالات والأدلة": "Search articles & guides",
    "ابدأ باستشارة قصيرة مع Manasa Digital نحدد فيها الاحتياج والخطوة التالية، دون أي التزام.": "Start with a short consultation with Manasa Digital to define the need and the next step, with no obligation.",
    "اختبار جاهز للطباعة في عشر دقائق: الطريقة كاملة": "A printable exam in ten minutes: the full method (Arabic)",
    "اطلب استشارة": "Request a consultation",
    "اقرأ الشرح خلف العمل": "Read the thinking behind the work",
    "اقرأ المقال ←": "Read more →",
    "اقرأ المقالات والأدلة": "Read the articles & guides",
    "البحث والتصفية يحتاجان جافاسكربت؛ القائمة كاملة معروضة أعلاه وروابطها تعمل دونها.": "Search and filtering need JavaScript; the full list above and its links work without it.",
    "السيرة والقصة": "Story and bio",
    "الكل (7)": "All (7)",
    "الكورس المسجّل للتحضير والشرح والتقييم، من أي محافظة.": "The recorded course for lesson prep, explanation, and assessment, from any governorate.",
    "المشكلة ليست أن التحضير صعب، بل أنه يبدأ كل يوم من صفحة بيضاء. هكذا تبني نظاماً يجعل المسودة الأولى جاهزة قبل أن تجلس.": "The problem is not that prep is hard, but that it starts from a blank page every day. Here is how to build a system that has the first draft ready before you sit down.",
    "المهمة التي تستهلك وقت فريقك كل أسبوع، بمثال واحد حقيقي.": "The task that eats your team’s time every week, with one real example.",
    "برنامج الذكاء الاصطناعي للمعلمين بصيغة شراكة تدريبية.": "The AI for Teachers program as a training partnership.",
    "بعض الأعمال المعروضة هنا مشروحة بمقالات منشورة بقلم نواف البوسطة — اقرأ الطريقة قبل أن تطلب تطبيقها على فريقك.": "Some of the work shown here is explained in published articles by Nawaf Albosta — read the method before asking to apply it to your team.",
    "بقلم": "By",
    "تأهيل العملاء والمبيعات": "Lead qualification & sales",
    "تأهيل العملاء وحجز المعاينات وتدريب فرق المبيعات.": "Lead qualification, viewing bookings, and sales-team training.",
    "تدريب فرق العمل على الذكاء الاصطناعي: كيف تبني برنامجاً يناسب شركتك؟": "Training work teams on AI: how to build a program that fits your company (Arabic)",
    "تدريب فرق العمل وأتمتة العمليات وحل متكامل.": "Team training, process automation, and an integrated solution.",
    "تدريب فرق العمل وأتمتة العمليات، حضورياً أو عن بُعد.": "Team training and process automation, in person or remote.",
    "تدريب، نظام أتمتة، أو الاثنان معاً — والموعد الذي تفكر فيه.": "Training, an automation system, or both — and the timing you have in mind.",
    "تريد تطبيق ما قرأته على فريقك أو عملك؟": "Want to apply what you read to your team or business?",
    "تريد رؤية الشغل أولاً؟": "Want to see the work first?",
    "تسويق ومحتوى": "Marketing & content",
    "تسويق ومحتوى (2)": "Marketing & content (2)",
    "تصنيف أولوية العملاء ومتابعة الفرص.": "Classifying lead priority and following up opportunities.",
    "تواصل مع Manasa Digital": "Contact Manasa Digital",
    "جرّب كلمة أقصر، أو امسح البحث والتصفية لعرض كل المقالات والأدلة.": "Try a shorter word, or clear the search and filter to show all articles and guides.",
    "حلول الشركات": "Company solutions",
    "خدمة الأتمتة ومساعد خدمة العملاء على واتساب.": "The automation service and WhatsApp customer-service assistant.",
    "خدمة عملاء واتساب": "WhatsApp customer service",
    "دليل": "Guide",
    "دليل تخطيط أول حملة": "First campaign planning guide (Arabic)",
    "سرّ الاختبار الجيد ليس الأداة، بل مواصفات الطلب: العدد، النوع، المستوى، ومفتاح إجابة منفصل. إليك الصيغة التي أستخدمها دائماً.": "The secret of a good exam is not the tool but the request specs: count, type, level, and a separate answer key. Here is the formula I always use.",
    "شراكة تدريبية لبرنامج الذكاء الاصطناعي للمعلمين.": "A training partnership for the AI for Teachers program.",
    "شركة أو فريق عمل": "A company or work team",
    "عرض الكل": "Show all",
    "عن الكاتب": "About the author",
    "فرز المحادثات وردود معتمدة وإسناد للمختص.": "Sorting conversations, approved replies, and handoff to a specialist.",
    "فرز محادثات العملاء ومتابعة الطلبات.": "Sorting customer conversations and following up orders.",
    "قائمة المقالات والأدلة": "Articles and guides list",
    "قبل أن ترسل: ثلاث معلومات تختصر الرد": "Before you send: three details that shorten the reply",
    "قطاع التجارة الإلكترونية": "E-commerce sector",
    "قطاع العقارات": "Real estate sector",
    "كل المقالات والأدلة ←": "All articles & guides →",
    "كورس الذكاء الاصطناعي للمعلمين": "AI for Teachers course",
    "كورس مسجّل للتحضير والشرح والتقييم.": "A recorded course for lesson prep, explanation, and assessment.",
    "كيف تختصر ساعتين من تحضيرك اليومي بالذكاء الاصطناعي؟": "How to cut two hours from your daily lesson prep with AI (Arabic)",
    "لا توجد نتائج مطابقة لبحثك.": "No results match your search.",
    "لست جاهزاً للتواصل بعد؟": "Not ready to get in touch yet?",
    "للشركات (2)": "For companies (2)",
    "للمعلمين": "For teachers",
    "للمعلمين (3)": "For teachers (3)",
    "ما المشكلة المتكررة؟": "What is the recurring problem?",
    "ما النتيجة التي تريدها؟": "What outcome do you want?",
    "مثال عملي للمعلمين على كتابة برومبت لتحضير درس، من تحديد الهدف إلى النشاط والتقييم.": "A practical example for teachers on writing a lesson-prep prompt, from goal to activity and assessment.",
    "مدرب ومبرمج أنظمة الذكاء الاصطناعي وأتمتة الأعمال. يكتب من تدريب وبناء فعليين: +800 متدرب ومتدربة، ~90 دورة، ~130 ورشة. ما هو منفّذ يُوصف منفّذاً، وما هو تجريبي يُوصف تجريبياً.": "AI systems trainer and business automation developer. He writes from real training and building work: +800 trainees, ~90 courses, ~130 workshops. Delivered work is labelled delivered; experimental work is labelled experimental.",
    "مسارك حسب صفتك": "Your path, by who you are",
    "مسح البحث والتصفية": "Clear search and filter",
    "معرض الأعمال": "Works",
    "معرض الأعمال مع حالة كل عمل: منفّذ أو تجريبي أو نموذج تطبيقي.": "The works gallery with each item’s status: delivered, experimental, or applied sample.",
    "معلم أو معلمة": "A teacher",
    "معهد أو مدرسة في حمص": "An institute or school in Homs",
    "معهد، شركة، أو فرد — وحجم الفريق إن وجد.": "Institute, company, or individual — and team size if any.",
    "مقال": "Article",
    "مقال عملي عن تصميم تدريب فريقك حسب أقسامه ومستواه.": "A practical article on designing team training by department and level.",
    "مقال عن اختيار أول عملية تؤتمتها دون مخاطرة كبيرة.": "An article on choosing the first process to automate without large risk.",
    "مقالات (6)": "Articles (6)",
    "مقالات بقلم نواف": "Articles by Nawaf",
    "مقالات عملية للمعلمين": "Practical articles for teachers",
    "من أنت وما جهتك؟": "Who are you and what is your organization?",
    "من القراءة إلى التطبيق": "From reading to applying",
    "من المنشور إلى التسجيل وقياس الاهتمام.": "From post to registration and measuring interest.",
    "موافقة الرد في النموذج تسمح لنا بالتواصل معك بشأن طلبك فقط. الموافقة التسويقية منفصلة واختيارية تماماً، ورفضها لا يؤثر على الرد على طلبك.": "The reply consent in the form lets us contact you about your request only. Marketing consent is separate and fully optional; declining it does not affect our reply to your request.",
    "نواف البوسطة — مؤسس Manasa Digital": "Nawaf Albosta — founder of Manasa Digital",
    "وارجع متى شئت.": "and come back whenever you like.",
    "ورقة عمل لتحديد جمهورك وقياس نتائج الحملة.": "A worksheet to define your audience and measure campaign results.",
    "يكتب نواف من ممارسة التدريب والبناء نفسها المعروضة في هذه الصفحة — مقالات عملية للمعلمين والشركات وصنّاع المحتوى.": "Nawaf writes from the same training and building practice shown on this page — practical articles for teachers, companies, and content creators.",
    "— مؤسس Manasa Digital": "— founder of Manasa Digital",
    "كيف تحوّل المنشور إلى فرصة تواصل؟": "How to turn a post into a contact opportunity (Arabic)",
    "كيف تكتب برومبت يعطيك خطة درس واضحة؟": "How to write a prompt that gives you a clear lesson plan (Arabic)",
    "ابحث في المقالات والأدلة…": "Search articles & guides…"
  };

  var reverseDict = {};
  Object.keys(dict).forEach(function (ar) {
    reverseDict[dict[ar]] = ar;
  });

  function applyTheme(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    savePref(THEME_KEY, theme);
    var btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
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
    savePref(LANG_KEY, lang);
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
    /* الترويسة الجديدة تحجز مكاناً للأزرار (#headerControls) داخل التنقل؛
       الصفحات القديمة بلا حاجز تعود للسلوك السابق (إلحاق داخل nav). */
    var slot = document.getElementById('headerControls');
    var shared = document.querySelector('.unified-header');
    var en = document.documentElement.lang === 'en';
    var nav = document.querySelector('header nav');
    if (!slot && !nav) return;
    if (document.getElementById('themeToggleBtn')) return;

    var wrap = document.createElement('span');
    wrap.className = 'header-controls';
    wrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';

    var langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.id = 'langToggleBtn';
    langBtn.className = 'pref-btn';
    var paired = shared && shared.dataset.hasLanguageEquivalent === 'true';
    langBtn.setAttribute('aria-label', en ? 'عرض النسخة العربية' : (paired ? 'English version' : 'English home — this page is in Arabic'));
    langBtn.lang = en ? 'ar' : 'en';
    langBtn.addEventListener('click', function () {
      var p = window.location.pathname || '/';
      if (shared) {
        var next = en ? 'ar' : 'en';
        savePref(LANG_KEY, next);
        document.cookie = 'nawaf_lang_pref=' + next + '; Path=/; Max-Age=2592000; SameSite=Lax';
        window.location.assign(shared.dataset.altLanguageUrl + (paired ? window.location.search + window.location.hash : ''));
        return;
      }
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
    themeBtn.setAttribute('aria-label', en ? 'Dark mode' : 'الوضع الداكن');
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur);
    });

    wrap.append(langBtn, themeBtn);
    if (slot) slot.appendChild(wrap);
    else nav.append(wrap);
  }

  /* قائمة الهاتف (برغر) — مشتركة بين الرئيسية والصفحات المولّدة خادماً.
     الإغلاق: زر القائمة، أو أي رابط داخلها، أو Escape، أو النقر خارج
     الترويسة — ويعود التركيز إلى زر القائمة عند الإغلاق. */
  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('siteNav');
    if (!toggle || !nav) return;
    if (toggle.dataset.wired) return;
    toggle.dataset.wired = '1';
    function setOpen(open, restoreFocus) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? (toggle.dataset.labelClose || 'إغلاق القائمة') : (toggle.dataset.labelOpen || 'فتح القائمة'));
      if (restoreFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('open'), false);
    });
    nav.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && e.target.closest('a')) setOpen(false, false);
    });
    nav.querySelectorAll('.has-submenu').forEach(function (item) {
      var trigger = item.querySelector('a');
      trigger.addEventListener('focus', function () { item.classList.remove('submenu-dismissed'); });
      item.addEventListener('pointerenter', function () { item.classList.remove('submenu-dismissed'); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (nav.classList.contains('open')) {
        e.preventDefault();
        setOpen(false, true);
        return;
      }
      var item = document.activeElement && document.activeElement.closest('.unified-header .has-submenu');
      if (item) {
        e.preventDefault();
        item.querySelector('a').focus();
        item.classList.add('submenu-dismissed');
      }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !e.target.closest('.site-header')) setOpen(false, false);
    });
    var compact = window.matchMedia('(max-width: 1200px)');
    compact.addEventListener('change', function (e) {
      if (!e.matches && nav.classList.contains('open')) setOpen(false, false);
    });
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
    initNav();
    /* الافتراضي للزائر الجديد: فاتح — يُحترم التفضيل المحفوظ إن وُجد. */
    var savedTheme = readPref(THEME_KEY) || 'light';
    applyTheme(savedTheme);
    var p = window.location.pathname || '/';
    var isEnPath = p === '/en' || p.indexOf('/en/') === 0;
    var lbtn = document.getElementById('langToggleBtn');
    if (isEnPath) {
      if (lbtn) lbtn.textContent = 'عربي';
      return;
    }
    if (document.querySelector('.unified-header')) {
      if (lbtn) lbtn.textContent = 'EN';
      return;
    }
    var savedLang = readPref(LANG_KEY) || 'ar';
    if (savedLang === 'en' && document.documentElement.lang !== 'en') applyLang('en');
    else if (lbtn) lbtn.textContent = document.documentElement.lang === 'en' ? 'عربي' : 'EN';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
