/* Custom cursor (desktop / mouse only): rocket with hover, click-burst, loading ring and comet trail.
   Extra skins: ring, crosshair, star, dot. Change with the terminal command `cursor <name>` or from Ctrl+K. */
(function () {
  "use strict";
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  var SKINS = {
    orbit: { ox: 20, oy: 20, trail: true, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><defs><radialGradient id="rkcore" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffb594"/><stop offset="1" stop-color="#ff6b35"/></radialGradient></defs>' +
      '<circle cx="20" cy="20" r="5.4" fill="url(#rkcore)" stroke="rgba(27,31,38,.5)" stroke-width="1"/></svg>' },
    rocket: { ox: 32, oy: 8, trail: true, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40" style="overflow:visible"><defs><linearGradient id="rkfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd166"/><stop offset=".55" stop-color="#ff6b35"/><stop offset="1" stop-color="#ff6b35" stop-opacity="0"/></linearGradient></defs>' +
      '<g transform="rotate(45 20 20)"><path class="rk-flame" d="M16.8 26 Q20 41 23.2 26 Z" fill="url(#rkfl)"/>' +
      '<path d="M14 21 L8.5 30 L14.2 27.5 Z" fill="#ff6b35" stroke="#1b1f26" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M26 21 L31.5 30 L25.8 27.5 Z" fill="#ff6b35" stroke="#1b1f26" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M20 3 C26.5 9 27.5 18 26 27 L14 27 C12.5 18 13.5 9 20 3 Z" fill="#f4f5f7" stroke="#1b1f26" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M20 3 C22.3 5.2 23.8 8 24.6 11.2 L15.4 11.2 C16.2 8 17.7 5.2 20 3 Z" fill="#ff6b35"/>' +
      '<circle cx="20" cy="17" r="3.4" fill="#00c9e0" stroke="#1b1f26" stroke-width="1"/><rect x="14.6" y="24" width="10.8" height="3" fill="#ff6b35" opacity=".9"/></g></svg>' },
    ring: { ox: 20, oy: 20, trail: false, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><defs><linearGradient id="rkrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b35"/><stop offset="1" stop-color="#00c9e0"/></linearGradient></defs>' +
      '<g class="rk-ring-spin"><circle cx="20" cy="20" r="12.5" fill="none" stroke="url(#rkrg)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="46 32"/></g><circle cx="20" cy="20" r="2.8" fill="#ff6b35"/></svg>' },
    crosshair: { ox: 20, oy: 20, trail: false, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="11" fill="none" stroke="#ff6b35" stroke-width="1.6" stroke-dasharray="3.5 4"/>' +
      '<path d="M20 3v9M20 28v9M3 20h9M28 20h9" stroke="#00c9e0" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="20" r="1.8" fill="#fff" stroke="#1b1f26" stroke-width=".8"/></svg>' },
    star: { ox: 20, oy: 20, trail: true, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#ff6b35" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>' },
    dot: { ox: 20, oy: 20, trail: false, svg:
      '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="9.5" fill="none" stroke="rgba(255,107,53,.5)" stroke-width="1.6"/><circle cx="20" cy="20" r="4.6" fill="#ff6b35" stroke="#fff" stroke-width="1.2"/></svg>' },
  };
  var KEY = "cursor2", skin = localStorage.getItem(KEY) || "orbit";
  if (skin !== "default" && !SKINS[skin]) skin = "orbit";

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

  function apply() {
    var s = SKINS[skin];
    root.classList.toggle("rkt-on", !!s);
    el.style.display = s ? "" : "none"; cv.style.display = s ? "" : "none";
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

  /* ---- events ---- */
  var HOVER = "a, button, [role=button], summary, select, label[for], .btn, .travel-chip, .term-chip, .filter-btn, .pal-row, .marquee-item, .project-card, .jr-row, .globe-box canvas, .copy-btn";
  var TEXT = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]), textarea, [contenteditable=true]";
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    if (!el.classList.contains("show")) { lag.x = e.clientX; lag.y = e.clientY; }
    X = e.clientX; Y = e.clientY; place(); el.classList.add("show");
    if (skin === "orbit" && !lagRaf) lagRaf = requestAnimationFrame(lagLoop);
    if (SKINS[skin] && SKINS[skin].trail && !reduce && !el.classList.contains("over-text")) {
      pts.push({ x: X, y: Y, t: performance.now() }); if (pts.length > 40) pts.shift();
      if (!trailing) { trailing = true; raf = requestAnimationFrame(drawTrail); }
    }
  }, true);
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var t = e.target;
    el.classList.toggle("over-text", !!(t.closest && t.closest(TEXT)));
    el.classList.toggle("hover", !!(t.closest && t.closest(HOVER)));
  }, true);
  document.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    el.classList.add("press"); if (SKINS[skin]) burst(e.clientX, e.clientY);
  }, true);
  document.addEventListener("pointerup", function () { el.classList.remove("press"); }, true);
  document.documentElement.addEventListener("mouseleave", function () { el.classList.remove("show"); pts = []; });
  document.documentElement.addEventListener("mouseenter", function () { el.classList.add("show"); });
  window.addEventListener("blur", function () { el.classList.remove("press"); });

  /* ---- loading ring: while the page loads and while a form is sending ---- */
  window.cursorBusy = function (on) { el.classList.toggle("loading", !!on); };
  if (document.readyState !== "complete") { el.classList.add("loading"); addEventListener("load", function () { setTimeout(function () { el.classList.remove("loading"); }, 450); }); }

  /* ---- public API ---- */
  var order = ["orbit", "rocket", "ring", "crosshair", "star", "dot", "default"];
  window.siteCursor = {
    list: function () { return order.slice(); },
    get: function () { return skin; },
    set: function (n) { n = String(n || "").toLowerCase(); if (order.indexOf(n) < 0) return false; skin = n; localStorage.setItem(KEY, n); pts = []; apply(); return true; },
    next: function () { var n = order[(order.indexOf(skin) + 1) % order.length]; this.set(n); return n; },
  };
  apply();
})();
