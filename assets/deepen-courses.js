// deepen-courses 2026-12-21 — workshop phases + form validation (AR/EN).
// Form submit is NOT wired to production here: the live institutes form is
// renderSectorRequest() + /assets/sector-request.js -> POST /api/workshop-request
// with different fields (contact_name, organization_name, phone/email,
// service_type, batch_type, country, notes, consent). Do not ship a page
// using #progForm until it is rebuilt on that contract (see part3 README).
(function () {
  var en = document.documentElement.lang === "en";
  var phases = document.querySelectorAll(".dc-phase");
  var title = document.getElementById("phaseTitle");
  var detail = document.getElementById("phaseDetail");
  phases.forEach(function (btn) {
    btn.addEventListener("click", function () {
      phases.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", "true");
      if (title) title.textContent = btn.dataset.title;
      if (detail) detail.textContent = btn.dataset.detail;
    });
  });
  var form = document.getElementById("progForm");
  if (!form) return;
  var status = document.getElementById("wStatus");
  var summary = document.getElementById("wErrSummary");
  function validate(input, ok) {
    input.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var org = form.organization_name, phone = form.phone, count = form.teachers_count;
    var orgOk = validate(org, org.value.trim().length >= 2);
    var phoneOk = validate(phone, phone.value.replace(/\D/g, "").length >= 8);
    var countOk = true;
    if (count && count.value.trim() !== "") {
      var n = Number(count.value);
      countOk = validate(count, Number.isInteger(n) && n >= 1 && n <= 500);
    } else if (count) {
      count.removeAttribute("aria-invalid");
    }
    if (!orgOk || !phoneOk || !countOk) {
      var msg = en ? "Please fix the highlighted fields, then submit again."
                   : "راجع الحقول المعلّمة ثم أعد الإرسال.";
      status.textContent = msg;
      if (summary) {
        summary.textContent = "⚠ " + msg;
        summary.classList.add("dc-show");
        summary.focus();
      }
      return;
    }
    if (summary) summary.classList.remove("dc-show");
    // Validation passed only. No production send is wired in this file.
    status.textContent = en
      ? "The form is not connected yet; nothing was sent. Please use WhatsApp."
      : "النموذج غير مربوط بعد، ولم يُرسل شيء. تواصل عبر واتساب.";
  });
  ["organization_name", "phone", "teachers_count"].forEach(function (name) {
    if (!form[name]) return;
    form[name].addEventListener("input", function () {
      this.removeAttribute("aria-invalid");
    });
  });
})();
