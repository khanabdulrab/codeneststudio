/**
 * Author: Abdul Khan
 * Date: 2026-11-29
 * Purpose: Keep optional analytics explicit without inventing an owner measurement ID.
 * Description: GA4 stays disabled while ga4MeasurementId is an empty string. OWNER ACTION: paste the real measurement ID (format G-XXXXXXXXXX) from your GA4 property to enable it, then review the Analytics section of /privacy-policy/.
 * Reference: CodeNest website fixes
 */
window.CODENEST_TRACKING = Object.freeze({
  ga4MeasurementId: ""
});
