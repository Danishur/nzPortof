/* CV popup: renders window.PORTFOLIO_DATA.cv (edit via admin.html -> tab CV) */
(function () {
  "use strict";
  var root, lastFocus;
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function http(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function short(u) { return String(u).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""); }
  function a(u, label) {
    return http(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(label || short(u)) + "</a>" : esc(label || "");
  }
  function ul(arr) {
    arr = (arr || []).filter(Boolean);
    return arr.length ? "<ul>" + arr.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" : "";
  }
  function sec(title, body) { return body ? '<section><h2 class="cvp-h">' + esc(title) + "</h2>" + body + "</section>" : ""; }
  function item(role, org, period, tech, bullets, link) {
    return '<div class="cvp-item"><div class="cvp-row"><div><span class="cvp-role">' + esc(role) + "</span>" +
      (org ? ' <span class="cvp-org">— ' + esc(org) + "</span>" : "") + "</div>" +
      (period ? '<div class="cvp-period">' + esc(period) + "</div>" : "") + "</div>" +
      (tech ? '<div class="cvp-tech">' + esc(tech) + "</div>" : "") + ul(bullets) +
      (http(link) ? '<div class="cvp-link">' + a(link) + "</div>" : "") + "</div>";
  }
  function render(cv) {
    var p = cv.profile || {};
    var contacts = [];
    if (p.phone) contacts.push('<a href="tel:' + esc(String(p.phone).replace(/[^+\d]/g, "")) + '">' + esc(p.phone) + "</a>");
    if (p.email) contacts.push('<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a>");
    if (p.location) contacts.push("<span>" + esc(p.location) + "</span>");
    (p.links || []).forEach(function (l) { if (http(l.url)) contacts.push(a(l.url, l.label)); });
    var h = '<header><h1 class="cvp-name">' + esc(p.name) + "</h1>" +
      (p.headline ? '<div class="cvp-headline">' + esc(p.headline) + "</div>" : "") +
      (contacts.length ? '<div class="cvp-contacts">' + contacts.join("") + "</div>" : "") + "</header>";
    h += sec("Profile", cv.summary ? "<p>" + esc(cv.summary) + "</p>" : "");
    h += sec("Technical Skills", (cv.skills || []).length ? '<p class="cvp-skills">' + (cv.skills || []).map(esc).join(" · ") + "</p>" : "");
    h += sec("Education", (cv.education || []).map(function (e) { return item(e.title, "", e.period, "", e.bullets); }).join(""));
    h += sec("Projects", (cv.projects || []).map(function (e) { return item(e.title, "", e.period, e.tech, e.bullets, e.link); }).join(""));
    h += sec("Experience", (cv.experience || []).map(function (e) { return item(e.title, e.org, e.period, e.tech, e.bullets, e.link); }).join(""));
    h += sec("Soft Skills", (cv.softSkills || []).length ? '<p class="cvp-skills">' + (cv.softSkills || []).map(esc).join(" · ") + "</p>" : "");
    h += sec("Training & Certifications", (cv.certifications || []).map(function (c) {
      var line = [c.title, c.detail].filter(Boolean).join(" — ");
      return '<div class="cvp-item"><div class="cvp-row"><span class="cvp-role">' + esc(c.issuer) + "</span>" +
        (c.date ? '<span class="cvp-period">' + esc(c.date) + "</span>" : "") + "</div>" +
        (line ? "<ul><li>" + (http(c.link) ? a(c.link, line) : esc(line)) + "</li></ul>" : "") + "</div>";
    }).join(""));
    return h;
  }
  function build() {
    root = document.createElement("div");
    root.className = "cvx";
    root.id = "cvModal";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Curriculum Vitae");
    root.innerHTML =
      '<div class="cvx-bar"><span class="cvx-title">Curriculum Vitae</span><div class="cvx-acts">' +
      '<button type="button" class="cvx-btn" id="cvDl"><i class="fas fa-download"></i> PDF</button>' +
      '<button type="button" class="cvx-btn" id="cvPrint" aria-label="Print" title="Print"><i class="fas fa-print"></i></button>' +
      '<button type="button" class="cvx-btn" id="cvClose" aria-label="Close"><i class="fas fa-times"></i></button></div></div>' +
      '<div class="cvx-scroll"><article class="cv-paper" id="cvPaper"></article></div>';
    document.body.appendChild(root);
    root.addEventListener("mousedown", function (e) {
      if (e.target === root || e.target.classList.contains("cvx-scroll")) window.closeCVModal();
    });
    root.querySelector("#cvClose").addEventListener("click", function () { window.closeCVModal(); });
    root.querySelector("#cvPrint").addEventListener("click", function () { window.print(); });
    root.querySelector("#cvDl").addEventListener("click", function () { if (window.downloadCV) window.downloadCV(); else window.print(); });
  }
  window.openCVModal = function () {
    if (!root) build();
    var cv = (window.PORTFOLIO_DATA || {}).cv;
    root.querySelector("#cvPaper").innerHTML = cv ? render(cv) : "<p>CV belum diisi.</p>";
    lastFocus = document.activeElement;
    root.classList.add("open");
    document.body.style.overflow = "hidden";
    root.querySelector(".cvx-scroll").scrollTop = 0;
    root.querySelector("#cvClose").focus();
  };
  window.closeCVModal = function () {
    if (!root) return;
    root.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  if (/[?&]cv=1/.test(location.search)) window.addEventListener("load", function () { setTimeout(window.openCVModal, 600); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root && root.classList.contains("open")) window.closeCVModal();
  });
})();
