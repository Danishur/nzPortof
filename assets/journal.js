/* Experience page ("journal" layout): grouped rows rendered from data.js + CTA with copy-email and live clock */
(function () {
  "use strict";
  var host = document.getElementById("journal");
  if (!host) return;
  var D = window.PORTFOLIO_DATA || {}, list = D.experience || [], S = D.settings || {};
  var C = Object.assign({ email: "urneizzhe@gmail.com" }, S.contact || {});
  var binders = [];

  function lang() { return localStorage.getItem("lang") || "id"; }
  function tr(k) { try { var d = i18n[lang()] || {}; return d[k] || (i18n.en && i18n.en[k]) || k; } catch (e) { return k; } }
  function tl(v) { if (v == null) return ""; if (typeof v === "string") return v; return v[lang()] || v.en || v.id || Object.values(v).find(Boolean) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function http(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function bind(el, fn) { if (!el) return; el.textContent = fn(); binders.push({ el: el, fn: fn }); }
  window.addEventListener("langchange", function () { binders.forEach(function (b) { if (b.el.isConnected) b.el.textContent = b.fn(); }); });

  function groupOf(e) {
    if (e.group === "work" || e.group === "training") return e.group;
    var t = typeof e.type === "object" && e.type ? (e.type.en || e.type.id || "") : String(e.type || "");
    return /training|volunteer|trainer/i.test(t) ? "training" : "work";
  }
  function row(e, i) {
    var el = document.createElement("article");
    el.className = "jr-row reveal" + (i % 3 ? " reveal-delay-" + (i % 3) : "");
    el.id = "exp-" + e.id;
    var tags = (e.tags || []).map(function (x) { return '<span class="exp-tag">' + esc(x) + "</span>"; }).join("");
    var links = (e.stats || []).filter(function (s) { return http(s.url); }).map(function (s, k) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" data-k="' + k + '">' + (s.icon ? '<i class="' + esc(s.icon) + '"></i>' : "") + "<span></span><b>↗</b></a>";
    }).join("");
    el.innerHTML =
      '<div class="jr-date">' + esc(e.date) + "</div>" +
      '<div class="jr-main"><h3 class="jr-title"></h3>' +
      '<div class="jr-org">' + (e.icon ? '<i class="' + esc(e.icon) + '"></i>' : "") + esc(e.company) + "</div>" +
      '<p class="jr-desc"></p>' + (tags ? '<div class="jr-tags">' + tags + "</div>" : "") + (links ? '<div class="jr-links">' + links + "</div>" : "") + "</div>" +
      '<div class="jr-meta"><span class="jr-chip type"></span></div>';
    bind(el.querySelector(".jr-title"), function () { return tl(e.title); });
    bind(el.querySelector(".jr-desc"), function () { return tl(e.desc); });
    bind(el.querySelector(".jr-chip.type"), function () { return tl(e.type); });
    var meta = el.querySelector(".jr-meta");
    if (e.ongoing) { var lv = document.createElement("span"); lv.className = "jr-chip live"; lv.innerHTML = '<span class="dot-green"></span><span data-i18n="exp.stat.ongoing">Ongoing</span>'; meta.appendChild(lv); }
    var shown = 0;
    (e.stats || []).forEach(function (s) {
      if (http(s.url) || shown >= 2) return;
      var c = document.createElement("span"); c.className = "jr-chip"; meta.appendChild(c); shown++;
      bind(c, function () { return [tl(s.value), tl(s.label)].filter(Boolean).join(" "); });
    });
    var ls = el.querySelectorAll(".jr-links a");
    (e.stats || []).filter(function (s) { return http(s.url); }).forEach(function (s, k) { bind(ls[k].querySelector("span"), function () { return tl(s.label) || tl(s.value); }); });
    return el;
  }

  var groups = { work: [], training: [] };
  list.forEach(function (e) { groups[groupOf(e)].push(e); });
  var n = 0;
  ["work", "training"].forEach(function (g) {
    if (!groups[g].length) return;
    var sec = document.createElement("section"); sec.className = "jr-group";
    sec.innerHTML = '<h2 class="jr-group-h"><span data-i18n="journal.g.' + g + '">' + (g === "work" ? "Work experience" : "IT Training") + '</span><span class="jr-count">' + String(groups[g].length).padStart(2, "0") + "</span></h2>";
    groups[g].forEach(function (e) { sec.appendChild(row(e, n++)); });
    host.appendChild(sec);
  });

  /* CTA: copy email + live clock */
  var copy = document.getElementById("jrCopy");
  if (copy) {
    var em = copy.querySelector(".jr-email"); if (em) em.textContent = C.email;
    copy.addEventListener("click", function () {
      var done = function () {
        var t = document.createElement("div"); t.className = "pal-toast show"; t.textContent = tr("pal.a.copied"); document.body.appendChild(t);
        setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 300); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(C.email).then(done, done);
      else { var ta = document.createElement("textarea"); ta.value = C.email; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) { /* ignore */ } ta.remove(); done(); }
    });
  }
  var clock = document.getElementById("jrClock");
  function tick() {
    if (!clock) return;
    var t = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date());
    clock.textContent = t + " WIB " + tr("journal.clock");
  }
  tick(); setInterval(tick, 20000); window.addEventListener("langchange", tick);
})();
