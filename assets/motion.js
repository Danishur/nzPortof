/* ═══════════════════════════════════════
         GEN-Z MOTION LAYER
      ═══════════════════════════════════════ */
      (function () {
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
        const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

        /* 1. Scroll progress bar + timeline line */
        const bar = document.getElementById("scrollProgress");
        const timeline = document.querySelector(".timeline");
        function onScroll() {
          const max = document.documentElement.scrollHeight - innerHeight;
          if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
          if (timeline && !reduce) {
            const r = timeline.getBoundingClientRect();
            const p = clamp((innerHeight * 0.65 - r.top) / r.height, 0, 1);
            timeline.style.setProperty("--tl", p);
          }
        }
        addEventListener("scroll", onScroll, { passive: true });
        addEventListener("resize", onScroll, { passive: true });
        onScroll();

        /* 2. Hero title: split into letters */
        const h = document.querySelector(".hero-title");
        if (h && !reduce) {
          h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
          let idx = 0;
          const walk = (node) => {
            [...node.childNodes].forEach((n) => {
              if (n.nodeType === 3) {
                const frag = document.createDocumentFragment();
                n.textContent.split(/(\s+)/).forEach((tok) => {
                  if (!tok) return;
                  if (/^\s+$/.test(tok)) {
                    frag.appendChild(document.createTextNode(" "));
                    return;
                  }
                  const word = document.createElement("span");
                  word.className = "word";
                  word.setAttribute("aria-hidden", "true");
                  [...tok].forEach((ch) => {
                    const s = document.createElement("span");
                    s.className = "char";
                    s.textContent = ch;
                    s.style.setProperty("--i", idx++);
                    word.appendChild(s);
                  });
                  frag.appendChild(word);
                });
                n.replaceWith(frag);
              } else if (n.nodeType === 1 && n.tagName !== "BR") {
                walk(n);
              }
            });
          };
          walk(h);
          const l2 = h.querySelector(".line2");
          if (l2) {
            l2.classList.add("split");
            const cs = l2.querySelectorAll(".char");
            cs.forEach((c, k) => c.style.setProperty("--t", cs.length > 1 ? k / (cs.length - 1) : 0));
          }
          const all = h.querySelectorAll(".char");
          const last = all[all.length - 1];
          if (last) last.addEventListener("animationend", () => h.classList.add("done"), { once: true });
          setTimeout(() => h.classList.add("done"), 2500);
        }

        /* 3. Count-up numbers */
        const countIO = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (!en.isIntersecting) return;
              const el = en.target;
              countIO.unobserve(el);
              const target = parseInt(el.dataset.count, 10);
              const suffix = el.dataset.suffix || "";
              if (reduce) { el.textContent = target + suffix; return; }
              const t0 = performance.now();
              const dur = 1400;
              (function tick(now) {
                const t = clamp((now - t0) / dur, 0, 1);
                const e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
                el.textContent = Math.round(target * e) + suffix;
                if (t < 1) requestAnimationFrame(tick);
              })(t0);
            });
          },
          { threshold: 0.4 },
        );
        document.querySelectorAll("[data-count]").forEach((el) => {
          el.textContent = "0" + (el.dataset.suffix || "");
          countIO.observe(el);
        });

        /* 4. Scroll-reactive marquee */
        const rows = [...document.querySelectorAll(".marquee-row")].map((row, i) => {
          const words = row.dataset.words.split("|");
          const set = document.createElement("div");
          set.className = "marquee-set";
          words.forEach((w, k) => {
            const it = document.createElement("span");
            it.className = "marquee-item" + ((k + i) % 2 ? " fill" : "");
            it.innerHTML = w + ' <span class="star">✦</span>';
            set.appendChild(it);
          });
          for (let c = 0; c < 4; c++) row.appendChild(set.cloneNode(true));
          return { el: row, x: 0, dir: i % 2 ? -1 : 1, w: 0 };
        });
        function measure() { rows.forEach((r) => (r.w = r.el.firstElementChild.offsetWidth)); }
        addEventListener("load", measure);
        addEventListener("resize", measure);
        measure();
        let lastY = scrollY, vel = 0, mqPrev = 0;
        const MARQUEE_BASE = 38; /* px per second: calm drift. Lower = slower */
        let mqVisible = true, mqLast = 0;
        const mqEl = document.querySelector(".marquee-wrap");
        if (mqEl) new IntersectionObserver((es) => { mqVisible = es[0].isIntersecting; if (!mqVisible) mqPrev = 0; }, { rootMargin: "80px" }).observe(mqEl);
        function marqueeLoop(now) {
          requestAnimationFrame(marqueeLoop);
          if (!mqVisible) return;
          if (!finePointer && now - mqLast < 33) return;
          mqLast = now;
          const dt = mqPrev ? Math.min(64, now - mqPrev) : 16;
          mqPrev = now;
          const dy = scrollY - lastY;
          lastY = scrollY;
          vel += (dy / dt * 1000 - vel) * 0.1; /* scroll speed, px/s */
          const boost = Math.min(Math.abs(vel), 2400) * 0.08; /* gentle speed-up while scrolling */
          const skew = finePointer ? clamp(vel * -0.004, -6, 6) : 0;
          rows.forEach((r) => {
            if (!r.w) return;
            r.x -= r.dir * (MARQUEE_BASE + boost) * dt / 1000;
            if (r.x <= -r.w) r.x += r.w;
            if (r.x > 0) r.x -= r.w;
            r.el.style.transform = "translate3d(" + r.x + "px,0,0) skewX(" + skew + "deg)";
          });
        }
        if (!reduce) marqueeLoop();
        else rows.forEach((r) => r.el.style.transform = "translate3d(0,0,0)");

        /* 5. Text scramble ("code" glitch) - hover on desktop, tap + scroll-in on touch devices */
        const glyphs = "!<>-_\\/[]{}=+*^?#01";
        /* Atur kecepatan efek di sini: SCRAMBLE_SPEED 1 = normal, 1.5 = lebih lambat, 0.7 = lebih cepat */
        const SCRAMBLE_SPEED = finePointer ? 2.2 : 1.4; /* laptop = lebih pelan, HP tetap */
        const SCRAMBLE_MAX = finePointer ? 2100 : 1300;
        const SCRAMBLE_BASE = 550; // ms dasar
        const SCRAMBLE_PER_CHAR = 35; // ms tambahan per huruf
        const SEL = [
          ".nav-link", ".drawer-link", ".marquee-item", ".btn", ".cvx-btn", ".filter-btn", ".github-btn", ".exp-link", ".back-link",
          ".tech-tag", ".exp-tag", ".proj-badge", ".lang-option", ".drawer-soc-label",
          "a", "button", "label", "[role=button]", ".hero-badge", ".exp-date-badge", ".exp-type", ".hero-stat-label", ".about-stat-label",
        ].join(",");
        const HOSTS = [
          [".project-card", ".project-title"], [".exp-card", ".exp-title"], [".jr-row", ".jr-title"], [".hl-item", "h4"],
          [".skill-item", "span:not(.skill-pct)"], [".skill-item2", "span:not(.skill-pct)"],
        ];
        function textNodes(el) {
          const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() && !(n.parentElement && n.parentElement.closest(".star")) ? 1 : 2) });
          const out = [];
          while (w.nextNode()) out.push(w.currentNode);
          return out;
        }
        function scramble(el) {
          if (!el || reduce || el._s || document.documentElement.dir === "rtl") return;
          const nodes = textNodes(el);
          if (!nodes.length) return;
          const finals = nodes.map((n) => n.nodeValue);
          if (finals.reduce((a, t) => a + t.trim().length, 0) > 60) return;
          el._s = true;
          const lock = getComputedStyle(el).display !== "inline";
          if (lock) el.style.minWidth = el.offsetWidth + "px";
          const t0 = performance.now();
          const len = finals.reduce((n, t) => n + t.trim().length, 0);
          const dur = Math.min(SCRAMBLE_MAX, (SCRAMBLE_BASE + len * SCRAMBLE_PER_CHAR) * SCRAMBLE_SPEED);
          const iv = setInterval(() => {
            const p = Math.min(1, (performance.now() - t0) / dur);
            nodes.forEach((n, k) => {
              if (!n.isConnected) return;
              const t = finals[k];
              n.nodeValue = p >= 1 ? t : [...t].map((c, i) => (/\s/.test(c) || i < p * t.length ? c : glyphs[(Math.random() * glyphs.length) | 0])).join("");
            });
            if (p >= 1) {
              clearInterval(iv);
              el._s = false;
              if (lock) el.style.minWidth = "";
            }
          }, 45);
        }
        window.codeScramble = scramble;
        function trigger(e) {
          const rel = e.relatedTarget;
          const t = e.target.closest ? e.target.closest(SEL) : null;
          if (t && !(rel && t.contains(rel))) scramble(t);
          HOSTS.forEach(([host, tgt]) => {
            const h = e.target.closest ? e.target.closest(host) : null;
            if (h && !(rel && h.contains(rel))) scramble(h.querySelector(tgt));
          });
        }
        if (!reduce) {
          document.addEventListener("pointerover", (e) => { if (e.pointerType !== "touch") trigger(e); }, true);
          document.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") trigger(e); }, true);
          const viewIO = new IntersectionObserver((es) => {
            es.forEach((e) => { if (e.isIntersecting) { scramble(e.target); viewIO.unobserve(e.target); } });
          }, { threshold: 0.6 });
          const targets = finePointer
            ? ".section-kicker"
            : ".section-kicker";
          document.querySelectorAll(targets).forEach((k) => viewIO.observe(k));
        }

        if (!finePointer || reduce) return;

        /* 6. 3D tilt + spotlight */
        document.querySelectorAll(".project-card, .exp-card, .hl-item").forEach((card) => {
          card.classList.add("glow-card");
          const isProj = card.classList.contains("project-card");
          const isExp = card.classList.contains("exp-card");
          card.addEventListener("mousemove", (e) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            card.style.setProperty("--mx", px * 100 + "%");
            card.style.setProperty("--my", py * 100 + "%");
            const rx = (0.5 - py) * 9;
            const ry = (px - 0.5) * 11;
            const lift = isProj ? -8 : isExp ? 0 : -3;
            const sx = isExp ? 6 : 0;
            card.style.transition = "transform .12s ease-out, opacity .6s, box-shadow .3s, border-color .3s";
            card.style.transitionDelay = "0s";
            card.style.transform =
              "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translate(" + sx + "px," + lift + "px)";
          });
          card.addEventListener("mouseleave", () => {
            card.style.transition = "transform .55s cubic-bezier(.2,.9,.2,1), opacity .6s, box-shadow .3s, border-color .3s";
            card.style.transform = "";
            setTimeout(() => { card.style.transition = ""; card.style.transitionDelay = ""; }, 600);
          });
        });

        /* 7. Magnetic buttons (uses the `translate` property so it never fights transform) */
        document.querySelectorAll(".btn, .soc-btn, .footer-soc, .filter-btn, .theme-btn, .drawer-soc").forEach((el) => {
          el.addEventListener("mousemove", (e) => {
            const r = el.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.28;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
            el.style.translate = dx + "px " + dy + "px";
          });
          el.addEventListener("mouseleave", () => (el.style.translate = ""));
        });

        /* 8. Hero depth parallax */
        const hero = document.getElementById("home");
        if (!hero) return;
        const layers = [
          [".hero-photo-wrap", 8],
          [".orb-flutter", 22],
          [".orb-react", -18],
          [".orb-code", 28],
          [".spin-badge", -12],
        ].map(([s, d]) => ({ el: hero.querySelector(s), d })).filter((l) => l.el);
        hero.addEventListener("mousemove", (e) => {
          const r = hero.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
          layers.forEach((l) => (l.el.style.translate = nx * l.d + "px " + ny * l.d + "px"));
        });
        hero.addEventListener("mouseleave", () => layers.forEach((l) => (l.el.style.translate = "")));
      })();
