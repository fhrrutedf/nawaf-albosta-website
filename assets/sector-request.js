(() => {
  const form=document.querySelector('[data-sector-request]');
  if(!form)return;
  const en=document.documentElement.lang==='en', institute=form.dataset.sectorRequest==='institute';
  const h=form.querySelector('h2'), b=form.querySelector('button[type=submit]'), status=form.querySelector('[role=status]');
  const fields=form.elements, consultation='جلسة استشارية مجانية للشركات';
  const t=(ar,eng)=>en?eng:ar;
  let pending=null, busy=false;
  const setStatus=(ar,eng)=>{status.textContent=t(ar,eng);};
  function validContact() {
    const phone=fields.phone.value.trim(), email=fields.email.value.trim(), service=fields.service_type.value;
    fields.phone.setCustomValidity(!phone && (!email || (!institute && service!==consultation))
      ? t('أدخل وسيلة التواصل المطلوبة.','Enter the required contact details.') : '');
  }
  form.addEventListener('input',validContact);
  form.addEventListener('change',validContact);
  validContact();
  function pick(name, value) {
    const field=fields[name];
    if(field?.options && [...field.options].some(o=>o.value===value)) field.value=value;
    validContact();
  }
  for(const a of document.querySelectorAll('a[href="#'+form.id+'"]')){
    a.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(a.hasAttribute('data-batch'))pick('batch_type',a.dataset.batch);
      if(a.hasAttribute('data-service'))pick('service_type',a.dataset.service);
      if(location.hash!=='#'+form.id)history.pushState(null,'','#'+form.id);
      form.scrollIntoView({block:'start'}); h.focus({preventScroll:true});
    });
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy)return;
    validContact();
    if(!form.reportValidity())return;
    const payload={channel:'web'};
    for(const n of ['contact_name','organization_name','service_type','phone','email','notes','website','batch_type','country']){
      if(fields[n])payload[n]=fields[n].value.trim();
    }
    if(institute)payload.consent=fields.consent.checked;
    if(payload.contact_name.length<2||payload.organization_name.length<2){
      setStatus('أدخل الاسم واسم الجهة بشكل كامل.','Enter your full name and organization name.');return;
    }
    const raw=JSON.stringify(payload);
    busy=true; b.disabled=true; form.setAttribute('aria-busy','true');
    setStatus('جارٍ حفظ الطلب…','Saving your request…');
    try{
      if(!pending || pending.raw!==raw)pending={raw,id:crypto.randomUUID()};
      if(pending.conflict){
        setStatus('تعارض الطلب مع طلب سابق. تواصل معنا للتحقق.','This request conflicts with an earlier one. Contact us to check.');return;
      }
      const res=await fetch(form.getAttribute('action'),{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':pending.id},body:raw});
      if(res.status===409){
        pending.conflict=true;
        setStatus('تعارض الطلب مع طلب سابق. تواصل معنا للتحقق.','This request conflicts with an earlier one. Contact us to check.');return;
      }
      const data=await res.json();
      if(!res.ok||data?.ok!==true||data.request_id==null)throw new Error('not confirmed');
      if(payload.service_type===consultation)setStatus('استلمنا طلب الجلسة. لم يُحجز موعد بعد؛ سنتواصل معك لتأكيد الوقت.','We received your request. No appointment is booked yet; we will contact you to confirm a time.');
      else setStatus('استلمنا طلبك وسنتواصل معك.','We received your request and will follow up.');
      if(!data.replayed){window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'workshop_request',service:payload.service_type});}
      pending=null;form.reset();validContact();
    }catch{
      setStatus('لم نتأكد من حفظ الطلب. أعد المحاولة من دون تغيير البيانات، أو تواصل معنا.','We could not confirm the save. Retry without changing the details, or contact us.');
    }finally{busy=false;b.disabled=false;form.removeAttribute('aria-busy');}
  });
})();
