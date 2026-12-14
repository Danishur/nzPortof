/* Interactive terminal: commands read from window.PORTFOLIO_DATA (edit via admin.html), so it stays in sync with the site */
(function () {
  "use strict";
  var sec = document.getElementById("terminal");
  if (!sec) return;
  var D = window.PORTFOLIO_DATA || {}, CV = D.cv || {}, P = CV.profile || {}, S = D.settings || {};
  var C = Object.assign({ email: "urneizzhe@gmail.com", whatsapp: "6282220833878" }, S.contact || {});
  var outEl = sec.querySelector("#termOut"), input = sec.querySelector("#termInput"), chipsEl = sec.querySelector("#termChips"), win = sec.querySelector("#termWin");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hist = [], hpos = 0, chain = Promise.resolve(), intro = false;

  function lang() { return localStorage.getItem("lang") || "id"; }
  function tr(k) { try { var d = i18n[lang()] || {}; return d[k] || (i18n.en && i18n.en[k]) || k; } catch (e) { return k; } }
  function tl(v) { if (v == null) return ""; if (typeof v === "string") return v; return v[lang()] || v.en || v.id || Object.values(v).find(Boolean) || ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function http(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function K(t) { return '<span class="t-k">' + esc(t) + "</span>"; }
  function DIM(t) { return '<span class="t-dim">' + esc(t) + "</span>"; }
  function OK(t) { return '<span class="t-ok">' + esc(t) + "</span>"; }
  function ER(t) { return '<span class="t-err">' + esc(t) + "</span>"; }
  function A(h, l) { return '<a href="' + esc(h) + '" target="_blank" rel="noopener">' + esc(l || h.replace(/^https?:\/\/(www\.)?/, "")) + "</a>"; }
  function pad(s, n) { s = String(s); while (s.length < n) s += " "; return s; }
  function link(re, dflt) { var ls = P.links || []; for (var i = 0; i < ls.length; i++) if (re.test(ls[i].url || "")) return ls[i].url; return dflt; }

  /* ---------- output ---------- */
  function line(html, cls) {
    var d = document.createElement("div"); d.className = "t-line" + (cls ? " " + cls : ""); d.innerHTML = html; outEl.appendChild(d); outEl.scrollTop = outEl.scrollHeight; return d;
  }
  function printNow(lines) {
    return new Promise(function (res) {
      var i = 0;
      (function next() { if (i >= lines.length) return res(); line(lines[i++]); if (reduce) next(); else setTimeout(next, 24); })();
    });
  }
  function print(lines) { chain = chain.then(function () { return printNow(lines); }); return chain; }
  function prompt() { return '<span class="t-p">visitor@nishas</span><span class="t-d">:~$</span> '; }

  /* ---------- commands ---------- */
  function section(id) {
    var el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: "smooth" });
    return !!el;
  }
  function pick(list, q) {
    q = String(q || "").toLowerCase(); if (!q) return -1;
    if (/^\d+$/.test(q)) return +q - 1 < list.length ? +q - 1 : -1;
    for (var i = 0; i < list.length; i++) if ((tl(list[i].title) + " " + (list[i].title && list[i].title.en || "")).toLowerCase().indexOf(q) >= 0) return i;
    return -1;
  }
  var CMDS = {
    help: { d: "term.d.help", run: function () {
      var out = [K(tr("term.help.title"))];
      Object.keys(CMDS).forEach(function (n) { if (!CMDS[n].hidden) out.push("  " + K(pad(n, 12)) + DIM(tr(CMDS[n].d))); });
      out.push("", DIM(tr("term.tip"))); return out; } },
    about: { d: "term.d.about", run: function () {
      var t = CV.summary || "Software developer."; return [K(P.name || "Danish Ubaidillah Ramadhan") + (P.headline ? DIM(" — " + P.headline) : ""), "", esc(t)]; } },
    whoami: { d: "term.d.whoami", run: function () {
      return [K(P.name || "Danish Ubaidillah Ramadhan"), esc(P.headline || "Software Developer"), P.location ? DIM(P.location) : ""]; } },
    skills: { d: "term.d.skills", run: function () {
      var out = [K("technical") + "  " + esc((CV.skills || []).join(" · "))];
      if ((CV.softSkills || []).length) out.push(K("soft     ") + "  " + esc(CV.softSkills.join(" · "))); return out; } },
    projects: { d: "term.d.projects", run: function (a) {
      var list = D.projects || [];
      if (a[0]) {
        var i = pick(list, a.join(" ")); if (i < 0) return [ER("projects: " + esc(a.join(" ")) + " — " + tr("term.unknown"))];
        var p = list[i], out = [K(tl(p.title)), esc(tl(p.desc)), K("tags  ") + esc((p.tags || []).join(", "))];
        if (http(p.demo)) out.push(K("web   ") + A(p.demo)); if (http(p.github)) out.push(K("repo  ") + A(p.github)); return out;
      }
      var o = list.map(function (p, i) { return "  " + DIM(pad(String(i + 1).padStart(2, "0"), 4)) + K(pad(tl(p.title), 30).slice(0, 44)) + DIM((p.tags || []).slice(0, 3).join(", ")); });
      o.push("", DIM("projects <n | name>")); return o; } },
    experience: { d: "term.d.experience", run: function () {
      return (D.experience || []).map(function (e, i) { return "  " + DIM(pad(String(i + 1).padStart(2, "0"), 4)) + DIM(pad(e.date || "", 24)) + K(tl(e.title)) + DIM(" @ " + (e.company || "")) + (e.ongoing ? OK("  ● now") : ""); }); } },
    countries: { d: "term.d.countries", run: function () {
      var l = (D.travel || []).map(function (c) { return c.title; });
      if (window.siteEggs && window.siteEggs.countries) setTimeout(window.siteEggs.countries, 800);
      return [K(String(l.length)) + " " + DIM(tr("travel.countries")), esc(l.join(", "))]; } },
    contact: { d: "term.d.contact", run: function () {
      var gh = link(/github/i, "https://github.com/Danishur"), ig = link(/instagram/i, "https://www.instagram.com/ur.neizzhe/");
      return [K("email    ") + '<a href="mailto:' + esc(C.email) + '">' + esc(C.email) + "</a>", K("github   ") + A(gh), K("instagram") + " " + A(ig), K("whatsapp ") + A("https://wa.me/" + C.whatsapp, "+" + C.whatsapp), "", DIM("open contact → " + tr("pal.a.contact"))]; } },
    cv: { d: "term.d.cv", run: function () { if (window.downloadCV) window.downloadCV(); return [OK("✓ ") + esc(tr("cv.dl.started"))]; } },
    open: { d: "term.d.open", run: function (a) {
      var map = { home: "home", about: "about", skills: "skills", projects: "projects", experience: "experience", travel: "travel", world: "travel", map: "travel", contact: "contact", terminal: "terminal" };
      var id = map[(a[0] || "").toLowerCase()];
      if (!id) return [ER("open: ") + esc(a[0] || "?") + DIM("  (" + Object.keys(map).join(" | ") + ")")];
      section(id); return [OK("→ ") + esc(id)]; } },
    theme: { d: "term.d.theme", run: function (a) {
      var cur = document.documentElement.getAttribute("data-theme") || "light", want = (a[0] || "").toLowerCase();
      if ((want === "dark" || want === "light") && want === cur) return [DIM("theme: already " + cur)];
      var b = document.getElementById("themeBtn"); if (b) b.click(); return [OK("✓ ") + "theme → " + esc(document.documentElement.getAttribute("data-theme") || "")]; } },
    lang: { d: "term.d.lang", run: function (a) {
      var l = (a[0] || "").toLowerCase(); if (["id", "en", "ja", "ar"].indexOf(l) < 0) return [ER("lang: ") + DIM("id | en | ja | ar")];
      if (window.setLanguage) window.setLanguage(l); return [OK("✓ ") + "language → " + esc(l)]; } },
    sound: { d: "term.d.sound", run: function (a) {
      var s = window.siteSound; if (!s) return [ER("sound: n/a")];
      var want = (a[0] || "").toLowerCase();
      if (want === "on" && !s.isOn()) s.toggle(); else if (want === "off" && s.isOn()) s.toggle(); else if (want !== "on" && want !== "off") s.toggle();
      return [OK("✓ ") + "sound → " + (s.isOn() ? "on" : "off")]; } },
    date: { d: "term.d.date", run: function () {
      var loc = { id: "id-ID", en: "en-GB", ja: "ja-JP", ar: "ar" }[lang()] || "en-GB";
      return [esc(new Date().toLocaleString(loc, { timeZone: "Asia/Jakarta", dateStyle: "full", timeStyle: "medium" })) + " WIB"]; } },
    cursor: { d: "term.d.cursor", run: function (a) {
      var c = window.siteCursor; if (!c) return [DIM("cursor: desktop only (mouse)")];
      var want = (a[0] || "").toLowerCase(), list = c.list();
      if (!want) return [K("cursor") + " " + esc(c.get()) + DIM("   (" + list.join(" | ") + ")")];
      if (!c.set(want)) return [ER("cursor: ") + DIM(list.join(" | "))];
      return [OK("✓ ") + "cursor → " + esc(want)]; } },
    ls: { d: "term.d.ls", run: function () { return [K("about  skills  projects/  experience/  countries  contact  ") + DIM("cv.pdf")]; } },
    clear: { d: "term.d.clear", run: function () { outEl.innerHTML = ""; return null; } },
    sudo: { hidden: true, run: function (a) {
      if ((a.join(" ")).toLowerCase().replace(/[\s_-]/g, "") === "hireme") {
        if (window.siteEggs) setTimeout(window.siteEggs.hireme, 900);
        return [DIM("[sudo] password for recruiter: ") + "********", OK("Access granted.") + " Opening contact…"];
      }
      return [ER("visitor is not in the sudoers file. This incident will be reported. 😅")]; } }
  };
  [["flutter", "flutter"], ["laravel", "laravel"], ["dart", "dart"], ["hireme", "hireme"], ["konami", "konami"], ["matrix", "konami"], ["rainbow", "rainbow"]].forEach(function (x) {
    CMDS[x[0]] = { hidden: true, run: function () {
      if (!window.siteEggs) return [ER("n/a")];
      setTimeout(window.siteEggs[x[1]], 250); return [DIM("▶ ") + esc(x[0]) + ".exe"]; } };
  });

  function dist(a, b) {
    var m = [], i, j; for (i = 0; i <= a.length; i++) m[i] = [i]; for (j = 0; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function suggest(name) {
    var best = null, bd = 99;
    Object.keys(CMDS).forEach(function (n) { if (CMDS[n].hidden) return; var d = n.indexOf(name) === 0 ? 0 : dist(name, n); if (d < bd) { bd = d; best = n; } });
    return bd <= 2 ? best : null;
  }
  function exec(raw) {
    var cmd = String(raw || "").trim();
    chain = chain.then(function () { line(prompt() + esc(cmd)); });
    if (!cmd) return;
    if (hist[hist.length - 1] !== cmd) hist.push(cmd); hpos = hist.length;
    var parts = cmd.split(/\s+/), name = parts[0].toLowerCase(), c = CMDS[name];
    if (!c) {
      var s = suggest(name), out = [ER(esc(name) + ": " + tr("term.unknown"))];
      if (s) out.push(DIM(tr("term.didyou") + " ") + K(s) + DIM("?")); else out.push(DIM("help"));
      print(out); return;
    }
    chain = chain.then(function () { var r = c.run(parts.slice(1)); if (r) return printNow(r); });
  }

  /* ---------- input ---------- */
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); var v = input.value; input.value = ""; exec(v); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hist.length) { hpos = Math.max(0, hpos - 1); input.value = hist[hpos] || ""; } }
    else if (e.key === "ArrowDown") { e.preventDefault(); hpos = Math.min(hist.length, hpos + 1); input.value = hist[hpos] || ""; }
    else if (e.key === "Tab") {
      e.preventDefault(); var t = input.value.trim().toLowerCase(); if (!t || t.indexOf(" ") >= 0) return;
      var m = Object.keys(CMDS).filter(function (n) { return !CMDS[n].hidden && n.indexOf(t) === 0; });
      if (m.length === 1) input.value = m[0] + " "; else if (m.length > 1) chain = chain.then(function () { line(DIM(m.join("   "))); });
    } else if (e.key.toLowerCase() === "l" && e.ctrlKey) { e.preventDefault(); outEl.innerHTML = ""; }
  });
  win.addEventListener("mousedown", function (e) { if (e.target.closest("a, button")) return; setTimeout(function () { input.focus({ preventScroll: true }); }, 0); });
  ["help", "about", "skills", "projects", "experience", "countries", "contact", "cv", "clear"].forEach(function (n) {
    var b = document.createElement("button"); b.type = "button"; b.className = "term-chip"; b.textContent = n;
    b.addEventListener("click", function () { exec(n); }); chipsEl.appendChild(b);
  });
  input.placeholder = tr("term.pl");
  window.addEventListener("langchange", function () { input.placeholder = tr("term.pl"); });

  /* shortcut: ` jumps to the terminal (desktop) */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "`" || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, n = t && t.tagName; if (n === "INPUT" || n === "TEXTAREA" || n === "SELECT" || (t && t.isContentEditable)) return;
    e.preventDefault(); section("terminal"); setTimeout(function () { input.focus({ preventScroll: true }); }, 600);
  });

  /* first time the terminal is on screen: welcome + auto-typed "help" */
  new IntersectionObserver(function (es, ob) {
    if (!es[0].isIntersecting || intro) return; intro = true; ob.disconnect();
    chain = chain.then(function () { line(DIM(tr("term.welcome"))); });
    if (reduce) { exec("help"); return; }
    var s = "help", i = 0;
    setTimeout(function typeIt() { if (input.value && i === 0) return; if (i < s.length) { input.value = s.slice(0, ++i); setTimeout(typeIt, 120); } else setTimeout(function () { input.value = ""; exec("help"); }, 350); }, 700);
  }, { threshold: 0.45 }).observe(win);
})();
