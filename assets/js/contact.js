/**
 * Author: Abdul Khan
 * Date: 2026-11-29
 * Purpose: Make every email, WhatsApp and phone link use the one business configuration in config/site.js.
 * Description: Fills [data-contact-link] and [data-contact-text] elements from window.CODENEST_SITE and keeps unconfigured channels hidden, so no placeholder or fake detail is ever shown. Exposes window.CodeNestContact for the enquiry form.
 * Reference: CodeNest website fixes
 */
(() => {
  "use strict";
  const cfg = window.CODENEST_SITE || {};
  const whatsapp = String(cfg.whatsappNumber || "").trim();
  const email = String(cfg.email || "").trim();
  const phoneDial = String(cfg.phoneDial || "").trim();
  const phoneDisplay = String(cfg.phoneDisplay || "").trim();

  const ready = {
    whatsapp: /^\d{8,15}$/.test(whatsapp),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    phone: /^\+\d{8,15}$/.test(phoneDial) && phoneDisplay !== ""
  };

  const hrefs = {
    whatsapp: () => `https://wa.me/${whatsapp}`,
    email: () => `mailto:${email}`,
    phone: () => `tel:${phoneDial}`
  };
  const texts = {
    email: () => email,
    phone: () => phoneDisplay,
    whatsapp: () => phoneDisplay || "WhatsApp"
  };

  const bind = () => {
    document.querySelectorAll("[data-contact-link]").forEach((link) => {
      const kind = link.dataset.contactLink;
      if (!ready[kind]) { link.hidden = true; return; }
      link.href = hrefs[kind]();
      link.hidden = false;
    });
    document.querySelectorAll("[data-contact-text]").forEach((node) => {
      const kind = node.dataset.contactText;
      if (ready[kind]) node.textContent = texts[kind]();
    });
    const anyReady = ready.whatsapp || ready.email || ready.phone;
    document.querySelectorAll("[data-contact-empty]").forEach((node) => { node.hidden = anyReady; });
    document.querySelectorAll("[data-contact-needs]").forEach((node) => {
      node.hidden = !node.dataset.contactNeeds.split(" ").some((kind) => ready[kind]);
    });
    const year = document.querySelector("#copyrightYear");
    if (year) year.textContent = String(new Date().getFullYear());
  };

  window.CodeNestContact = Object.freeze({
    ready,
    whatsappUrl: (text) => `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`,
    mailtoUrl: (subject, body) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    email
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
