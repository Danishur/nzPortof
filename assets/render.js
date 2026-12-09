/* Renders projects & experience from data.js (edit via admin.html) */
(function () {
  "use strict";
  var D = window.PORTFOLIO_DATA || {};
  var projects = D.projects || [];
  var experience = D.experience || [];
  var S = D.settings || {};
  var binders = [];

  function getLang() { return localStorage.getItem("lang") || "id"; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(v) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    var l = getLang();
    return v[l] || v.en || v.id || Object.values(v).find(Boolean) || "";
  }
  function link(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function src(u) { return u && !/^\s*(javascript|data|vbscript):/i.test(u) ? u : ""; }
  function color(c, d) { return /^#[0-9a-f]{3,8}$/i.test(c || "") ? c : d; }
  function bind(el, fn) {
    if (!el) return;
    el.textContent = fn();
    binders.push({ el: el, fn: fn });
  }
  function refresh() {
    binders.forEach(function (b) { if (b.el.isConnected) b.el.textContent = b.fn(); });
  }
  window.addEventListener("langchange", refresh);

  function delay(i) { return i % 3 ? " reveal-delay-" + (i % 3) : ""; }

  function projectCard(p, i) {
    var el = document.createElement("div");
    el.className = "project-card reveal" + delay(i);
    el.dataset.category = p.category || "other";
    el.id = "proj-" + p.id;
    var primary = link(p.demo) || link(p.github);
    var hasImg = !!src(p.image);
    var media = hasImg
      ? '<img src="' + esc(p.image) + '" alt="" loading="lazy" />'
      : '<i class="' + esc(p.icon || "fas fa-folder-open") + ' ph-icon"></i>';
    var phStyle = hasImg ? "" :
      ' style="background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.2),transparent 55%),linear-gradient(135deg,' +
      color(p.color1, "#0a2540") + "," + color(p.color2, "#0891b2") + ')"';
    var badge = p.badge && p.badge.label
      ? '<div class="proj-badge">' + (p.badge.icon ? '<i class="' + esc(p.badge.icon) + '"></i>' : "") + esc(p.badge.label) + "</div>" : "";
    var tags = (p.tags || []).map(function (x) { return '<span class="tech-tag">' + esc(x) + "</span>"; }).join("");
    var foot = "";
    if (link(p.demo)) foot += '<a href="' + esc(p.demo) + '" class="github-btn" target="_blank" rel="noopener"><i class="fas fa-globe"></i><span data-i18n="proj.visit">Visit Website</span></a>';
    if (link(p.github)) foot += '<a href="' + esc(p.github) + '" class="github-btn" target="_blank" rel="noopener"><i class="fab fa-github"></i><span data-i18n="proj.source">Source Code</span></a>';
    el.innerHTML =
      '<div class="project-img' + (hasImg ? "" : " ph") + '"' + phStyle + ">" + media +
      (p.isNew ? '<div class="new-sticker">NEW</div>' : "") +
      (primary ? '<div class="project-overlay"><a href="' + esc(primary) + '" target="_blank" rel="noopener" class="proj-link-btn" aria-label="Open"><i class="fas fa-external-link-alt"></i></a></div>' : "") +
      badge + "</div>" +
      '<div class="project-body"><h3 class="project-title"></h3><p class="project-desc"></p>' +
      '<div class="tech-tags">' + tags + "</div>" +
      (foot ? '<div class="project-footer" style="display:flex;gap:10px;flex-wrap:wrap">' + foot + "</div>" : "") + "</div>";
    bind(el.querySelector(".project-title"), function () { return t(p.title); });
    bind(el.querySelector(".project-desc"), function () { return t(p.desc); });
    var im = el.querySelector("img");
    if (im) bind({ isConnected: true, set textContent(v) { im.alt = v; } }, function () { return t(p.title); });
    return el;
  }

  function statEl(st) {
    var span = document.createElement("span");
    span.className = "exp-stat";
    var ic = st.icon ? '<i class="' + esc(st.icon) + ' exp-icon"></i>' : "";
    if (link(st.url)) {
      span.innerHTML = '<a class="exp-link" href="' + esc(st.url) + '" target="_blank" rel="noopener">' + ic + "<span></span></a>";
      bind(span.querySelector("span"), function () { return t(st.label) || t(st.value); });
    } else {
      span.innerHTML = ic + "<strong></strong>" + (st.label ? "<span></span>" : "");
      bind(span.querySelector("strong"), function () { return t(st.value); });
      if (st.label) bind(span.querySelector("span"), function () { return t(st.label); });
    }
    return span;
  }

  function expItem(e, i) {
    var el = document.createElement("div");
    el.className = "timeline-item reveal" + delay(i);
    el.id = "exp-" + e.id;
    var tags = (e.tags || []).map(function (x) { return '<span class="exp-tag">' + esc(x) + "</span>"; }).join("");
    el.innerHTML =
      '<div class="timeline-dot"></div><div class="exp-card"><div class="exp-header exp-header-left"><div>' +
      '<div class="exp-title"></div><div class="exp-company exp-company-left">' +
      (e.icon ? '<i class="' + esc(e.icon) + '"></i>' : "") + esc(e.company) + "</div></div>" +
      '<div class="exp-meta exp-meta-left"><div class="exp-date-badge"><i class="fas fa-calendar-alt"></i>' + esc(e.date) + "</div>" +
      '<div class="exp-type"></div>' +
      (e.ongoing ? '<div class="live-tag"><span class="dot-green"></span><span data-i18n="exp.stat.ongoing">Ongoing</span></div>' : "") +
      '</div></div><p class="exp-desc exp-desc-left"></p><div class="exp-tags">' + tags + '</div><div class="exp-stats"></div></div>';
    bind(el.querySelector(".exp-title"), function () { return t(e.title); });
    bind(el.querySelector(".exp-type"), function () { return t(e.type); });
    bind(el.querySelector(".exp-desc"), function () { return t(e.desc); });
    var box = el.querySelector(".exp-stats");
    (e.stats || []).forEach(function (st) { box.appendChild(statEl(st)); });
    return el;
  }

  function limitFor(box, key, total) {
    if (box.dataset.limit !== "home") return total;
    return Math.max(1, parseInt(S[key], 10) || 3);
  }

  /* projects */
  var grid = document.getElementById("projectsGrid");
  if (grid) {
    var lim = limitFor(grid, "homeProjects", projects.length);
    projects.slice(0, lim).forEach(function (p, i) { grid.appendChild(projectCard(p, i)); });
    var more = document.getElementById("projectsMore");
    if (more) more.style.display = projects.length > lim ? "" : "none";
  }
  /* filter (projects page) */
  var fbox = document.getElementById("projectFilter");
  if (fbox && grid) {
    var cats = [];
    projects.forEach(function (p) { var c = p.category || "other"; if (cats.indexOf(c) < 0) cats.push(c); });
    var known = { flutter: "section.projects.filter.flutter", web: "section.projects.filter.web" };
    var html = '<button class="filter-btn active" data-filter="all" data-i18n="section.projects.filter.all">All Projects</button>';
    cats.forEach(function (c) {
      html += '<button class="filter-btn" data-filter="' + esc(c) + '"' + (known[c] ? ' data-i18n="' + known[c] + '"' : "") + ">" +
        esc(c.charAt(0).toUpperCase() + c.slice(1)) + "</button>";
    });
    fbox.innerHTML = html;
    fbox.addEventListener("click", function (ev) {
      var b = ev.target.closest(".filter-btn");
      if (!b) return;
      fbox.querySelectorAll(".filter-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      var f = b.dataset.filter;
      grid.querySelectorAll(".project-card").forEach(function (c) {
        c.style.display = f === "all" || c.dataset.category === f ? "" : "none";
      });
    });
  }

  /* experience */
  var tl = document.getElementById("timeline");
  if (tl) {
    var lim2 = limitFor(tl, "homeExperience", experience.length);
    experience.slice(0, lim2).forEach(function (e, i) { tl.appendChild(expItem(e, i)); });
    var more2 = document.getElementById("expMore");
    if (more2) more2.style.display = experience.length > lim2 ? "" : "none";
  }

  /* open-to-work badge + hero sticker */
  var otw = S.openToWork, badge = document.getElementById("openBadge");
  if (badge) {
    var until = otw && otw.until ? new Date(otw.until + "T23:59:59") : null;
    var on = !!(otw && otw.enabled && !(until && until < new Date()));
    badge.hidden = !on;
    badge.classList.toggle("amber", on && otw.tone === "amber");
    if (on) bind(document.getElementById("openBadgeText"), function () { return t(otw.text); });
    var sticker = document.querySelector(".spin-badge");
    if (sticker) sticker.style.display = on ? "" : "none";
  }

  /* live counters */
  document.querySelectorAll('[data-stat="projects"]').forEach(function (el) {
    el.dataset.count = projects.length;
    el.textContent = projects.length + (el.dataset.suffix || "");
  });
})();
