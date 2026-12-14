/* Command palette (Ctrl/Cmd+K or "/") - sections, projects, experience, countries, actions.
   Everything is built in the browser from window.PORTFOLIO_DATA, so new items added in admin show up automatically. */
(function () {
  "use strict";
  var D = window.PORTFOLIO_DATA || {}, S = D.settings || {};
  var C = Object.assign({ email: "urneizzhe@gmail.com", whatsapp: "6282220833878" }, S.contact || {});
  var onHome = !!document.getElementById("home");
  var root, input, listEl, toastEl, items = [], shown = [], active = 0, lastFocus = null, isMac = /Mac|iPhone|iPad/i.test(navigator.platform || "");

  function lang() { return localStorage.getItem("lang") || "id"; }
  function tr(k) { try { var d = i18n[lang()] || {}; return d[k] || (i18n.en && i18n.en[k]) || k; } catch (e) { return k; } }
  function tl(v) { if (!v) return ""; if (typeof v === "string") return v; return v[lang()] || v.en || v.id || Object.values(v).find(Boolean) || ""; }
  function all(v) { if (!v) return ""; if (typeof v === "string") return v; return Object.values(v).join(" "); }
  function norm(s) { return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function all4(key) { try { return ["id", "en", "ja", "ar"].map(function (l) { return (i18n[l] || {})[key] || ""; }).join(" "); } catch (e) { return ""; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- navigation helpers ---------- */
  function scrollToEl(el) { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" }); }
  function flash(el) { el.classList.remove("flash-hit"); void el.offsetWidth; el.classList.add("flash-hit"); setTimeout(function () { el.classList.remove("flash-hit"); }, 1800); }
  function goSection(id) {
    var el = onHome && document.getElementById(id);
    if (el) { scrollToEl(el); try { history.replaceState(null, "", "#" + id); } catch (e) { /* ignore */ } if (id === "terminal" && matchMedia("(hover: hover)").matches) setTimeout(function () { var ti = document.getElementById("termInput"); if (ti) ti.focus({ preventScroll: true }); }, 700); } else location.href = "index.html#" + id;
  }
  function jump(domId, page) {
    var el = document.getElementById(domId);
    if (el) { scrollToEl(el); setTimeout(function () { flash(el); }, 500); } else location.href = page + "#" + domId;
  }
  function goCountry(i) {
    if (!onHome) { location.href = "index.html?c=" + i + "#travel"; return; }
    var sec = document.getElementById("travel"); if (!sec) return;
    scrollToEl(sec);
    setTimeout(function () { var chip = sec.querySelector('.travel-chip[data-i="' + i + '"]'); if (chip) chip.click(); }, 650);
  }
  function link(label) {
    var ls = (D.cv && D.cv.profile && D.cv.profile.links) || [];
    for (var i = 0; i < ls.length; i++) if (new RegExp(label, "i").test(ls[i].url || "")) return ls[i].url;
    return label === "github" ? "https://github.com/Danishur" : "https://www.instagram.com/ur.neizzhe/";
  }

  /* ---------- items ---------- */
  function build() {
    items = [];
    function add(group, label, extra, icon, run, o) {
      o = o || {};
      items.push({ group: group, label: label, labelN: norm(label), hay: norm(label + " " + (extra || "") + " " + (o.key ? all4(o.key) : "")), icon: icon, run: run, sub: o.sub || "", def: !!o.def });
    }
    var gN = tr("pal.g.nav");
    [["home", "nav.home", "fa-house"], ["about", "nav.about", "fa-user"], ["skills", "nav.skills", "fa-code"], ["terminal", "section.term.title", "fa-terminal"], ["projects", "nav.projects", "fa-folder-open"],
     ["experience", "nav.experience", "fa-briefcase"], ["travel", "section.travel.title", "fa-earth-asia"], ["contact", "nav.contact", "fa-envelope"]].forEach(function (n) {
      add("nav", tr(n[1]), n[0] + " section bagian halaman", n[2], function () { goSection(n[0]); }, { def: true, key: n[1] });
    });
    add("nav", tr("projects.more"), "all projects semua project halaman", "fa-layer-group", function () { location.href = "projects.html"; }, { key: "projects.more" });
    add("nav", tr("exp.more"), "all experience semua pengalaman halaman", "fa-layer-group", function () { location.href = "experience.html"; }, { key: "exp.more" });

    (D.projects || []).forEach(function (p) {
      add("projects", tl(p.title), [all(p.title), all(p.desc), (p.tags || []).join(" "), p.category, p.badge && p.badge.label].join(" "), "fa-folder-open",
        function () { jump("proj-" + p.id, "projects.html"); }, { sub: (p.tags || []).slice(0, 2).join(" · ") });
    });
    (D.experience || []).forEach(function (e) {
      add("experience", tl(e.title), [all(e.title), e.company, e.date, all(e.desc), (e.tags || []).join(" "), all(e.type)].join(" "), "fa-briefcase",
        function () { jump("exp-" + e.id, "experience.html"); }, { sub: e.company });
    });
    (D.travel || []).forEach(function (c, i) {
      add("travel", c.title, [c.year, all(c.story), c.tag].join(" ") + " negara country", "fa-location-dot", function () { goCountry(i); }, { sub: c.year || "" });
    });

    add("actions", tr("pal.a.cv"), "cv resume curriculum vitae riwayat", "fa-file-lines", function () { if (window.openCVModal) window.openCVModal(); else location.href = "index.html?cv=1"; }, { def: true, key: "pal.a.cv" });
    add("actions", tr("cv.download"), "download unduh cv pdf resume curriculum", "fa-download", function () { if (window.downloadCV) window.downloadCV(); }, { def: true, key: "cv.download" });
    add("actions", tr("pal.a.theme"), "theme tema dark light gelap terang mode", "fa-circle-half-stroke", function () { var b = document.getElementById("themeBtn"); if (b) b.click(); }, { def: true, key: "pal.a.theme" });
    [["id", "🇮🇩", "Indonesia"], ["en", "🇬🇧", "English"], ["ja", "🇯🇵", "日本語"], ["ar", "🇸🇦", "العربية"]].forEach(function (l) {
      add("actions", tr("pal.a.lang") + ": " + l[2], "language bahasa " + l[2], "fa-language", function () { if (window.setLanguage) window.setLanguage(l[0]); }, { sub: l[1] });
    });
    add("actions", tr("pal.a.sound"), "sound suara audio bunyi mute", "fa-volume-high", function () { if (window.siteSound) window.siteSound.toggle(); }, { key: "pal.a.sound" });
    add("actions", tr("pal.a.cursor"), "cursor kursor mouse roket rocket pointer", "fa-rocket", function () { if (window.siteCursor) toast("Cursor: " + window.siteCursor.next()); else toast("Cursor: desktop only"); }, { key: "pal.a.cursor" });
    add("actions", tr("pal.a.copy"), "email copy salin " + C.email, "fa-copy", copyEmail, { sub: C.email, def: true, key: "pal.a.copy" });
    add("actions", tr("pal.a.contact"), "contact kontak pesan message form hubungi", "fa-paper-plane", function () { goSection("contact"); }, { def: true, key: "pal.a.contact" });
    add("actions", tr("pal.a.github"), "github code repo", "fab fa-github", function () { window.open(link("github"), "_blank", "noopener"); });
    add("actions", tr("pal.a.instagram"), "instagram ig social", "fab fa-instagram", function () { window.open(link("instagram"), "_blank", "noopener"); });
    add("actions", tr("pal.a.whatsapp"), "whatsapp wa chat", "fab fa-whatsapp", function () { window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(tr("form.wa.hello")), "_blank", "noopener"); });
    items.forEach(function (it, i) { it.id = i; });
    return gN;
  }
  function copyEmail() {
    var done = function () { toast(tr("pal.a.copied")); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(C.email).then(done, done);
    else { var ta = document.createElement("textarea"); ta.value = C.email; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) { /* ignore */ } ta.remove(); done(); }
  }
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "pal-toast"; document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove("show"); }, 2000);
  }

  /* ---------- search ---------- */
  /* exact substring wins; fuzzy ("flt" -> "flutter") must start at the beginning of a word and stay compact */
  function score(q, text) {
    var i = text.indexOf(q);
    if (i >= 0) return 100 - Math.min(i, 60) * 0.5 + (i === 0 ? 30 : 0) + (i > 0 && text.charAt(i - 1) === " " ? 15 : 0);
    if (q.length < 3) return 0;
    var best = 0;
    for (var s = 0; s < text.length; s++) {
      if (text.charAt(s) !== q.charAt(0) || (s > 0 && /[a-z0-9]/.test(text.charAt(s - 1)))) continue;
      var qi = 0, last = s;
      for (var k = s; k < text.length && qi < q.length; k++) if (text.charAt(k) === q.charAt(qi)) { last = k; qi++; }
      if (qi === q.length && last - s + 1 <= q.length + 2) best = Math.max(best, 25 - (last - s + 1 - q.length));
    }
    return best;
  }
  var GROUPS = ["nav", "projects", "experience", "travel", "actions"];
  function search(q) {
    var toks = norm(q).trim().split(/\s+/).filter(Boolean), out = [];
    items.forEach(function (it) {
      if (!toks.length) { if (it.def) out.push({ it: it, s: 1 }); return; }
      var total = 0;
      for (var i = 0; i < toks.length; i++) { var s = Math.max(score(toks[i], it.labelN) * 1.5, score(toks[i], it.hay)); if (!s) return; total += s; }
      out.push({ it: it, s: total });
    });
    var res = [];
    GROUPS.forEach(function (g) {
      out.filter(function (x) { return x.it.group === g; }).sort(function (a, b) { return b.s - a.s || a.it.id - b.it.id; }).slice(0, toks.length ? 12 : 20).forEach(function (x) { res.push(x.it); });
    });
    return toks.length ? res.slice(0, 40) : res;
  }

  /* ---------- render ---------- */
  function render() {
    shown = search(input.value);
    if (active >= shown.length) active = 0;
    if (!shown.length) { listEl.innerHTML = '<div class="pal-empty">' + esc(tr("pal.empty")) + " “" + esc(input.value.trim()) + "”</div>"; return; }
    var h = "", g = "";
    shown.forEach(function (it, i) {
      if (it.group !== g) { g = it.group; h += '<div class="pal-group">' + esc(tr("pal.g." + g)) + "</div>"; }
      h += '<div class="pal-row' + (i === active ? " on" : "") + '" role="option" id="palopt-' + i + '" data-i="' + i + '" aria-selected="' + (i === active) + '">' +
        '<span class="pal-ic"><i class="' + (it.icon.indexOf("fab") === 0 ? "" : "fas ") + esc(it.icon) + '"></i></span><span class="pal-label">' + esc(it.label) + "</span>" +
        (it.sub ? '<span class="pal-sub">' + esc(it.sub) + "</span>" : "") + '<span class="pal-go">↵</span></div>';
    });
    listEl.innerHTML = h;
  }
  function setActive(i, scramble) {
    if (!shown.length) return;
    i = (i + shown.length) % shown.length;
    var old = listEl.querySelector(".pal-row.on"); if (old) { old.classList.remove("on"); old.setAttribute("aria-selected", "false"); }
    active = i;
    var row = listEl.querySelector('.pal-row[data-i="' + i + '"]');
    if (!row) return;
    row.classList.add("on"); row.setAttribute("aria-selected", "true"); input.setAttribute("aria-activedescendant", row.id);
    row.scrollIntoView({ block: "nearest" });
    if (scramble && window.codeScramble) window.codeScramble(row.querySelector(".pal-label"));
  }
  function run(i) {
    var it = shown[i]; if (!it) return;
    close(true);
    setTimeout(function () { it.run(); }, 60);
  }

  /* ---------- open / close ---------- */
  function ensure() {
    if (root) return;
    root = document.createElement("div");
    root.className = "pal"; root.id = "palette"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Command palette");
    root.innerHTML = '<div class="pal-box"><div class="pal-input"><i class="fas fa-search"></i><input id="palInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="palList" />' +
      '<kbd>Esc</kbd></div><div class="pal-list" id="palList" role="listbox"></div><div class="pal-foot"></div></div>';
    document.body.appendChild(root);
    input = root.querySelector("#palInput"); listEl = root.querySelector("#palList");
    root.addEventListener("mousedown", function (e) { if (e.target === root) close(); });
    listEl.addEventListener("click", function (e) { var r = e.target.closest(".pal-row"); if (r) run(+r.dataset.i); });
    listEl.addEventListener("mousemove", function (e) { var r = e.target.closest(".pal-row"); if (r && +r.dataset.i !== active) setActive(+r.dataset.i, true); });
    input.addEventListener("input", function () { active = 0; render(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1, true); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1, true); }
      else if (e.key === "Enter") { e.preventDefault(); run(active); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") e.preventDefault();
    });
  }
  function open() {
    if (document.querySelector(".cvx.open")) return;
    ensure(); build();
    input.placeholder = tr("pal.placeholder"); root.querySelector(".pal-foot").textContent = tr("pal.hint");
    input.value = ""; active = 0; render();
    lastFocus = document.activeElement; root.classList.add("open"); document.body.style.overflow = "hidden";
    setTimeout(function () { input.focus(); }, 20);
  }
  function close(keepFocus) {
    if (!root || !root.classList.contains("open")) return;
    root.classList.remove("open"); document.body.style.overflow = "";
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.openPalette = open; window.closePalette = close;

  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === "k") { e.preventDefault(); if (root && root.classList.contains("open")) close(); else open(); return; }
    if (k === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      e.preventDefault(); open();
    } else if (k === "escape" && root && root.classList.contains("open")) close();
  });

  /* ---------- launchers: navbar hint (desktop) + floating button (touch / small screens) ---------- */
  function launchers() {
    var nc = document.querySelector(".nav-controls");
    if (nc && !document.getElementById("palTrigger")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "palTrigger"; b.className = "pal-trigger";
      b.innerHTML = '<i class="fas fa-search"></i><span>' + (isMac ? "⌘K" : "Ctrl K") + "</span>";
      b.addEventListener("click", open); nc.insertBefore(b, nc.firstChild);
    }
    if (!document.getElementById("palFab")) {
      var f = document.createElement("button");
      f.type = "button"; f.id = "palFab"; f.className = "pal-fab"; f.innerHTML = '<i class="fas fa-search"></i>';
      f.addEventListener("click", open); document.body.appendChild(f);
    }
    var label = tr("pal.open");
    [document.getElementById("palTrigger"), document.getElementById("palFab")].forEach(function (x) { if (x) x.setAttribute("aria-label", label); });
  }
  launchers();
  window.addEventListener("langchange", function () {
    launchers();
    if (root && root.classList.contains("open")) { var q = input.value; build(); input.placeholder = tr("pal.placeholder"); root.querySelector(".pal-foot").textContent = tr("pal.hint"); input.value = q; render(); }
  });

  /* ---------- deep links: #proj-x / #exp-x flash, ?c=<country> opens the globe ---------- */
  function deepLinks() {
    var h = location.hash.replace("#", ""), el = h && document.getElementById(h);
    if (el && /^(proj|exp)-/.test(h)) setTimeout(function () { scrollToEl(el); setTimeout(function () { flash(el); }, 500); }, 450);
    var m = /[?&]c=(\d+)/.exec(location.search);
    if (m && onHome) setTimeout(function () { goCountry(+m[1]); }, 1300);
  }
  if (document.readyState === "complete") deepLinks(); else window.addEventListener("load", deepLinks);
})();
