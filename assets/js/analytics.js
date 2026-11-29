/**
 * Author: Abdul Khan
 * Date: 2026-11-29
 * Purpose: Measure key enquiry actions only after the owner configures a genuine GA4 measurement ID.
 * Description: Loads GA4 only for a valid configured ID. Sends event names with no parameters, so no form contents, contact values or other personal data reach Google Analytics. Events: whatsapp_click, email_click, phone_click, project_enquiry_cta_click, enquiry_handoff_success.
 * Reference: CodeNest website fixes
 */
(() => {
  "use strict";
  const tracking = window.CODENEST_TRACKING || {};
  const measurementId = String(tracking.ga4MeasurementId || "").trim();
  const enabled = /^G-[A-Z0-9]{6,}$/i.test(measurementId);
  if (!enabled) return; // GA4 stays off until a real ID is supplied in config/tracking.js.

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(script);

  // Event names only: never attach form values, emails, phone numbers or message text.
  const track = (eventName) => window.gtag("event", eventName);

  const isContactCta = (url) => {
    if (url.origin !== window.location.origin) return false;
    return url.pathname === "/contact/" || url.hash === "#contact";
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.startsWith("https://wa.me/")) { track("whatsapp_click"); return; }
    if (href.startsWith("mailto:")) { track("email_click"); return; }
    if (href.startsWith("tel:")) { track("phone_click"); return; }
    let url;
    try { url = new URL(href, window.location.href); } catch (error) { return; }
    if (isContactCta(url)) track("project_enquiry_cta_click");
  });

  // Fired by the enquiry form (assets/js/home.js) once WhatsApp or email has been opened. Carries no detail.
  document.addEventListener("codenest:enquiry-handoff", () => track("enquiry_handoff_success"));
})();
