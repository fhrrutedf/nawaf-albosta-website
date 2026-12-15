/* نماذج صفحة الشركات التفاعلية — بيانات وهمية محلية فقط.
   لا تخزين في المتصفح، لا طلبات خارجية، لا واجهات خارجية.
   التهيئة كسولة: كل نموذج يُهيأ عند اقترابه من الشاشة (IntersectionObserver)
   أو فوراً إن لم يتوفر. الصفحة تُقرأ كاملة دون هذا الملف. */
(() => {
  const en = document.documentElement.lang === 'en';
  const t = (ar, eng) => (en ? eng : ar);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- تبويبات القطاعات ---------- */
  function initTabs(root) {
    const tabs = [...root.querySelectorAll('[role=tab]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    function select(i, focus) {
      tabs.forEach((tab, j) => {
        tab.setAttribute('aria-selected', j === i ? 'true' : 'false');
        tab.tabIndex = j === i ? 0 : -1;
        if (panels[j]) panels[j].hidden = j !== i;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', e => {
        const dir = document.dir === 'rtl' ? -1 : 1;
        let next = null;
        if (e.key === 'ArrowRight') next = (i + dir + tabs.length) % tabs.length;
        if (e.key === 'ArrowLeft') next = (i - dir + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
  }

  /* ---------- نموذج CRM عقاري ---------- */
  function initCrm(root) {
    const rowsEl = root.querySelector('[data-crm-rows]');
    const statsEl = root.querySelector('[data-crm-stats]');
    const alertEl = root.querySelector('[data-crm-alert]');
    const consultants = en ? ['Sara', 'Omar', 'Lina'] : ['سارة', 'عمر', 'لينا'];
    const interests = en
      ? ['Apartment — City Center', 'Villa — Suburbs', 'Office — Business District', 'Apartment — University Area', 'Land — Ring Road']
      : ['شقة — وسط المدينة', 'فيلا — الضواحي', 'مكتب — حي الأعمال', 'شقة — قرب الجامعة', 'أرض — الطريق الدائري'];
    const names = en
      ? ['Dummy Lead 1', 'Dummy Lead 2', 'Dummy Lead 3', 'Dummy Lead 4', 'Dummy Lead 5', 'Dummy Lead 6']
      : ['عميل وهمي ١', 'عميل وهمي ٢', 'عميل وهمي ٣', 'عميل وهمي ٤', 'عميل وهمي ٥', 'عميل وهمي ٦'];
    const statuses = en
      ? ['New', 'Contacted', 'Viewing booked', 'Negotiating']
      : ['جديد', 'تم التواصل', 'حجز معاينة', 'قيد التفاوض'];
    let leads, counter;
    function seed() {
      counter = 0;
      leads = [
        { name: names[0], interest: interests[0], consultant: consultants[0], status: 1, follow: t('اليوم ١٢:٠٠', 'Today 12:00'), late: false },
        { name: names[1], interest: interests[1], consultant: consultants[1], status: 2, follow: t('غداً ١٠:٠٠', 'Tomorrow 10:00'), late: false },
        { name: names[2], interest: interests[2], consultant: consultants[2], status: 0, follow: t('متأخرة منذ ساعتين', '2 hours overdue'), late: true }
      ];
      counter = 3;
    }
    function render() {
      rowsEl.innerHTML = leads.map((lead, i) => `<tr${lead.late ? ' class="co-late"' : ''}>
        <td>${esc(lead.name)}</td><td>${esc(lead.interest)}</td><td>${esc(lead.consultant)}</td>
        <td><label class="co-sr" for="crm-status-${i}">${esc(t('حالة', 'Status of'))} ${esc(lead.name)}</label>
        <select id="crm-status-${i}" data-crm-status="${i}">${statuses.map((s, j) => `<option value="${j}"${j === lead.status ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></td>
        <td>${esc(lead.follow)}${lead.late ? ` <b class="co-late-tag">${esc(t('تنبيه تأخير', 'Delay alert'))}</b>` : ''}</td></tr>`).join('');
      const late = leads.filter(l => l.late).length;
      const active = leads.filter(l => l.status < 3).length;
      statsEl.innerHTML = [
        [t('إجمالي العملاء', 'Total leads'), leads.length],
        [t('قيد المتابعة', 'In follow-up'), active],
        [t('متابعات متأخرة', 'Overdue follow-ups'), late]
      ].map(([label, value]) => `<div class="co-stat"><b>${value}</b><span>${esc(label)}</span></div>`).join('');
      alertEl.textContent = late
        ? t(`تنبيه: ${late} متابعة متأخرة تحتاج رداً من المستشار المسؤول.`, `Alert: ${late} overdue follow-up(s) need a reply from the assigned consultant.`)
        : t('لا متابعات متأخرة الآن.', 'No overdue follow-ups right now.');
      rowsEl.querySelectorAll('[data-crm-status]').forEach(sel => {
        sel.addEventListener('change', () => {
          const lead = leads[Number(sel.dataset.crmStatus)];
          lead.status = Number(sel.value);
          if (lead.status > 0) { lead.late = false; lead.follow = t('بعد يومين ١١:٠٠', 'In 2 days, 11:00'); }
          render();
        });
      });
    }
    root.querySelector('[data-crm-add]').addEventListener('click', () => {
      const i = counter % names.length;
      const lead = {
        name: names[i], interest: interests[counter % interests.length],
        consultant: consultants[counter % consultants.length],
        status: 0, follow: t('خلال ساعة', 'Within 1 hour'), late: false
      };
      counter += 1;
      leads.unshift(lead);
      render();
      alertEl.textContent = t(
        `وصل ${lead.name}، صُنّف اهتمامه (${lead.interest}) ووُزّع تلقائياً على ${lead.consultant} مع متابعة ${lead.follow}.`,
        `${lead.name} arrived, was classified (${lead.interest}), and auto-assigned to ${lead.consultant} with follow-up ${lead.follow}.`);
    });
    root.querySelector('[data-demo-reset]').addEventListener('click', () => { seed(); render(); });
    seed(); render();
  }

  /* ---------- نموذج مساعد خدمة العملاء (قواعد محلية، بلا API) ---------- */
  function initAssistant(root) {
    const log = root.querySelector('[data-assistant-log]');
    const script = {
      product: {
        q: t('هل المنتج متوفر؟ وما مواصفاته؟', 'Is the product available? What are its specs?'),
        a: t('نعم، المنتج متوفر حالياً بحسب بيانات المتجر المعتمدة، ومواصفاته الكاملة في صفحة المنتج. هل تريد أن أرسل لك رابط الطلب؟',
             'Yes, the product is currently available per the store’s approved data, with full specs on the product page. Shall I send you the order link?'),
        tag: t('إجابة من معرفة معتمدة', 'Answered from approved knowledge')
      },
      order: {
        q: t('أين وصل طلبي؟', 'Where is my order?'),
        a: t('طلبك الوهمي رقم ١٠٢٤ قيد التجهيز، والتسليم المتوقع خلال يومي عمل. ستصلك رسالة عند خروجه للتوصيل بعد اعتماد فريق المتجر.',
             'Your dummy order #1024 is being prepared, with expected delivery within two business days. You will get a message when it ships, after store-team approval.'),
        tag: t('حالة طلب من النظام', 'Order status from the system')
      },
      exchange: {
        q: t('أريد استبدال المنتج بمقاس آخر.', 'I want to exchange the product for another size.'),
        a: t('بحسب سياسة الاستبدال المعتمدة: خلال ١٤ يوماً بحالته الأصلية. سجّلت طلب استبدال وهمياً، وسيؤكده موظف قبل أي شحن.',
             'Per the approved exchange policy: within 14 days in original condition. I registered a dummy exchange request; a staff member will confirm it before any shipping.'),
        tag: t('سياسة معتمدة + تأكيد بشري', 'Approved policy + human confirmation')
      },
      human: {
        q: t('عندي حالة خاصة وأريد التحدث مع موظف.', 'I have a special case and want to talk to a staff member.'),
        a: t('حوّلت محادثتك إلى موظف خدمة العملاء مع ملخص ما سبق، وسيرد عليك في أوقات الدوام. لم يُرسل أي رد حساس تلقائياً.',
             'I transferred your chat to a customer-service staff member with a summary of the above; they will reply during working hours. No sensitive reply was sent automatically.'),
        tag: t('تحويل بشري', 'Human handover')
      }
    };
    function bubble(who, text, tag) {
      const div = document.createElement('div');
      div.className = 'co-msg co-msg-' + who;
      const p = document.createElement('p');
      p.textContent = text;
      div.append(p);
      if (tag) {
        const small = document.createElement('small');
        small.textContent = tag;
        div.append(small);
      }
      log.append(div);
      log.scrollTop = log.scrollHeight;
    }
    function reset() {
      log.innerHTML = '';
      bubble('bot', t('مرحباً! أنا مساعد توضيحي. جرّب أحد الأسئلة الجاهزة بالأعلى.', 'Hello! I am an illustrative assistant. Try one of the ready questions above.'));
    }
    root.querySelectorAll('[data-assistant-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = script[btn.dataset.assistantQ];
        if (!item) return;
        bubble('user', item.q);
        bubble('bot', item.a, item.tag);
      });
    });
    root.querySelector('[data-demo-reset]').addEventListener('click', reset);
    reset();
  }

  /* ---------- نموذج التقارير (حسابات متسقة من بيانات وهمية) ---------- */
  function initReports(root) {
    const out = root.querySelector('[data-reports-out]');
    const months = en ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] : ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران'];
    const sales = [120, 145, 138, 162, 175, 190]; // طلبات وهمية
    const avgOrder = 40; // قيمة طلب وهمية ثابتة لاتساق الحساب
    const fmt = n => n.toLocaleString(en ? 'en-US' : 'ar-EG');
    function reset() {
      out.innerHTML = `<p class="co-note">${esc(t('اضغط «جرّب إنشاء التقرير» لتوليد الملخص والمؤشرات والرسم من البيانات الوهمية.', 'Press “Try generating the report” to build the summary, indicators, and chart from the dummy data.'))}</p>`;
    }
    root.querySelector('[data-reports-run]').addEventListener('click', () => {
      const totalOrders = sales.reduce((a, b) => a + b, 0);
      const revenue = totalOrders * avgOrder;
      const growth = Math.round(((sales[sales.length - 1] - sales[0]) / sales[0]) * 100);
      const best = months[sales.indexOf(Math.max(...sales))];
      const max = Math.max(...sales);
      const bars = sales.map((v, i) => `<div class="co-bar-col"><span class="co-bar-val">${fmt(v)}</span><span class="co-bar" style="height:${Math.round((v / max) * 100)}%"></span><span class="co-bar-label">${esc(months[i])}</span></div>`).join('');
      out.innerHTML = `
        <div class="co-demo-stats">
          <div class="co-stat"><b>${fmt(totalOrders)}</b><span>${esc(t('طلباً وهمياً في ٦ أشهر', 'dummy orders in 6 months'))}</span></div>
          <div class="co-stat"><b>${fmt(revenue)}</b><span>${esc(t('إيراد وهمي (وحدة نقدية توضيحية)', 'dummy revenue (illustrative currency units)'))}</span></div>
          <div class="co-stat"><b>${growth}%</b><span>${esc(t('نمو الطلبات من أول شهر لآخر شهر', 'order growth, first to last month'))}</span></div>
          <div class="co-stat"><b>${esc(best)}</b><span>${esc(t('أفضل شهر', 'best month'))}</span></div>
        </div>
        <div class="co-chart" role="img" aria-label="${esc(t('رسم أعمدة لطلبات وهمية شهرية', 'Bar chart of dummy monthly orders'))}">${bars}</div>
        <article class="co-report">
          <h4>${esc(t('تقرير إداري توضيحي — ملخص', 'Illustrative management report — summary'))}</h4>
          <p>${esc(t(
            `بلغ إجمالي الطلبات الوهمية ${fmt(totalOrders)} طلباً خلال ستة أشهر، بإيراد توضيحي ${fmt(revenue)} وحدة نقدية (متوسط طلب ثابت ${fmt(avgOrder)}). نمت الطلبات بنسبة ${growth}% من ${months[0]} إلى ${months[5]}، وكان ${best} الأفضل. في نظامك الفعلي تُبنى هذه الأرقام من بيانات شركتك وتُرسل للإدارة بالجدولة التي تحددها.`,
            `Dummy orders totaled ${fmt(totalOrders)} over six months, with illustrative revenue of ${fmt(revenue)} currency units (fixed average order ${fmt(avgOrder)}). Orders grew ${growth}% from ${months[0]} to ${months[5]}, with ${best} the best month. In your real system, these numbers are built from your company data and sent to management on your schedule.`))}</p>
        </article>`;
    });
    root.querySelector('[data-demo-reset]').addEventListener('click', reset);
    reset();
  }

  /* ---------- تهيئة كسولة عند الحاجة ---------- */
  const jobs = [];
  document.querySelectorAll('[data-co-tabs]').forEach(el => initTabs(el)); // خفيفة: تهيئة فورية حتى لا تُنقر قبلها
  document.querySelectorAll('[data-co-demo="crm"]').forEach(el => jobs.push([el, initCrm]));
  document.querySelectorAll('[data-co-demo="assistant"]').forEach(el => jobs.push([el, initAssistant]));
  document.querySelectorAll('[data-co-demo="reports"]').forEach(el => jobs.push([el, initReports]));
  if (!('IntersectionObserver' in window)) {
    jobs.forEach(([el, fn]) => fn(el));
  } else {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        const job = jobs.find(([el]) => el === entry.target);
        if (job) job[1](job[0]);
      }
    }, { rootMargin: '200px' });
    jobs.forEach(([el]) => io.observe(el));
  }
})();
