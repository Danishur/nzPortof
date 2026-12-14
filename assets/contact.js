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

  /* ---- send animation stage (envelope closes -> plane flies -> check + confetti) ---- */
  var box = form.closest(".contact-form-box");
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stage = document.createElement("div");
  stage.className = "send-stage"; stage.setAttribute("aria-live", "polite");
  stage.innerHTML =
    '<div class="ss-scene">' +
      '<svg class="ss-trail" viewBox="0 0 240 170" aria-hidden="true"><path d="M120 96 C 165 84, 195 40, 285 -50"/></svg>' +
      '<svg class="ss-env" viewBox="0 0 120 90" aria-hidden="true"><rect class="ss-body" x="6" y="22" width="108" height="62" rx="8"/><path class="ss-fold" d="M6 30 L60 62 L114 30"/><path class="ss-flap" d="M6 22 L60 56 L114 22 Z"/></svg>' +
      '<svg class="ss-plane" viewBox="0 0 64 64" aria-hidden="true"><path d="M3 5 L61 32 L3 59 L16 32 Z"/><path class="fold" d="M16 32 L61 32"/></svg>' +
    '</div><div class="ss-cap"></div>' +
    '<div class="ss-donebox"><svg class="ss-check" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M24 41 L35 52 L57 29"/></svg>' +
    '<h3 class="ss-title"></h3><p class="ss-sub"></p><button type="button" class="btn btn-outline ss-again"></button></div>' +
    '<div class="ss-burst" aria-hidden="true"></div>';
  box.appendChild(stage);
  function stageText() {
    stage.querySelector(".ss-cap").textContent = tr("form.sending");
    stage.querySelector(".ss-title").textContent = tr("form.done.title");
    stage.querySelector(".ss-sub").textContent = tr("form.done.sub");
    stage.querySelector(".ss-again").textContent = tr("form.done.again");
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function stageSet(cls) { box.classList.remove("ss-pack", "ss-fly", "ss-done"); if (cls) { box.classList.add("ss-on", cls); } else box.classList.remove("ss-on"); }
  function burst() {
    var host = stage.querySelector(".ss-burst"), cols = ["#ff6b35", "#00c9e0", "#22c55e", "#fbbf24", "#a78bfa"], h = "";
    for (var i = 0; i < 22; i++) {
      var ang = (Math.PI * 2 * i) / 22 + Math.random() * 0.4, dist = 90 + Math.random() * 110;
      h += '<i style="--x:' + Math.round(Math.cos(ang) * dist) + "px;--y:" + Math.round(Math.sin(ang) * dist - 20) + "px;--rot:" + Math.round(Math.random() * 540) + "deg;--c:" + cols[i % cols.length] + ";--d:" + Math.round(Math.random() * 140) + ";--r:" + (i % 3 ? "50%" : "2px") + '"></i>';
    }
    host.innerHTML = h;
  }
  stage.querySelector(".ss-again").addEventListener("click", function () { stageSet(null); msg.className = "form-msg"; });

  /* ---- submit ---- */
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    fb.hidden = true;
    var bad = validate();
    if (bad) {
      bad.focus();
      box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      return;
    }
    var last = +sessionStorage.getItem("cf.last") || 0;
    if (Date.now() - last < 30000) { showMsg("form.error.wait", "error"); return; }
    var fd = new FormData(form), t0 = Date.now(), ok = false, status = 0;
    setBtn("sending"); stageText();
    if (window.cursorBusy) window.cursorBusy(true);
    if (!still) stageSet("ss-pack");
    try {
      var res = await fetch(C.endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
      status = res.status;
      var j = {};
      try { j = await res.clone().json(); } catch (x) { /* non-JSON reply */ }
      ok = res.ok && j.ok !== false && !j.error;
      if (window.console) console.info("[contact]", ok ? "terkirim ke Formspree" : "ditolak", status, j);
    } catch (err) {
      if (window.console) console.warn("[contact] gagal kirim:", err);
    }
    if (!still) await sleep(Math.max(0, 1150 - (Date.now() - t0)));
    if (window.cursorBusy) window.cursorBusy(false);
    if (ok) {
      sessionStorage.setItem("cf.last", Date.now());
      form.reset(); setBtn("idle"); msg.className = "form-msg";
      if (!still) { stageSet("ss-fly"); window.dispatchEvent(new Event("contact:fly")); await sleep(1050); }
      burst(); stageSet("ss-done"); window.dispatchEvent(new Event("contact:sent"));
      stage.querySelector(".ss-again").focus({ preventScroll: true });
    } else {
      stageSet(null); setBtn("idle");
      if (status === 429) showMsg("form.error.wait", "error");
      else { showMsg("form.error.generic", "error"); showFallback(); }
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
    if (typeof stageText === "function") stageText();
    if (msg.dataset.k && msg.className.indexOf("form-msg ") === 0) msg.textContent = tr(msg.dataset.k);
  }
  window.addEventListener("langchange", sync);
  sync();
})();
