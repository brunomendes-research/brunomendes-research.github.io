/* Progressive enhancement: theme, mobile navigation and section tracking. */
(function () {
  "use strict";
  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const theme = document.getElementById("theme-toggle");
  const menu = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!header || !theme || !menu || !nav) return;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const compact = window.matchMedia("(max-width: 1080px)");
  const navLinks = Array.from(nav.querySelectorAll("a[href^='#']"));
  const sections = navLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  root.classList.add("js-ready");
  theme.hidden = false;
  menu.hidden = false;
  function currentTheme() { return root.dataset.theme || (system.matches ? "dark" : "light"); }
  function updateTheme() {
    const current = currentTheme();
    const next = current === "dark" ? "light" : "dark";
    theme.dataset.next = next;
    theme.querySelector(".theme-label").textContent = next === "light" ? "Light mode" : "Dark mode";
    theme.setAttribute("aria-label", "Switch to " + next + " theme");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = current === "dark" ? "#0c1420" : "#f7f9fc";
  }
  theme.addEventListener("click", () => {
    root.dataset.theme = currentTheme() === "dark" ? "light" : "dark";
    try { localStorage.setItem("academic-theme", root.dataset.theme); } catch (_) {}
    updateTheme();
  });
  function headerOffset() {
    const rowHeight = Math.max(68, Math.ceil(header.getBoundingClientRect().height));
    if (!nav.classList.contains("is-open")) root.style.setProperty("--header-height", rowHeight + "px");
  }
  function setMenu(open, restoreFocus) {
    const expanded = Boolean(open && compact.matches);
    nav.classList.toggle("is-open", expanded);
    menu.setAttribute("aria-expanded", String(expanded));
    menu.setAttribute("aria-label", expanded ? "Close navigation" : "Open navigation");
    headerOffset();
    if (!expanded && restoreFocus) menu.focus();
  }
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true", false));
  navLinks.forEach(link => link.addEventListener("click", () => {
    if (compact.matches) setMenu(false, false);
  }));
  header.querySelector(".brand").addEventListener("click", () => setMenu(false, false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) setMenu(false, true);
  });
  document.addEventListener("pointerdown", event => {
    if (!header.contains(event.target) && nav.classList.contains("is-open")) setMenu(false, false);
  });
  function activeSection() {
    const offset = (parseFloat(getComputedStyle(root).getPropertyValue("--header-height")) || 76) + 40;
    let active = "";
    for (const section of sections) if (section.getBoundingClientRect().top <= offset) active = section.id;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && sections.length) active = sections[sections.length - 1].id;
    for (const link of navLinks) {
      if (link.hash === "#" + active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  let pending = false;
  function requestActive() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; activeSection(); });
  }
  function resize() { if (!compact.matches) setMenu(false, false); headerOffset(); requestActive(); }
  if (system.addEventListener) system.addEventListener("change", updateTheme);
  if (compact.addEventListener) compact.addEventListener("change", resize);
  window.addEventListener("resize", resize, {passive:true});
  window.addEventListener("scroll", requestActive, {passive:true});
  if ("ResizeObserver" in window) new ResizeObserver(() => { headerOffset(); requestActive(); }).observe(header);
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  updateTheme(); resize(); activeSection();
})();
