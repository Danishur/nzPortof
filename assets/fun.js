/* Fun layer: CV download, sound toggle (Web Audio, no audio files), easter eggs */
(function () {
  "use strict";
  var D = window.PORTFOLIO_DATA || {}, CV = D.cv || {};
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function lang() { return localStorage.getItem("lang") || "id"; }
  function tr(k) { try { var d = i18n[lang()] || {}; return d[k] || (i18n.en && i18n.en[k]) || k; } catch (e) { return k; } }
  function toast(msg) {
    var t = document.createElement("div"); t.className = "pal-toast"; t.textContent = msg; document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("show"); });
    setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 350); }, 2400);
  }

  /* ───────── 1. CV download (PDF file from admin/repo, fallback = CV popup with print) ───────── */
  function cvFileName() { var n = (CV.profile && CV.profile.name) || "CV"; return n.trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9-]/g, "") + "-CV.pdf"; }
  window.downloadCV = function () {
    function fallback() {
      if (window.openCVModal) { window.openCVModal(); toast(tr("cv.dl.fallback")); } else location.href = "index.html?cv=1";
    }
    if (!CV.pdf) return fallback();
    var url = CV.pdf + (CV.pdfV ? (CV.pdf.indexOf("?") < 0 ? "?v=" : "&v=") + CV.pdfV : "");
    fetch(url, { method: "HEAD", cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("missing");
      var a = document.createElement("a"); a.href = url; a.download = cvFileName(); document.body.appendChild(a); a.click(); a.remove();
      toast(tr("cv.dl.started")); play("success");
    }).catch(fallback);
  };

  /* ───────── 2. Sound (Web Audio, generated in the browser) ───────── */
  var snd = { on: localStorage.getItem("sound") === "1", ctx: null, master: null, lastHover: 0 };
  function audio() {
    if (!snd.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      snd.ctx = new AC(); snd.master = snd.ctx.createGain(); snd.master.gain.value = 0.55; snd.master.connect(snd.ctx.destination);
    }
    if (snd.ctx.state === "suspended") snd.ctx.resume();
    return snd.ctx;
  }
  function tone(f, t0, dur, type, vol, to) {
    var c = snd.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(snd.master); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function whoosh(t0) {
    var c = snd.ctx, len = Math.floor(c.sampleRate * 0.7), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(); s.buffer = buf;
    var f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t0); f.frequency.exponentialRampToValueAtTime(3200, t0 + 0.6);
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
    s.connect(f); f.connect(g); g.connect(snd.master); s.start(t0); s.stop(t0 + 0.7);
  }
  function play(name) {
    if (!snd.on) return;
    var c = audio(); if (!c) return; var t = c.currentTime;
    switch (name) {
      case "hover": tone(1180, t, 0.045, "sine", 0.03, 1500); break;
      case "click": tone(430, t, 0.09, "triangle", 0.09, 210); break;
      case "on": [523, 659, 784].forEach(function (f, i) { tone(f, t + i * 0.07, 0.17, "sine", 0.07); }); break;
      case "off": [659, 440].forEach(function (f, i) { tone(f, t + i * 0.08, 0.15, "sine", 0.06); }); break;
      case "success": [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.09, 0.24, "triangle", 0.08); }); break;
      case "whoosh": whoosh(t); break;
      case "pop": tone(700, t, 0.08, "square", 0.035, 1500); break;
      case "sparkle": [1319, 1568, 1976, 2349, 2637].forEach(function (q, k) { tone(q, t + k * 0.06, 0.16, "triangle", 0.04); }); break;
      case "zap": tone(900, t, 0.2, "sawtooth", 0.045, 110); break;
      case "thunk": tone(170, t, 0.13, "triangle", 0.13, 65); break;
      case "power": [262, 330, 392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.07, 0.18, "square", 0.045); }); break;
    }
  }
  var btn = null;
  function paint() {
    if (!btn) return;
    btn.classList.toggle("on", snd.on); btn.setAttribute("aria-pressed", String(snd.on));
    btn.innerHTML = '<i class="fas ' + (snd.on ? "fa-volume-high" : "fa-volume-xmark") + '"></i>';
    btn.setAttribute("aria-label", tr("pal.a.sound")); btn.title = tr("pal.a.sound");
  }
  function toggle() {
    if (snd.on) { play("off"); snd.on = false; } else { snd.on = true; audio(); play("on"); }
    localStorage.setItem("sound", snd.on ? "1" : "0"); paint(); toast(tr(snd.on ? "snd.on" : "snd.off"));
  }
  window.siteSound = { toggle: toggle, play: play, isOn: function () { return snd.on; } };
  (function mount() {
    var nc = document.querySelector(".nav-controls"); if (!nc) return;
    btn = document.createElement("button"); btn.type = "button"; btn.className = "snd-btn"; btn.id = "sndBtn";
    btn.addEventListener("click", function (e) { e.stopPropagation(); toggle(); });
    var theme = document.getElementById("themeBtn"); nc.insertBefore(btn, theme || nc.firstChild); paint();
  })();
  window.addEventListener("langchange", paint);
  var HOVER = "a, button, [role=button], .travel-chip, .marquee-item, .pal-row, .filter-btn";
  document.addEventListener("pointerover", function (e) {
    if (!snd.on || e.pointerType !== "mouse") return;
    var t = e.target.closest && e.target.closest(HOVER); if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
    var now = performance.now(); if (now - snd.lastHover < 70) return; snd.lastHover = now; play("hover");
  }, true);
  document.addEventListener("pointerdown", function (e) {
    if (!snd.on) { return; }
    if (e.target.closest && e.target.closest(HOVER + ", .project-card, .jr-row")) play("click");
  }, true);
  document.addEventListener("pointerdown", function () { if (snd.on && !snd.ctx) audio(); }, true);
  window.addEventListener("contact:fly", function () { play("whoosh"); });
  window.addEventListener("contact:sent", function () { play("success"); });

  /* ───────── 3. Easter eggs ───────── */
  var EGGS = ["flutter", "laravel", "dart", "hireme", "konami", "logo", "countries"];
  function foundList() { try { return JSON.parse(localStorage.getItem("eggs") || "[]"); } catch (e) { return []; } }
  var hintCount = null;
  function egg(id, msgKey) {
    var f = foundList(), isNew = f.indexOf(id) < 0;
    if (isNew) { f.push(id); localStorage.setItem("eggs", JSON.stringify(f)); }
    toast(tr(msgKey || "egg.found") + "  (" + f.length + "/" + EGGS.length + ")");
    if (hintCount) hintCount();
    if (isNew && f.length === EGGS.length) setTimeout(function () { toast(tr("egg.all")); play("success"); }, 2900);
  }
  function isTyping(t) { var n = t && t.tagName; return n === "INPUT" || n === "TEXTAREA" || n === "SELECT" || (t && t.isContentEditable); }
  function stage(dur, init, draw) {
    var c = document.createElement("canvas"); c.className = "egg-canvas"; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    var x = c.getContext("2d"), S = init(c) || {}, t0 = performance.now();
    (function frame(now) { var t = now - t0; x.clearRect(0, 0, c.width, c.height); draw(x, t, S, c); if (t < dur) requestAnimationFrame(frame); else c.remove(); })(t0);
  }
  function ease(k) { return 1 - Math.pow(1 - k, 3); }

  /* flutter: blue Flutter-style shards drifting down like feathers */
  function eggFlutter() {
    egg("flutter"); play("sparkle"); if (reduce) return;
    stage(4300, function () {
      var cols = ["#02569B", "#0553B1", "#13B9FD", "#54C5F8", "#ffffff"], ps = [];
      for (var i = 0; i < 80; i++) ps.push({ x: Math.random() * innerWidth, y: -30 - Math.random() * innerHeight * 0.9, vy: 1.7 + Math.random() * 2.4, sw: 0.8 + Math.random() * 1.4, ph: Math.random() * 6.28, s: 12 + Math.random() * 24, c: cols[i % cols.length] });
      return { ps: ps };
    }, function (x, t, S) {
      var fade = t > 3400 ? Math.max(0, 1 - (t - 3400) / 900) : 1;
      S.ps.forEach(function (p) {
        p.y += p.vy; var sx = p.x + Math.sin(t / 500 * p.sw + p.ph) * 46;
        x.save(); x.globalAlpha = fade * 0.92; x.translate(sx, p.y); x.rotate(Math.sin(t / 600 + p.ph) * 0.7); x.fillStyle = p.c;
        x.beginPath(); x.moveTo(0, -p.s * 0.6); x.lineTo(p.s * 0.5, 0); x.lineTo(0, p.s * 0.6); x.lineTo(-p.s * 0.5, 0); x.closePath(); x.fill();
        x.globalAlpha = fade * 0.35; x.fillStyle = "#fff"; x.beginPath(); x.moveTo(0, -p.s * 0.6); x.lineTo(p.s * 0.5, 0); x.lineTo(0, 0); x.closePath(); x.fill(); x.restore();
      });
    });
  }
  /* laravel: red code snippets raining down */
  function eggLaravel() {
    egg("laravel"); play("zap"); if (reduce) return;
    var words = ["php artisan serve", "Route::get('/')", "$user->save();", "{{ $name }}", "@foreach", "composer install", "Eloquent", "php artisan migrate", "->where('id', 1)", "namespace App;", "Schema::create()", "use Illuminate\\Support;", "php artisan tinker", "return view('home');"];
    stage(4500, function () {
      var cols = ["#ff2d20", "#ff6b5e", "#ffffff", "#ff9a8f"], ps = [];
      for (var i = 0; i < 34; i++) ps.push({ t: words[i % words.length], x: Math.random() * (innerWidth - 120), y: -20 - Math.random() * innerHeight, vy: 1.6 + Math.random() * 3.2, sz: 13 + Math.random() * 10, c: cols[i % cols.length], d: (Math.random() - 0.5) * 0.4 });
      return { ps: ps };
    }, function (x, t, S) {
      var fade = t > 3600 ? Math.max(0, 1 - (t - 3600) / 900) : 1;
      if (t < 260) { x.fillStyle = "rgba(255,45,32," + (0.28 * (1 - t / 260)) + ")"; x.fillRect(0, 0, innerWidth, innerHeight); }
      x.textBaseline = "top"; x.shadowColor = "#ff2d20"; x.shadowBlur = 10;
      S.ps.forEach(function (p) { p.y += p.vy; p.x += p.d; x.globalAlpha = fade * 0.9; x.fillStyle = p.c; x.font = "600 " + p.sz + "px ui-monospace, Menlo, monospace"; x.fillText(p.t, p.x, p.y); });
      x.shadowBlur = 0; x.globalAlpha = 1;
    });
  }
  /* dart: three darts thrown at a board, bullseye last */
  function eggDart() {
    egg("dart"); if (reduce) return;
    var landed = [false, false, false];
    stage(4000, function () {
      var R = Math.min(innerWidth, innerHeight) * 0.2, cx = innerWidth / 2, cy = innerHeight / 2;
      return { R: R, cx: cx, cy: cy, darts: [
        { from: [-90, cy + R * 1.6], to: [cx - R * 0.42, cy - R * 0.28], t0: 350 },
        { from: [innerWidth + 90, cy - R * 1.8], to: [cx + R * 0.38, cy + R * 0.22], t0: 1000 },
        { from: [cx + R * 0.4, innerHeight + 90], to: [cx, cy], t0: 1650 }] };
    }, function (x, t, S) {
      var sc = ease(Math.min(1, t / 380)), fade = t > 3400 ? Math.max(0, 1 - (t - 3400) / 600) : 1;
      x.save(); x.globalAlpha = fade; x.translate(S.cx, S.cy); x.scale(sc, sc);
      var rings = [1, 0.8, 0.6, 0.4, 0.2, 0.08], cols = ["#1b1f26", "#f4f5f7", "#ff2d20", "#f4f5f7", "#22c55e", "#ff2d20"];
      rings.forEach(function (r, i) { x.beginPath(); x.arc(0, 0, S.R * r, 0, 6.2832); x.fillStyle = i % 2 ? cols[i] : cols[i]; x.fill(); });
      x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, S.R, 0, 6.2832); x.stroke(); x.restore();
      S.darts.forEach(function (d, i) {
        var k = Math.max(0, Math.min(1, (t - d.t0) / 460)); if (t < d.t0) return;
        var e = ease(k), px = d.from[0] + (d.to[0] - d.from[0]) * e, py = d.from[1] + (d.to[1] - d.from[1]) * e, ang = Math.atan2(d.to[1] - d.from[1], d.to[0] - d.from[0]);
        if (k >= 1 && !landed[i]) { landed[i] = true; play("thunk"); }
        var wob = k >= 1 ? Math.sin((t - d.t0 - 460) / 40) * Math.max(0, 1 - (t - d.t0 - 460) / 350) * 0.12 : 0;
        x.save(); x.globalAlpha = fade; x.translate(px, py); x.rotate(ang + wob);
        x.strokeStyle = "#cfd6df"; x.lineWidth = 3; x.beginPath(); x.moveTo(-46, 0); x.lineTo(0, 0); x.stroke();
        x.fillStyle = "#9aa3ad"; x.beginPath(); x.moveTo(0, -2); x.lineTo(10, 0); x.lineTo(0, 2); x.fill();
        x.fillStyle = i === 2 ? "#00c9e0" : "#ff6b35"; x.beginPath(); x.moveTo(-46, 0); x.lineTo(-62, -11); x.lineTo(-52, 0); x.lineTo(-62, 11); x.closePath(); x.fill();
        x.restore();
        if (k >= 1 && t - d.t0 - 460 < 420) { x.save(); x.globalAlpha = fade * (1 - (t - d.t0 - 460) / 420); x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.arc(d.to[0], d.to[1], 6 + (t - d.t0 - 460) / 14, 0, 6.2832); x.stroke(); x.restore(); }
      });
      if (t > 2150 && t < 3500) { x.save(); x.globalAlpha = fade * Math.min(1, (t - 2150) / 250); x.fillStyle = "#fff"; x.font = "800 " + Math.round(S.R * 0.3) + "px ui-monospace, monospace"; x.textAlign = "center"; x.shadowColor = "#00c9e0"; x.shadowBlur = 18; x.fillText("BULLSEYE!", S.cx, S.cy - S.R * 1.28); x.restore(); }
    });
  }
  /* hireme: neon sign, then jump to the contact form */
  function eggHire() {
    egg("hireme", "egg.hire"); play("success");
    if (!reduce) {
      var n = document.createElement("div"); n.className = "egg-neon";
      var st = ""; for (var i = 0; i < 16; i++) st += '<i style="--x:' + Math.round(Math.random() * 100) + "vw;--y:" + Math.round(Math.random() * 100) + "vh;--d:" + Math.round(Math.random() * 900) + 'ms">✦</i>';
      n.innerHTML = "<span>HIRE ME</span>" + st; document.body.appendChild(n);
      setTimeout(function () { n.classList.add("out"); }, 2300); setTimeout(function () { n.remove(); }, 2900);
    }
    setTimeout(function () { var el = document.getElementById("contact"); if (el) el.scrollIntoView({ behavior: "smooth" }); else location.href = "index.html#contact"; }, reduce ? 500 : 1900);
  }

  /* countries: rain of flags from the countries listed in the travel map (flag images, emoji as fallback) */
  var ISO = { "afghanistan": "af", "albania": "al", "algeria": "dz", "andorra": "ad", "angola": "ao", "argentina": "ar", "armenia": "am", "australia": "au", "austria": "at", "azerbaijan": "az", "bahamas": "bs", "bahrain": "bh", "bangladesh": "bd", "barbados": "bb", "belarus": "by", "belgium": "be", "belize": "bz", "benin": "bj", "bhutan": "bt", "bolivia": "bo", "bosnia and herzegovina": "ba", "botswana": "bw", "brazil": "br", "brunei": "bn", "bulgaria": "bg", "burkina faso": "bf", "burundi": "bi", "cambodia": "kh", "cameroon": "cm", "canada": "ca", "cape verde": "cv", "central african republic": "cf", "chad": "td", "chile": "cl", "china": "cn", "colombia": "co", "comoros": "km", "congo": "cg", "dem. rep. congo": "cd", "democratic republic of the congo": "cd", "costa rica": "cr", "croatia": "hr", "cuba": "cu", "cyprus": "cy", "czechia": "cz", "czech republic": "cz", "denmark": "dk", "djibouti": "dj", "dominican republic": "do", "ecuador": "ec", "egypt": "eg", "el salvador": "sv", "equatorial guinea": "gq", "eritrea": "er", "estonia": "ee", "eswatini": "sz", "ethiopia": "et", "fiji": "fj", "finland": "fi", "france": "fr", "gabon": "ga", "gambia": "gm", "georgia": "ge", "germany": "de", "ghana": "gh", "greece": "gr", "greenland": "gl", "guatemala": "gt", "guinea": "gn", "guyana": "gy", "haiti": "ht", "honduras": "hn", "hong kong": "hk", "hungary": "hu", "iceland": "is", "india": "in", "indonesia": "id", "iran": "ir", "iraq": "iq", "ireland": "ie", "israel": "il", "italy": "it", "ivory coast": "ci", "jamaica": "jm", "japan": "jp", "jordan": "jo", "kazakhstan": "kz", "kenya": "ke", "kosovo": "xk", "kuwait": "kw", "kyrgyzstan": "kg", "laos": "la", "latvia": "lv", "lebanon": "lb", "lesotho": "ls", "liberia": "lr", "libya": "ly", "liechtenstein": "li", "lithuania": "lt", "luxembourg": "lu", "macau": "mo", "madagascar": "mg", "malawi": "mw", "malaysia": "my", "maldives": "mv", "mali": "ml", "malta": "mt", "mauritania": "mr", "mauritius": "mu", "mexico": "mx", "moldova": "md", "monaco": "mc", "mongolia": "mn", "montenegro": "me", "morocco": "ma", "mozambique": "mz", "myanmar": "mm", "namibia": "na", "nepal": "np", "netherlands": "nl", "new zealand": "nz", "nicaragua": "ni", "niger": "ne", "nigeria": "ng", "north korea": "kp", "north macedonia": "mk", "norway": "no", "oman": "om", "pakistan": "pk", "palestine": "ps", "panama": "pa", "papua new guinea": "pg", "paraguay": "py", "peru": "pe", "philippines": "ph", "poland": "pl", "portugal": "pt", "qatar": "qa", "romania": "ro", "russia": "ru", "rwanda": "rw", "san marino": "sm", "saudi arabia": "sa", "senegal": "sn", "serbia": "rs", "seychelles": "sc", "sierra leone": "sl", "singapore": "sg", "slovakia": "sk", "slovenia": "si", "somalia": "so", "south africa": "za", "south korea": "kr", "south sudan": "ss", "spain": "es", "sri lanka": "lk", "sudan": "sd", "suriname": "sr", "sweden": "se", "switzerland": "ch", "syria": "sy", "taiwan": "tw", "tajikistan": "tj", "tanzania": "tz", "thailand": "th", "timor-leste": "tl", "togo": "tg", "trinidad and tobago": "tt", "tunisia": "tn", "turkey": "tr", "turkiye": "tr", "turkmenistan": "tm", "uganda": "ug", "ukraine": "ua", "united arab emirates": "ae", "uae": "ae", "united kingdom": "gb", "uk": "gb", "united states of america": "us", "united states": "us", "usa": "us", "uruguay": "uy", "uzbekistan": "uz", "vatican city": "va", "venezuela": "ve", "vietnam": "vn", "yemen": "ye", "zambia": "zm", "zimbabwe": "zw" };
  function flagCode(c) {
    if (c.iso && /^[a-z]{2}$/i.test(c.iso)) return c.iso.toLowerCase();
    return ISO[String(c.title || "").toLowerCase().trim()] || null;
  }
  function flagEmoji(code) { return String.fromCodePoint.apply(null, code.toUpperCase().split("").map(function (ch) { return 0x1f1e6 + ch.charCodeAt(0) - 65; })); }
  function flagSources(code) {
    var hex = code.toUpperCase().split("").map(function (ch) { return (0x1f1e6 + ch.charCodeAt(0) - 65).toString(16); }).join("-");
    return ["https://flagcdn.com/w80/" + code + ".png", "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/" + hex + ".svg"];
  }
  function eggCountries() {
    egg("countries", "egg.countries"); play("sparkle");
    var places = (D.travel || []).map(function (c) { return { name: c.title, code: flagCode(c) }; }).filter(function (c) { return c.code; });
    if (reduce || !places.length) return;
    var codes = [], imgs = {}, started = false, left;
    places.forEach(function (c) { if (codes.indexOf(c.code) < 0) codes.push(c.code); });
    left = codes.length;
    function go() {
      if (started) return; started = true;
      var total = (D.travel || []).length, label = total + " " + tr("travel.countries");
      stage(6200, function () {
        var ps = [];
        for (var i = 0; i < 78; i++) {
          var pl = places[i % places.length];
          ps.push({ code: pl.code, x: Math.random() * innerWidth, y: -60 - Math.random() * innerHeight * 1.1, vy: 2.2 + Math.random() * 2.6, sw: 0.7 + Math.random() * 1.2, ph: Math.random() * 6.28, amp: 20 + Math.random() * 36, s: 34 + Math.random() * 28, tilt: 0.25 + Math.random() * 0.45 });
        }
        return { ps: ps };
      }, function (x, t, S) {
        var fade = t > 5400 ? Math.max(0, 1 - (t - 5400) / 800) : 1;
        S.ps.forEach(function (p) {
          p.y += p.vy;
          var sx = p.x + Math.sin(t / 560 * p.sw + p.ph) * p.amp, im = imgs[p.code];
          x.save(); x.globalAlpha = fade; x.translate(sx, p.y); x.rotate(Math.sin(t / 520 * p.sw + p.ph) * p.tilt);
          if (im) {
            var h = p.s * ((im.naturalHeight || 2) / (im.naturalWidth || 3));
            x.drawImage(im, -p.s / 2, -h / 2, p.s, h); x.strokeStyle = "rgba(0,0,0,.28)"; x.lineWidth = 1; x.strokeRect(-p.s / 2, -h / 2, p.s, h);
          } else { x.font = Math.round(p.s) + "px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.fillText(flagEmoji(p.code), 0, p.s * 0.35); }
          x.restore();
        });
        if (t < 4300) {
          var a = Math.min(1, t / 400) * (t > 3600 ? Math.max(0, 1 - (t - 3600) / 700) : 1);
          x.save(); x.globalAlpha = a * fade; x.textAlign = "center"; x.font = "800 " + Math.round(Math.min(innerWidth * 0.09, 64)) + "px system-ui, sans-serif";
          x.lineWidth = 8; x.lineJoin = "round"; x.strokeStyle = "rgba(255,255,255,.95)"; x.strokeText(label, innerWidth / 2, innerHeight * 0.3);
          x.fillStyle = "#ff6b35"; x.fillText(label, innerWidth / 2, innerHeight * 0.3); x.restore();
        }
      });
    }
    function done() { if (--left <= 0) go(); }
    codes.forEach(function (code) {
      var srcs = flagSources(code), k = 0, im = new Image();
      im.onload = function () { imgs[code] = im; done(); };
      im.onerror = function () { if (k < srcs.length) im.src = srcs[k++]; else done(); };
      im.src = srcs[k++];
    });
    setTimeout(go, 1800);
  }
  function matrix() {
    egg("konami", "egg.konami"); play("power"); if (reduce) return;
    var cols, drops = [], fs = 16, chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789<>/{}[]=+*";
    stage(5800, function (c) { cols = Math.ceil(innerWidth / fs); for (var i = 0; i < cols; i++) drops.push(Math.random() * -40); c.style.background = "rgba(5,8,12,.78)"; c.style.transition = "opacity .8s"; return {}; },
      function (x, t, S, c) {
        x.fillStyle = "rgba(5,8,12,.16)"; x.fillRect(0, 0, c.width, c.height); x.font = fs + "px monospace";
        for (var i = 0; i < cols; i++) { x.fillStyle = Math.random() > 0.93 ? "#ffffff" : i % 4 === 0 ? "#ff6b35" : "#00e0a0"; x.fillText(chars.charAt((Math.random() * chars.length) | 0), i * fs, drops[i] * fs); if (drops[i] * fs > c.height && Math.random() > 0.975) drops[i] = 0; drops[i]++; }
        if (t > 5000) c.style.opacity = "0";
      });
  }
  function rainbow() {
    egg("logo", "egg.rainbow"); play("power"); if (reduce) return;
    var root = document.documentElement, t0 = performance.now();
    (function frame(now) {
      var k = (now - t0) / 6500;
      if (k >= 1) { root.style.removeProperty("--primary"); root.style.removeProperty("--cyan"); return; }
      var h = (k * 720) % 360; root.style.setProperty("--primary", "hsl(" + h + ",92%,58%)"); root.style.setProperty("--cyan", "hsl(" + ((h + 150) % 360) + ",92%,52%)");
      requestAnimationFrame(frame);
    })(t0);
  }
  window.siteEggs = { flutter: eggFlutter, laravel: eggLaravel, dart: eggDart, hireme: eggHire, konami: matrix, rainbow: rainbow, countries: eggCountries };
  var buf = "", konami = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"], kpos = 0;
  document.addEventListener("keydown", function (e) {
    if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = (e.key || "").toLowerCase();
    if (k === konami[kpos]) { kpos++; if (kpos === konami.length) { kpos = 0; matrix(); } } else kpos = k === konami[0] ? 1 : 0;
    if (k.length === 1) {
      buf = (buf + k).slice(-12);
      if (/flutter$/.test(buf)) { buf = ""; eggFlutter(); }
      else if (/laravel$/.test(buf)) { buf = ""; eggLaravel(); }
      else if (/dart$/.test(buf)) { buf = ""; eggDart(); }
      else if (/hireme$/.test(buf)) { buf = ""; eggHire(); }
      else if (/countries$/.test(buf)) { buf = ""; eggCountries(); }
    }
  });
  var logo = document.querySelector(".logo-nz"), taps = [];
  if (logo && logo.closest("a")) logo.closest("a").addEventListener("click", function () {
    var now = Date.now(); taps = taps.filter(function (t) { return now - t < 2200; }); taps.push(now);
    if (taps.length >= 3) { taps = []; rainbow(); }
    else if (taps.length === 2) toast(tr("egg.logo2"));
  });

  /* code-style hint line (typewriter): shows visitors that there are hidden things. Mounted in the footer and under the terminal */
  var hintUpdaters = [];
  hintCount = function () { hintUpdaters.forEach(function (u) { u(); }); };
  function mountHint(host, before) {
    if (!host) return;
    var box = document.createElement("div"); box.className = "egg-hint"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<span class="eh-pre">&gt;</span> <span class="eh-text"></span><span class="eh-cur">▌</span>';
    if (before) host.insertBefore(box, before); else host.appendChild(box);
    var el = box.querySelector(".eh-text"), n = 0, idx = 0, run = false, timer = null;
    var lines = [function () { return "// psst… this site has hidden things  [" + foundList().length + "/" + EGGS.length + "]"; }, "// hint: type a framework I love", "// hint: type a language I code in", "// hint: tap the logo a few times", "// hint: ↑ ↑ ↓ ↓ ← → ← → B A", "// hint: type what I'd love to hear from you", "// hint: type what I collect when I travel", "// hint: the terminal knows a few secret commands"];
    function text() { var l = lines[idx % lines.length]; return typeof l === "function" ? l() : l; }
    hintUpdaters.push(function () { if (reduce || idx % lines.length === 0) el.textContent = text(); });
    if (reduce) { el.textContent = text(); return; }
    function type() { if (!run) return; var s = text(); if (n < s.length) { n++; el.textContent = s.slice(0, n); timer = setTimeout(type, 42); } else timer = setTimeout(erase, 2600); }
    function erase() { if (!run) return; if (n > 0) { n--; el.textContent = text().slice(0, n); timer = setTimeout(erase, 18); } else { idx++; timer = setTimeout(type, 350); } }
    new IntersectionObserver(function (es) { run = es[0].isIntersecting; clearTimeout(timer); if (run) type(); }, { threshold: 0.3 }).observe(box);
  }
  mountHint(document.querySelector("footer"));
  mountHint(document.querySelector("#terminal .term-wrap"));
  try {
    console.log("%cHalo, developer 👋", "font:700 20px system-ui;color:#ff6b35");
    console.log("%cLagi cari freelance / magang / kerja remote. Email: " + ((D.settings && D.settings.contact && D.settings.contact.email) || "urneizzhe@gmail.com") + "\n%cPsst… coba ketik “flutter”, atau kode Konami.", "color:#00c9e0;font:600 13px system-ui", "color:#888;font:12px system-ui");
  } catch (x) { /* ignore */ }
})();
