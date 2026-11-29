/**
 * Author: Abdul Khan
 * Date: 2026-11-29
 * Purpose: Single source of truth for CodeNest public business contact details.
 * Description: Email, WhatsApp and phone values used by every contact link, text and the enquiry form. Empty values are treated as "not configured" and the matching contact option is hidden instead of showing fake details.
 * Reference: CodeNest website fixes
 *
 * OWNER ACTION REQUIRED before launch - fill in the three values below:
 *   whatsappNumber : country code + number, digits only, no "+" or spaces (e.g. 91 followed by the 10-digit number)
 *   email          : the public business email address
 *   phoneDisplay   : the phone number exactly as it should appear on the page; leave "" to hide the phone link
 *   phoneDial      : same phone number for tel: links, digits with a leading "+"; leave "" to hide the phone link
 * Do not commit placeholder-looking fake values; keep "" until the real value is confirmed.
 */
window.CODENEST_SITE = Object.freeze({
  whatsappNumber: "918976900627",
  email: "abdulkhanrab@gmail.com",
  phoneDisplay: "",
  phoneDial: "",
  location: "Mumbai, India"
});
