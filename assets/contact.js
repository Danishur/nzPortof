/* Contact form: validation, anti-spam, i18n messages, fallbacks (email / WhatsApp), copy email */
(function () {
  "use strict";
  var form = document.getElementById("contactForm");
  if (!form) return;
  var S = (window.PORTFOLIO_DATA || {}).settings || {};
  var C = Object.assign({ endpoint: form.getAttribute("action"), email: "urneizzhe@gmail.com", whatsapp: "6282220833878" }, S.contact || {});
  var btn = document.getElementById("formSubmit"), msg = document.getElementById("formMsg"), fb = document.getElementById("formFallback");
  var idleHTML = btn.innerHTML, timer;
  form.noValidate = true;

  function lang() { return localStorage.getItem("lang") || "id"; }
  function tr(key) {
    try { var d = i18n[lang()] || {}; return d[key] || (i18n.en && i18n.en[key]) || key; } catch (e) { return key; }
  }
  function val(name) { return (form.elements[name] && form.elements[name].value || "").trim(); }

  /* ---- field errors ---- */
  function setErr(input, key) {
    var g = input.closest(".form-group");
    g.classList.add("has-err");
    var e = g.querySelector(".field-err");
    if (!e) { e = document.createElement("div"); e.className = "field-err"; e.setAttribute("role", "alert"); g.appendChild(e); }
    e.dataset.k = key; e.textContent = tr(key);
  }
  function clearErr(input) {
    var g = input.closest(".form-group"); if (!g) return;
    g.classList.remove("has-err");
    var e = g.querySelector(".field-err"); if (e) e.remove();
  }
  function validate() {
    var first = null;
    var n = form.elements.name, em = form.elements.email, m = form.elements.message;
    [n, em, m].forEach(clearErr);
    if (val("name").length < 2) { setErr(n, "form.error.required"); first = first || n; }
    if (!val("email")) { setErr(em, "form.error.required"); first = first || em; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email"))) { setErr(em, "form.error.email"); first = first || em; }
    if (!val("message")) { setErr(m, "form.error.required"); first = first || m; }
    else if (val("message").length < 10) { setErr(m, "form.error.short"); first = first || m; }
    return first;
  }
  form.addEventListener("input", function (e) { if (e.target.closest(".form-group")) clearErr(e.target); });

  /* ---- status UI ---- */
  function setBtn(state) {
    if (state === "sending") { btn.disabled = true; btn.classList.remove("success"); btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>' + esc(tr("form.sending")) + "</span>"; }
    else if (state === "sent") { btn.disabled = true; btn.classList.add("success"); btn.innerHTML = '<i class="fas fa-check"></i><span>' + esc(tr("form.sent")) + "</span>"; setTimeout(function () { setBtn("idle"); }, 4000); }
    else { btn.disabled = false; btn.classList.remove("success"); btn.innerHTML = idleHTML; var sp = btn.querySelector("[data-i18n]"); if (sp) sp.textContent = tr(sp.getAttribute("data-i18n")); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function showMsg(key, type) {
    clearTimeout(timer);
    msg.dataset.k = key; msg.textContent = tr(key); msg.className = "form-msg " + type;
    if (type === "success") timer = setTimeout(function () { msg.className = "form-msg"; }, 9000);
  }
  function showFallback() {
    var name = val("name"), subj = val("subject") || "Portfolio inquiry" + (name ? " — " + name : ""), body = val("message"), phone = val("phone");
    var sig = "\n\n— " + (name || "") + (phone ? " (" + phone + ")" : "");
    fb.querySelector("[data-fb=email]").href = "mailto:" + C.email + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body + sig);
    fb.querySelector("[data-fb=wa]").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(tr("form.wa.hello") + "\n\n" + body + sig);
    fb.hidden = false;
  }

  /* ---- submit ---- */
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    fb.hidden = true;
    var bad = validate();
    if (bad) {
      bad.focus();
      var box = form.closest(".contact-form-box"); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      return;
    }
    var last = +sessionStorage.getItem("cf.last") || 0;
    if (Date.now() - last < 30000) { showMsg("form.error.wait", "error"); return; }
    setBtn("sending");
    try {
      var res = await fetch(C.endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      var j = {};
      try { j = await res.clone().json(); } catch (x) { /* non-JSON reply */ }
      if (res.ok && j.ok !== false && !j.error) {
        sessionStorage.setItem("cf.last", Date.now());
        form.reset(); setBtn("sent"); showMsg("form.success", "success");
        if (window.console) console.info("[contact] terkirim ke Formspree", res.status, j);
      } else if (res.status === 429) { setBtn("idle"); showMsg("form.error.wait", "error"); }
      else throw new Error("HTTP " + res.status);
    } catch (err) {
      if (window.console) console.warn("[contact] gagal kirim:", err);
      setBtn("idle"); showMsg("form.error.generic", "error"); showFallback();
    }
  });

  /* ---- copy email ---- */
  var copy = document.getElementById("copyEmail");
  if (copy) copy.addEventListener("click", function () {
    var done = function () {
      var sp = copy.querySelector("span"); sp.textContent = tr("form.copied"); copy.classList.add("ok");
      setTimeout(function () { sp.textContent = tr("form.copy"); copy.classList.remove("ok"); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(C.email).then(done, done);
    else { var ta = document.createElement("textarea"); ta.value = C.email; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) {} ta.remove(); done(); }
  });

  /* ---- WhatsApp links get a ready-made opener; keep translated texts in sync ---- */
  function sync() {
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
      a.href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(tr("form.wa.hello"));
    });
    document.querySelectorAll(".field-err").forEach(function (x) { x.textContent = tr(x.dataset.k); });
    if (msg.dataset.k && msg.className.indexOf("form-msg ") === 0) msg.textContent = tr(msg.dataset.k);
  }
  window.addEventListener("langchange", sync);
  sync();
})();
