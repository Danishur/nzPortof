/* Custom cursor (desktop / mouse only). Skins: orbit (default), neon, blob, sparkle, label, terminal, ring, crosshair, dot, default.
   Change with the terminal command `cursor <name>` or from Ctrl+K. Classic skins (orbit/ring/crosshair/dot) have hover, click-burst, loading ring and comet trail. */
(function () {
  "use strict";
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  var SKINS = {
    orbit: { ox: 20, oy: 20, trail: true, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><defs><radialGradient id="rkcore" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffb594"/><stop offset="1" stop-color="#ff6b35"/></radialGradient></defs>' +
      '<circle cx="20" cy="20" r="5.4" fill="url(#rkcore)" stroke="rgba(27,31,38,.5)" stroke-width="1"/></svg>' },
    ring: { ox: 20, oy: 20, trail: false, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><defs><linearGradient id="rkrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b35"/><stop offset="1" stop-color="#00c9e0"/></linearGradient></defs>' +
      '<g class="rk-ring-spin"><circle cx="20" cy="20" r="12.5" fill="none" stroke="url(#rkrg)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="46 32"/></g><circle cx="20" cy="20" r="2.8" fill="#ff6b35"/></svg>' },
    crosshair: { ox: 20, oy: 20, trail: false, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="11" fill="none" stroke="#ff6b35" stroke-width="1.6" stroke-dasharray="3.5 4"/>' +
      '<path d="M20 3v9M20 28v9M3 20h9M28 20h9" stroke="#00c9e0" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="20" r="1.8" fill="#fff" stroke="#1b1f26" stroke-width=".8"/></svg>' },
    dot: { ox: 20, oy: 20, trail: false, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="9.5" fill="none" stroke="rgba(255,107,53,.5)" stroke-width="1.6"/><circle cx="20" cy="20" r="4.6" fill="#ff6b35" stroke="#fff" stroke-width="1.2"/></svg>' },
  };
  var KEY = "cursor2", skin = localStorage.getItem(KEY) || "orbit";
  var MODNAMES = ["neon", "blob", "sparkle", "label", "terminal"];
  if (skin !== "default" && !SKINS[skin] && MODNAMES.indexOf(skin) < 0) skin = "orbit";

  var el = document.createElement("div");
  el.id = "rkt"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<div class="rk-sys"><div class="rk-sc"><div class="rk-aura"></div><div class="rk-ring r1"></div><div class="rk-ring r2"></div><div class="rk-ring r3"></div>' +
    '<div class="rk-pl" style="--T:17s;--r:42px;--d:0s"><i style="--c:#00c9e0;--s:6px"></i></div><div class="rk-pl" style="--T:26s;--r:62px;--d:-9s"><i style="--c:#ff6b35;--s:7px"></i></div>' +
    '<div class="rk-pl" style="--T:36s;--r:62px;--d:-24s"><i style="--c:#f472b6;--s:5px"></i></div><div class="rk-pl" style="--T:21s;--r:32px;--d:-6s"><i style="--c:#a78bfa;--s:4px"></i></div>' +
    '<div class="rk-pl" style="--T:30s;--r:42px;--d:-20s"><i style="--c:#ffffff;--s:4px"></i></div></div></div>' + '<div class="rk-body"></div><svg class="rk-load" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" stroke="#ff6b35" stroke-dasharray="40 92"/><circle cx="24" cy="24" r="21" stroke="#00c9e0" stroke-dasharray="26 106" stroke-dashoffset="-66"/></svg>';
  document.body.appendChild(el);
  var body = el.querySelector(".rk-body"), sys = el.querySelector(".rk-sys");
  var cv = document.createElement("canvas"); cv.id = "rk-trail"; document.body.appendChild(cv);
  var cx = cv.getContext("2d"), pts = [], trailing = false, X = -100, Y = -100, ox = 32, oy = 8, raf = 0;
  function sizeCv() { cv.width = innerWidth; cv.height = innerHeight; }
  sizeCv(); addEventListener("resize", sizeCv);

  var off = null;
  function apply() {
    if (off) { off(); off = null; }
    var s = SKINS[skin], m = MODS[skin];
    root.classList.toggle("rkt-on", !!(s || m) && skin !== "sparkle");
    el.style.display = s ? "" : "none"; cv.style.display = s ? "" : "none";
    if (m) off = m();
    if (!s) return;
    body.innerHTML = s.svg; ox = s.ox; oy = s.oy;
    body.style.transformOrigin = ox + "px " + oy + "px";
    el.dataset.skin = skin; place();
  }
  /* orbit system floats behind the core (time-based easing, so it feels the same on 60/144 Hz) */
  var lag = { x: -100, y: -100 }, lagRaf = 0, lagPrev = 0;
  function lagLoop(now) {
    var dt = lagPrev ? Math.min(50, now - lagPrev) : 16; lagPrev = now;
    var k = 1 - Math.pow(1 - 0.13, dt / 16.67);
    lag.x += (X - lag.x) * k; lag.y += (Y - lag.y) * k;
    sys.style.transform = "translate(" + (lag.x - X).toFixed(2) + "px," + (lag.y - Y).toFixed(2) + "px)";
    if (Math.abs(X - lag.x) < 0.12 && Math.abs(Y - lag.y) < 0.12) { sys.style.transform = "translate(0,0)"; lagRaf = 0; lagPrev = 0; return; }
    lagRaf = requestAnimationFrame(lagLoop);
  }
  function place() { el.style.transform = "translate3d(" + (X - ox) + "px," + (Y - oy) + "px,0)"; }

  /* ---- comet trail ---- */
  var TRAIL_MS = 320;
  function drawTrail(now) {
    cx.clearRect(0, 0, cv.width, cv.height);
    pts = pts.filter(function (p) { return now - p.t < TRAIL_MS; });
    if (pts.length < 2) { trailing = false; return; }
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], k = 1 - (now - b.t) / TRAIL_MS, m = i / pts.length;
      cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y);
      cx.strokeStyle = "rgba(" + Math.round(255 - 255 * (1 - m)) + "," + Math.round(107 + 94 * (1 - m)) + "," + Math.round(53 + 171 * (1 - m)) + "," + (k * 0.85).toFixed(3) + ")";
      cx.lineWidth = 1 + 5 * k * m; cx.lineCap = "round"; cx.stroke();
    }
    raf = requestAnimationFrame(drawTrail);
  }

  /* ---- click burst ---- */
  function burst(x, y) {
    var b = document.createElement("div"); b.className = "rk-burst"; b.style.left = x + "px"; b.style.top = y + "px";
    var h = "<b></b>";
    if (!reduce) for (var i = 0; i < 12; i++) h += '<i style="--a:' + (i * 30) + "deg;--c1:" + (i % 2 ? "#00c9e0" : "#ff6b35") + '"></i>';
    b.innerHTML = h; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 700);
  }

  /* ---- module skins (from the demo): own elements, eased followers, time-based ---- */
  var hoverEl = null;
  function tr(k) { try { var d = i18n[localStorage.getItem("lang") || "id"] || {}; return d[k] || (i18n.en && i18n.en[k]) || k; } catch (e) { return k; } }
  function mkNode(cls) { var n = document.createElement("div"); n.className = "rkm " + cls; document.body.appendChild(n); return n; }
  function follower(node, easeK, onFrame) {
    var px = X, py = Y, prev = 0, last = "", raf = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      var dt = prev ? Math.min(50, now - prev) : 16; prev = now;
      var k = easeK >= 1 ? 1 : 1 - Math.pow(1 - easeK, dt / 16.67);
      px += (X - px) * k; py += (Y - py) * k;
      var t = "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) translate(-50%,-50%)";
      if (t !== last) { node.style.transform = t; last = t; }
      if (onFrame) onFrame();
    }
    raf = requestAnimationFrame(loop);
    return function () { cancelAnimationFrame(raf); };
  }
  function hoverToggle(node) { var lastH = null; return function () { var h = !!hoverEl; if (h !== lastH) { lastH = h; node.classList.toggle("on", h); } }; }
  function mountNeon() {
    var d = mkNode("rkm-dot"), r = mkNode("rkm-ring"), a = follower(d, 1), b = follower(r, 0.15, hoverToggle(r));
    return function () { a(); b(); d.remove(); r.remove(); };
  }
  function mountBlob() {
    var b = mkNode("rkm-blob"), t = follower(b, 0.18, hoverToggle(b));
    return function () { t(); b.remove(); };
  }
  function labelFor(h) {
    if (!h) return "";
    if (h.dataset && h.dataset.cursor) return h.dataset.cursor;
    if (h.matches(".project-card, .jr-row")) return tr("cur.view");
    if (h.matches(".travel-chip, .filter-btn, .term-chip, .pal-row, select")) return tr("cur.pick");
    if (h.matches('a[href^="http"]')) return tr("cur.open");
    return tr("cur.click");
  }
  function mountLabel() {
    var p = mkNode("rkm-pill"), lastH = null;
    var t = follower(p, 0.2, function () {
      if (hoverEl !== lastH) { lastH = hoverEl; p.classList.toggle("on", !!hoverEl); p.textContent = labelFor(hoverEl); }
    });
    return function () { t(); p.remove(); };
  }
  function mountTerminal() {
    var c = mkNode("rkm-term"), t = follower(c, 0.5, hoverToggle(c));
    return function () { t(); c.remove(); };
  }
  function mountSparkle() {
    if (reduce) return function () {};
    var cvs = document.createElement("canvas"); cvs.className = "rkm-cv"; document.body.appendChild(cvs);
    var g = cvs.getContext("2d"), P = [], cols = ["#ff6b35", "#ff8a3d", "#00c9e0", "#ffffff"], raf = 0, prev = 0;
    function fit() { cvs.width = innerWidth; cvs.height = innerHeight; }
    fit();
    function loop(now) {
      var dt = prev ? Math.min(50, now - prev) : 16; prev = now; var f = dt / 16.67;
      g.clearRect(0, 0, cvs.width, cvs.height);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.x += p.vx * f; p.y += p.vy * f; p.l -= 0.025 * f;
        if (p.l <= 0) { P.splice(i, 1); continue; }
        g.globalAlpha = p.l; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s * p.l, 0, 7); g.fill();
      }
      if (P.length) raf = requestAnimationFrame(loop); else { raf = 0; prev = 0; }
    }
    function mv(e) {
      if (e.pointerType !== "mouse" || root.classList.contains("rk-text")) return;
      for (var i = 0; i < 2; i++) P.push({ x: e.clientX, y: e.clientY, vx: Math.random() * 2 - 1, vy: Math.random() * 2 - 1.2, l: 1, c: cols[(Math.random() * 4) | 0], s: Math.random() * 4 + 2 });
      if (P.length > 180) P.splice(0, P.length - 180);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    document.addEventListener("pointermove", mv, true); addEventListener("resize", fit);
    return function () { cancelAnimationFrame(raf); document.removeEventListener("pointermove", mv, true); removeEventListener("resize", fit); cvs.remove(); };
  }
  var MODS = { neon: mountNeon, blob: mountBlob, sparkle: mountSparkle, label: mountLabel, terminal: mountTerminal };

  /* ---- events ---- */
  var HOVER = "a, button, [role=button], summary, select, label[for], .btn, .travel-chip, .term-chip, .filter-btn, .pal-row, .marquee-item, .project-card, .jr-row, .globe-box canvas, .copy-btn";
  var TEXT = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]), textarea, [contenteditable=true]";
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    if (!el.classList.contains("show")) { lag.x = e.clientX; lag.y = e.clientY; }
    X = e.clientX; Y = e.clientY; place(); el.classList.add("show"); root.classList.add("rk-shown");
    if (skin === "orbit" && !lagRaf) lagRaf = requestAnimationFrame(lagLoop);
    if (SKINS[skin] && SKINS[skin].trail && !reduce && !el.classList.contains("over-text")) {
      pts.push({ x: X, y: Y, t: performance.now() }); if (pts.length > 40) pts.shift();
      if (!trailing) { trailing = true; raf = requestAnimationFrame(drawTrail); }
    }
  }, true);
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var t = e.target;
    var isText = !!(t.closest && t.closest(TEXT)), h = t.closest ? t.closest(HOVER) : null;
    el.classList.toggle("over-text", isText); root.classList.toggle("rk-text", isText);
    el.classList.toggle("hover", !!h); hoverEl = isText ? null : h;
  }, true);
  document.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    el.classList.add("press"); if (SKINS[skin]) burst(e.clientX, e.clientY);
  }, true);
  document.addEventListener("pointerup", function () { el.classList.remove("press"); }, true);
  document.documentElement.addEventListener("mouseleave", function () { el.classList.remove("show"); root.classList.remove("rk-shown"); pts = []; });
  document.documentElement.addEventListener("mouseenter", function () { el.classList.add("show"); root.classList.add("rk-shown"); });
  window.addEventListener("blur", function () { el.classList.remove("press"); });

  /* ---- loading ring: while the page loads and while a form is sending ---- */
  window.cursorBusy = function (on) { el.classList.toggle("loading", !!on); root.classList.toggle("rk-busy", !!on); };
  if (document.readyState !== "complete") { window.cursorBusy(true); addEventListener("load", function () { setTimeout(function () { window.cursorBusy(false); }, 450); }); }

  /* ---- public API ---- */
  var order = ["orbit", "neon", "blob", "sparkle", "label", "terminal", "ring", "crosshair", "dot", "default"], ALIAS = { neonring: "neon", bawaan: "default", cincin: "ring" };
  window.siteCursor = {
    list: function () { return order.slice(); },
    get: function () { return skin; },
    set: function (n) { n = String(n || "").toLowerCase().replace(/[\s_-]/g, ""); n = ALIAS[n] || n; if (order.indexOf(n) < 0) return false; skin = n; localStorage.setItem(KEY, n); pts = []; apply(); return true; },
    next: function () { var n = order[(order.indexOf(skin) + 1) % order.length]; this.set(n); return n; },
  };
  apply();
})();
