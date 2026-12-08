/* Shared behaviour for sub pages (projects.html / experience.html) */
(function () {
  var html = document.documentElement;
  html.setAttribute("data-theme", localStorage.getItem("theme") || "light");
  var tb = document.getElementById("themeBtn");
  if (tb) tb.addEventListener("click", function () {
    var n = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", n);
    localStorage.setItem("theme", n);
  });
  var hb = document.getElementById("hamburgerBtn"), dr = document.getElementById("mobileDrawer"),
      ov = document.getElementById("navOverlay"), dc = document.getElementById("drawerClose");
  function open() {
    dr.classList.add("open"); ov.style.display = "block";
    requestAnimationFrame(function () { ov.classList.add("visible"); });
    hb.classList.add("open"); document.body.style.overflow = "hidden";
  }
  function close() {
    dr.classList.remove("open"); ov.classList.remove("visible"); hb.classList.remove("open");
    document.body.style.overflow = ""; setTimeout(function () { ov.style.display = ""; }, 350);
  }
  if (hb && dr) { hb.addEventListener("click", open); dc.addEventListener("click", close); ov.addEventListener("click", close); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && dr && dr.classList.contains("open")) close(); });
  var hd = document.getElementById("mainHeader");
  addEventListener("scroll", function () { if (hd) hd.classList.toggle("scrolled", scrollY > 10); }, { passive: true });
  var ro = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); ro.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(function (r) { ro.observe(r); });
})();
