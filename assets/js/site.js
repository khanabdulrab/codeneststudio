/**
 * Author: CodeNest Software Studio
 * Date: 2026-11-27
 * Purpose: Keep shared navigation usable across every public route.
 * Description: Opens and closes the responsive navigation with keyboard, outside-click and resize support.
 * Reference: SEO architecture update
 */
(() => {
  "use strict";
  const header = document.querySelector("#siteHeader");
  const menuToggle = document.querySelector("#menuToggle");
  const siteNav = document.querySelector("#siteNav");
  if (!header || !menuToggle || !siteNav) return;

  const mobileNavQuery = window.matchMedia("(max-width: 960px)");
  const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  const setMenuOpen = (isOpen) => {
    siteNav.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  };
  const isMenuOpen = () => menuToggle.getAttribute("aria-expanded") === "true";

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
  menuToggle.addEventListener("click", () => setMenuOpen(!isMenuOpen()));
  siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) { setMenuOpen(false); menuToggle.focus(); }
  });
  document.addEventListener("pointerdown", (event) => {
    if (isMenuOpen() && !header.contains(event.target)) setMenuOpen(false);
  });
  mobileNavQuery.addEventListener("change", (event) => { if (!event.matches) setMenuOpen(false); });
})();
