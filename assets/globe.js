/* Global Explorer: interactive 3D globe (canvas + d3-geo).
   Data: window.PORTFOLIO_DATA.travel  (edit via admin.html -> tab "Peta") */
(function () {
  "use strict";
  var D = window.PORTFOLIO_DATA || {};
  var list = (D.travel || []).filter(function (c) { return c && c.title; });
  var sec = document.getElementById("travel");
  if (!sec) return;
  if (!list.length) { sec.style.display = "none"; return; }

  var CDN = {
    array: "https://cdn.jsdelivr.net/npm/d3-array@3.2.4/dist/d3-array.min.js",
    geo: "https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/dist/d3-geo.min.js",
    world: "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json",
  };
  /* tiny countries missing from the 110m map: [lat, lon] */
  var EXTRAS = {
    singapore: [1.35, 103.82], malta: [35.94, 14.38], maldives: [3.2, 73.22], bahrain: [26.07, 50.56],
    "vatican city": [41.9, 12.45], monaco: [43.74, 7.42], "hong kong": [22.32, 114.17], macau: [22.2, 113.54],
    andorra: [42.55, 1.6], "san marino": [43.94, 12.46], liechtenstein: [47.14, 9.55], mauritius: [-20.35, 57.55], seychelles: [-4.68, 55.49],
  };
  var ALIAS = { "united states": "united states of america", usa: "united states of america", "czech republic": "czechia", uk: "united kingdom", uae: "united arab emirates" };


  /* ---------- background: twinkling stars + soft network + shooting stars ---------- */
  (function spaceBg() {
    var cv = document.getElementById("travelBg"); if (!cv) return;
    var cx = cv.getContext("2d"), W = 0, H = 0, stars = [], parts = [], shoot = null, nextShoot = 0, run = false, looping = false, last = 0, mouse = null;
    var small = matchMedia("(max-width: 700px)").matches, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isDark = function () { return document.documentElement.getAttribute("data-theme") === "dark"; };
    function col(t, a) {
      var d = isDark();
      if (t === "o") return "rgba(255,107,53," + (d ? a : Math.min(1, a * 1.5)) + ")";
      if (t === "c") return "rgba(0,201,224," + (d ? a : Math.min(1, a * 1.5)) + ")";
      return d ? "rgba(255,255,255," + a + ")" : "rgba(71,85,105," + a * 0.8 + ")";
    }
    function build() {
      var nS = Math.max(50, Math.min(small ? 80 : 170, Math.round(W * H / 9000))); stars = [];
      for (var i = 0; i < nS; i++) {
        var q = Math.random();
        stars.push({ x: Math.random() * W, y: Math.random() * H, r: 0.4 + Math.random() * 1.3, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6, vy: 0.004 + Math.random() * 0.012, t: q < 0.16 ? "c" : q < 0.3 ? "o" : "w" });
      }
      var nP = small ? 24 : 46; parts = [];
      for (var j = 0; j < nP; j++) parts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: 1.2 + Math.random() * 1.6, t: Math.random() > 0.5 ? "o" : "c" });
    }
    function size() {
      W = Math.max(1, sec.clientWidth); H = Math.max(1, sec.clientHeight);
      var dpr = Math.min(1.5, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build(); frame(performance.now(), 0);
    }
    function frame(now, dt) {
      cx.clearRect(0, 0, W, H);
      stars.forEach(function (s) {
        if (dt) { s.y -= s.vy * dt; if (s.y < -2) { s.y = H + 2; s.x = Math.random() * W; } }
        var a = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(now / 1000 * s.sp + s.ph));
        cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.2832); cx.fillStyle = col(s.t, a * 0.9); cx.fill();
        if (s.r > 1.1) { cx.beginPath(); cx.arc(s.x, s.y, s.r * 3.2, 0, 6.2832); cx.fillStyle = col(s.t, a * 0.1); cx.fill(); }
      });
      var CON = small ? 110 : 150;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (dt) {
          p.x += p.vx * dt * 0.06; p.y += p.vy * dt * 0.06;
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          if (mouse) { var dx = p.x - mouse[0], dy = p.y - mouse[1], d = Math.hypot(dx, dy); if (d < 110 && d > 0) { var f = (110 - d) / 110; p.vx += dx / d * f * 0.05; p.vy += dy / d * f * 0.05; var sp = Math.hypot(p.vx, p.vy); if (sp > 0.9) { p.vx = p.vx / sp * 0.9; p.vy = p.vy / sp * 0.9; } } }
        }
        cx.beginPath(); cx.arc(p.x, p.y, p.r * 3.6, 0, 6.2832); cx.fillStyle = col(p.t, 0.1); cx.fill();
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.2832); cx.fillStyle = col(p.t, 0.85); cx.fill();
        for (var j = i + 1; j < parts.length; j++) {
          var q = parts[j], ddx = p.x - q.x, ddy = p.y - q.y, dist = Math.hypot(ddx, ddy);
          if (dist < CON) { cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.strokeStyle = col(p.t, Math.pow(1 - dist / CON, 1.4) * 0.5); cx.lineWidth = 1; cx.stroke(); }
        }
      }
      if (!still) {
        if (!shoot && now > nextShoot && nextShoot) { var ang = 0.45 + Math.random() * 0.3; shoot = { x: W * (0.1 + Math.random() * 0.6), y: H * Math.random() * 0.35, vx: Math.cos(ang), vy: Math.sin(ang), t0: now, life: 750 }; }
        if (shoot) {
          var k = (now - shoot.t0) / shoot.life;
          if (k >= 1) { shoot = null; nextShoot = now + 6000 + Math.random() * 5000; }
          else {
            var hx = shoot.x + shoot.vx * k * W * 0.45, hy = shoot.y + shoot.vy * k * W * 0.45, tx = hx - shoot.vx * 110, ty = hy - shoot.vy * 110;
            var g = cx.createLinearGradient(hx, hy, tx, ty); g.addColorStop(0, col("w", 0.95 * (1 - k * 0.6))); g.addColorStop(1, col("w", 0));
            cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(tx, ty); cx.strokeStyle = g; cx.lineWidth = 1.6; cx.stroke();
          }
        }
      }
    }
    function loop(now) {
      if (!run) { looping = false; return; }
      requestAnimationFrame(loop);
      if (now - last < 33) return;
      var dt = Math.min(64, now - (last || now)); last = now; frame(now, dt);
    }
    function sync() { run = inViewBg && !document.hidden && !still; if (run && !looping) { looping = true; last = 0; if (!nextShoot) nextShoot = performance.now() + 3500; requestAnimationFrame(loop); } }
    var inViewBg = false;
    new IntersectionObserver(function (es) { inViewBg = es[0].isIntersecting; sync(); }, { threshold: 0 }).observe(sec);
    document.addEventListener("visibilitychange", sync);
    sec.addEventListener("mousemove", function (e) { var r = sec.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top]; });
    sec.addEventListener("mouseleave", function () { mouse = null; });
    new MutationObserver(function () { if (!run) frame(performance.now(), 0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (window.ResizeObserver) new ResizeObserver(size).observe(sec); else { size(); addEventListener("resize", size); }
  })();

  var box = sec.querySelector(".globe-box"), canvas = document.getElementById("globeCanvas"), chipsEl = document.getElementById("travelChips");
  var card = document.getElementById("travelCard"), numEl = document.getElementById("travelNum");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var selected = -1, hover = -1, d3g = null, features = [], visited = {}, pins = [];
  var ctx, proj, path, R = 0, W = 0, colors = {}, dirty = true, auto = !reduce, inView = false, drag = null, anim = null, resumeT, lastDraw = 0;

  function norm(s) { s = String(s || "").trim().toLowerCase(); return ALIAS[s] || s; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lang() { return localStorage.getItem("lang") || "id"; }
  function tr(key) { try { var d = i18n[lang()] || {}; return d[key] || (i18n.en && i18n.en[key]) || key; } catch (e) { return key; } }
  function tl(v) { if (!v) return ""; if (typeof v === "string") return v; return v[lang()] || v.en || v.id || Object.values(v).find(Boolean) || ""; }
  function num(v) { return v === "" || v == null || isNaN(+v) ? null : +v; }

  /* count (motion.js animates [data-count]) */
  if (numEl) { numEl.dataset.count = list.length; numEl.textContent = list.length; }

  /* ---------- card + chips ---------- */
  function renderChips() {
    chipsEl.innerHTML = list.map(function (c, i) {
      return '<button type="button" class="travel-chip' + (i === selected ? " active" : "") + '" data-i="' + i + '">' + esc(c.title) + "</button>";
    }).join("");
  }
  function renderCard() {
    if (selected < 0) { card.innerHTML = '<p class="travel-pick">' + esc(tr("travel.pick")) + "</p>"; return; }
    var it = list[selected], tagKey = it.tag ? "travel.tag." + it.tag : "";
    var tag = it.tag ? (["home", "backpacker", "trip"].indexOf(it.tag) >= 0 ? tr(tagKey) : it.tag) : "";
    card.innerHTML =
      (it.image && !/^\s*(javascript|data|vbscript):/i.test(it.image) ? '<img class="travel-img" src="' + esc(it.image) + '" alt="' + esc(it.title) + '" loading="lazy" />' : "") +
      '<div class="travel-name">' + esc(it.title) + "</div>" +
      '<div class="travel-meta">' + (it.year ? "<span>" + esc(it.year) + "</span>" : "") + (tag ? '<span class="travel-tag">' + esc(tag) + "</span>" : "") + "</div>" +
      "<p>" + esc(tl(it.story) || tr("travel.nostory")) + "</p>";
  }
  function select(i, rotate) {
    selected = i; renderChips(); renderCard(); dirty = true;
    if (rotate !== false && i >= 0 && pins[i]) rotateTo(pins[i]);
  }
  chipsEl.addEventListener("click", function (e) {
    var b = e.target.closest(".travel-chip"); if (!b) return;
    select(+b.dataset.i, true); stopAuto(true);
  });
  window.addEventListener("langchange", function () { renderCard(); });

  /* ---------- libs ---------- */
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.async = false; s.onload = res; s.onerror = function () { rej(new Error(src)); };
      document.head.appendChild(s);
    });
  }
  function decode(topo, objName) {
    var tf = topo.transform, sc = tf ? tf.scale : [1, 1], tt = tf ? tf.translate : [0, 0];
    var arcs = topo.arcs.map(function (a) {
      var x = 0, y = 0;
      return a.map(function (p) { x += p[0]; y += p[1]; return [x * sc[0] + tt[0], y * sc[1] + tt[1]]; });
    });
    function arc(i) { return i < 0 ? arcs[~i].slice().reverse() : arcs[i]; }
    function ring(ids) { var pts = []; ids.forEach(function (i, k) { var a = arc(i); pts = pts.concat(k ? a.slice(1) : a); }); return pts; }
    return topo.objects[objName].geometries.map(function (g) {
      var geom = g.type === "Polygon" ? { type: "Polygon", coordinates: g.arcs.map(ring) }
        : g.type === "MultiPolygon" ? { type: "MultiPolygon", coordinates: g.arcs.map(function (p) { return p.map(ring); }) } : null;
      return geom ? { type: "Feature", id: g.id, properties: g.properties || {}, geometry: geom } : null;
    }).filter(Boolean);
  }
  function centroidOf(f) {
    var g = f.geometry;
    if (g.type === "Polygon") return d3g.geoCentroid(f);
    var best = null, area = -1;
    g.coordinates.forEach(function (c) { var p = { type: "Polygon", coordinates: c }, a = d3g.geoArea(p); if (a > area) { area = a; best = p; } });
    return d3g.geoCentroid(best);
  }

  /* ---------- globe ---------- */
  function readColors() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark", cs = getComputedStyle(document.documentElement);
    var g = function (n, d) { return (cs.getPropertyValue(n) || "").trim() || d; };
    colors = {
      ocean: dark ? "#0f1318" : "#eaf4f8", land: dark ? "#222a33" : "#d3dce3", line: dark ? "#323c47" : "#bcc8d1",
      grat: dark ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)", rim: dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)",
      accent: g("--primary", "#ff6b35"), cyan: g("--cyan", "#00c9e0"),
    };
    dirty = true;
  }
  function size() {
    W = box.clientWidth; if (!W || !ctx) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(W * dpr); canvas.style.height = W + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = W / 2 - 8; proj.scale(R).translate([W / 2, W / 2]); dirty = true;
  }
  function visible(ll) { var r = proj.rotate(); return d3g.geoDistance(ll, [-r[0], -r[1]]) < Math.PI / 2 - 0.04; }
  function draw(now) {
    if (!d3g || !W) return;
    ctx.clearRect(0, 0, W, W);
    var grad = ctx.createRadialGradient(W * 0.38, W * 0.34, R * 0.1, W / 2, W / 2, R);
    grad.addColorStop(0, colors.ocean); grad.addColorStop(1, colors.ocean);
    ctx.beginPath(); path({ type: "Sphere" }); ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath(); path(d3g.geoGraticule10()); ctx.strokeStyle = colors.grat; ctx.lineWidth = 0.6; ctx.stroke();
    ctx.beginPath(); features.forEach(function (f) { if (visited[f._k] == null) path(f); });
    ctx.fillStyle = colors.land; ctx.fill(); ctx.strokeStyle = colors.line; ctx.lineWidth = 0.5; ctx.stroke();
    features.forEach(function (f) {
      var i = visited[f._k]; if (i == null) return;
      ctx.beginPath(); path(f);
      ctx.fillStyle = i === selected ? colors.cyan : colors.accent; ctx.globalAlpha = i === hover || i === selected ? 1 : 0.82; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 0.8; ctx.stroke();
    });
    ctx.beginPath(); path({ type: "Sphere" }); ctx.strokeStyle = colors.rim; ctx.lineWidth = 1.2; ctx.stroke();
    var pulse = (Math.sin((now || 0) / 380) + 1) / 2;
    pins.forEach(function (ll, i) {
      if (!ll || !visible(ll)) return;
      var p = proj(ll); if (!p) return;
      var sel = i === selected;
      ctx.beginPath(); ctx.arc(p[0], p[1], 5 + pulse * 7, 0, 6.2832); ctx.fillStyle = sel ? "rgba(0,201,224,.28)" : "rgba(255,107,53," + (0.3 - pulse * 0.22) + ")"; ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], 3.4, 0, 6.2832); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = sel ? colors.cyan : colors.accent; ctx.stroke();
    });
    dirty = false;
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (!inView || !d3g) return;
    var dt = now - (tick.t || now); tick.t = now;
    if (anim) {
      var k = Math.min(1, (now - anim.t0) / anim.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      proj.rotate([anim.from[0] + anim.dl * e, anim.from[1] + (anim.to[1] - anim.from[1]) * e]);
      if (k >= 1) anim = null; dirty = true;
    } else if (auto && !drag) {
      var r = proj.rotate(); proj.rotate([r[0] + dt * 0.011, r[1]]); dirty = true;
    }
    if ((dirty || pins.length) && now - lastDraw > 32) { lastDraw = now; draw(now); }
  }
  function rotateTo(ll) {
    var from = proj.rotate(), to = [-ll[0], Math.max(-55, Math.min(55, -ll[1]))];
    var dl = ((to[0] - from[0] + 540) % 360) - 180;
    anim = { from: from, to: to, dl: dl, t0: performance.now(), dur: reduce ? 1 : 900 };
  }
  function stopAuto(resume) {
    auto = false; clearTimeout(resumeT);
    if (resume && !reduce) resumeT = setTimeout(function () { auto = true; }, 5000);
  }

  /* ---------- hit testing + pointer ---------- */
  function hitAt(x, y) {
    var dx = x - W / 2, dy = y - W / 2;
    if (dx * dx + dy * dy > R * R) return -1;
    for (var i = 0; i < pins.length; i++) {
      var ll = pins[i]; if (!ll || !visible(ll) || visited[list[i]._k] != null) continue;
      var p = proj(ll); if (p && Math.hypot(p[0] - x, p[1] - y) < 14) return i;
    }
    var ll2 = proj.invert([x, y]); if (!ll2) return -1;
    for (var j = 0; j < features.length; j++) {
      var f = features[j]; if (visited[f._k] == null) continue;
      if (d3g.geoContains(f, ll2)) return visited[f._k];
    }
    for (var m = 0; m < pins.length; m++) { var q = pins[m]; if (q && visible(q) && proj(q) && Math.hypot(proj(q)[0] - x, proj(q)[1] - y) < 14) return m; }
    return -1;
  }
  function local(e) { var r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (W / r.height)]; }
  function bindPointer() {
    canvas.style.touchAction = "pan-y";
    canvas.addEventListener("pointerdown", function (e) {
      anim = null; drag = { x: e.clientX, y: e.clientY, rot: proj.rotate().slice(), moved: false };
      try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      stopAuto(false); canvas.style.cursor = "grabbing";
    });
    canvas.addEventListener("pointermove", function (e) {
      if (drag) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        proj.rotate([drag.rot[0] + dx * 0.4, Math.max(-65, Math.min(65, drag.rot[1] - dy * 0.4))]); dirty = true; return;
      }
      if (e.pointerType === "touch") return;
      var p = local(e), h = hitAt(p[0], p[1]);
      if (h !== hover) { hover = h; dirty = true; canvas.style.cursor = h >= 0 ? "pointer" : "grab"; }
    });
    function up(e) {
      if (!drag) return;
      var moved = drag.moved; drag = null; canvas.style.cursor = "grab";
      if (!moved && e.type === "pointerup") { var p = local(e), h = hitAt(p[0], p[1]); if (h >= 0) select(h, true); }
      stopAuto(true);
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", function () { drag = null; stopAuto(true); });
    canvas.addEventListener("pointerleave", function () { if (!drag && hover !== -1) { hover = -1; dirty = true; } });
  }

  /* ---------- init ---------- */
  function setup(topo) {
    features = decode(topo, "countries");
    features.forEach(function (f) { f._k = norm(f.properties.name); });
    list.forEach(function (c, i) { c._k = norm(c.title); });
    list.forEach(function (c, i) { if (features.some(function (f) { return f._k === c._k; })) visited[c._k] = i; });
    pins = list.map(function (c) {
      var la = num(c.lat), lo = num(c.lon);
      if (la != null && lo != null) return [lo, la];
      var f = features.filter(function (x) { return x._k === c._k; })[0];
      if (f) return centroidOf(f);
      var ex = EXTRAS[c._k]; return ex ? [ex[1], ex[0]] : null;
    });
    ctx = canvas.getContext("2d");
    proj = d3g.geoOrthographic().clipAngle(90).precision(0.6);
    path = d3g.geoPath(proj, ctx);
    var start = pins[0] || [110, -2];
    proj.rotate([-start[0], -Math.max(-40, Math.min(40, start[1])) - 8]);
    readColors(); size();
    new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("resize", size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(box);
    bindPointer();
    canvas._globe = { proj: function () { return proj; }, select: select, pins: pins, hitAt: hitAt };
    box.classList.add("ready");
    var io = new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) dirty = true; }, { threshold: 0.05 });
    io.observe(box);
    requestAnimationFrame(tick);
  }
  function fail() { box.classList.add("failed"); }
  function load() {
    if (load.done) return; load.done = true;
    Promise.all([
      loadScript(CDN.array).then(function () { return loadScript(CDN.geo); }),
      fetch(CDN.world).then(function (r) { if (!r.ok) throw new Error("world"); return r.json(); }),
    ]).then(function (res) { d3g = window.d3; if (!d3g || !d3g.geoOrthographic) throw new Error("d3"); setup(res[1]); })
      .catch(function (e) { if (window.console) console.warn("[globe] gagal memuat peta:", e); fail(); });
  }

  /* chips/card work even if the map never loads; map itself loads lazily */
  function init() {
    renderChips(); renderCard();
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Globe: " + list.map(function (c) { return c.title; }).join(", "));
    if ("IntersectionObserver" in window) {
      var lazy = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { lazy.disconnect(); load(); } }, { rootMargin: "400px" });
      lazy.observe(box);
    } else load();
  }
  if (document.readyState === "complete") init(); else window.addEventListener("load", init);
})();
