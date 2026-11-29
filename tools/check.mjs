/**
 * Author: Abdul Khan
 * Date: 2026-11-29
 * Purpose: Automated release checks for the static CodeNest site (metadata, headings, links, assets, JSON-LD, sitemap, placeholders).
 * Description: Dependency-free. Reads config/seo.js and the built HTML, prints PASS/FAIL per check and exits non-zero on any failure. Run after `node tools/build.mjs`: node tools/check.mjs
 * Reference: CodeNest website fixes
 */
import { createRequire } from "node:module";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const seo = createRequire(import.meta.url)(join(root, "config/seo.js"));
const failures = [];
const warnings = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const strip = (s) => decode(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const htmlFile = (p) => join(root, p === "/" ? "index.html" : p.replace(/^\//, "") + "index.html");

const targetExists = (href) => {
  const clean = href.split("#")[0].split("?")[0];
  if (clean === "" ) return true;
  const file = join(root, clean);
  if (clean.endsWith("/")) return existsSync(join(file, "index.html"));
  return existsSync(file) && statSync(file).isFile();
};

const titles = new Map();
const descs = new Map();
const homeHtml = readFileSync(htmlFile("/"), "utf8");
const homeIds = new Set([...homeHtml.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

for (const p of seo.pages) {
  const label = p.path;
  const file = htmlFile(p.path);
  if (!existsSync(file)) { fail(label, "HTML file missing"); continue; }
  const html = readFileSync(file, "utf8");
  const headEnd = html.indexOf("</head>");
  const head = html.slice(0, headEnd);

  // Metadata matches config
  const title = decode((head.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
  const desc = decode((head.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  if (title !== p.title) fail(label, `title differs from config ("${title}")`);
  if (desc !== p.description) fail(label, "meta description differs from config");
  if ((html.match(/<title>/g) || []).length !== 1) fail(label, "must have exactly one <title>");
  if ((head.match(/<meta name="description"/g) || []).length !== 1) fail(label, "must have exactly one meta description");
  if (titles.has(title)) fail(label, `duplicate title with ${titles.get(title)}`); else titles.set(title, label);
  if (descs.has(desc)) fail(label, `duplicate description with ${descs.get(desc)}`); else descs.set(desc, label);
  if (title.length > 65) warn(label, `title is ${title.length} chars (>65 may truncate)`);
  if (desc.length < 70 || desc.length > 165) warn(label, `description is ${desc.length} chars (aim 70-165)`);

  // Canonical / social / robots
  const url = seo.baseUrl + p.path;
  const need = [`<link rel="canonical" href="${url}">`, `<meta property="og:url" content="${url}">`, `og:image" content="${seo.baseUrl}${seo.ogImage.path}"`, `<meta name="twitter:card" content="summary_large_image">`, `name="twitter:image" content="${seo.baseUrl}${seo.ogImage.path}"`];
  need.forEach((n) => { if (!html.includes(n)) fail(label, `missing ${n}`); });
  if (/noindex|nofollow/i.test(html)) fail(label, "contains noindex/nofollow");
  if ((html.match(/rel="canonical"/g) || []).length !== 1) fail(label, "must have exactly one canonical");

  // Headings
  const body = html.slice(headEnd);
  const h1s = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]));
  if (h1s.length !== 1) fail(label, `expected one H1, found ${h1s.length}`);
  else if (h1s[0] !== p.h1) fail(label, `H1 differs from config ("${h1s[0]}")`);
  let last = 0;
  for (const m of body.matchAll(/<h([1-6])[\s>]/g)) {
    const level = Number(m[1]);
    if (last && level > last + 1) fail(label, `heading jumps from h${last} to h${level}`);
    last = level;
  }

  // JSON-LD
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!ldBlocks.length) fail(label, "no JSON-LD");
  const types = [];
  ldBlocks.forEach((m) => {
    try {
      const data = JSON.parse(m[1]);
      (data["@graph"] || [data]).forEach((n) => types.push(n["@type"]));
      if (/example\.(com|org|net)|@example|\.example\b/i.test(JSON.stringify(data))) fail(label, "JSON-LD contains an example/placeholder address");
    } catch (e) { fail(label, `invalid JSON-LD: ${e.message}`); }
  });
  const expect = p.type === "home" ? ["Organization", "WebSite"] : p.type === "service" ? ["BreadcrumbList", "Service", "FAQPage"] : p.type === "article" ? ["BreadcrumbList", "Article"] : ["BreadcrumbList"];
  expect.forEach((t) => { if (!types.includes(t)) fail(label, `missing ${t} schema`); });
  if (html.indexOf("</html>") !== html.lastIndexOf("</html>") || html.slice(html.indexOf("</html>") + 7).trim() !== "") fail(label, "content after </html>");

  // Links and assets
  for (const m of html.matchAll(/<(a|link|script|img|source)\b[^>]*?(?:href|src)="([^"]+)"/g)) {
    const [tag, ref] = [m[1], m[2]];
    if (/^(https?:|mailto:|tel:|data:|#)/.test(ref) && !ref.startsWith(seo.baseUrl)) continue;
    const local = ref.startsWith(seo.baseUrl) ? ref.slice(seo.baseUrl.length) || "/" : ref;
    const isAsset = tag !== "a";
    if (isAsset && !local.startsWith("/")) {
      // Asset files are page-relative (works from file:// too): resolve against the page folder.
      const resolved = join(dirname(file), local.split("?")[0]);
      if (!existsSync(resolved)) fail(label, `broken ${tag} reference: ${ref}`);
      continue;
    }
    if (!local.startsWith("/")) { fail(label, `non-root-relative ${tag} reference: ${ref}`); continue; }
    if (/index\.html/.test(local)) fail(label, `link still uses index.html: ${ref}`);
    if (!targetExists(local)) fail(label, `broken ${tag} reference: ${ref}`);
    const [pathOnly, hash] = local.split("#");
    if (hash && pathOnly === "/" && !homeIds.has(hash)) fail(label, `missing homepage anchor #${hash}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    if (!/\salt="[^"]+"/.test(tag) && !(/\salt=""/.test(tag) && tag.includes('class="brand-mark"'))) fail(label, `img without alt text: ${tag.slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(tag) || !/\sheight="\d+"/.test(tag)) fail(label, `img without width/height: ${tag.slice(0, 80)}`);
  }
  // Placeholders and demo content
  const forbidden = [/user@example\.com/i, /REPLACE_WITH/, /98XXXXXX/, /codenest\.example/i, /NORTHSTAR/i, /example\.com/i];
  forbidden.forEach((re) => { if (re.test(html)) fail(label, `forbidden placeholder ${re}`); });
  if (/\b(wa\.me\/\d|mailto:[^"]+@)/.test(html.replace(/wa\.me\/\$\{/g, ""))) fail(label, "hardcoded contact detail in HTML (use config/site.js)");
}

// Sitemap
const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) fail("sitemap.xml", "duplicate URLs");
const wanted = seo.pages.map((p) => seo.baseUrl + p.path);
wanted.forEach((u) => { if (!locs.includes(u)) fail("sitemap.xml", `missing ${u}`); });
locs.forEach((u) => { if (!wanted.includes(u)) fail("sitemap.xml", `unexpected ${u}`); });
// Robots
const robots = readFileSync(join(root, "robots.txt"), "utf8");
if (/Disallow:\s*\/\s*$/m.test(robots)) fail("robots.txt", "disallows the whole site");
if (!robots.includes(`Sitemap: ${seo.baseUrl}/sitemap.xml`)) fail("robots.txt", "sitemap line missing or wrong domain");
// vercel.json
try {
  const v = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  if (!v.redirects?.some((r) => r.source === "/:path*/index.html")) fail("vercel.json", "index.html redirect missing");
} catch (e) { fail("vercel.json", e.message); }

// JS syntax, stray files, config placeholders
const walk = (dir) => readdirSync(dir).flatMap((n) => (n === ".git" || n === "node_modules" ? [] : statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const files = walk(root);
files.filter((f) => f.endsWith("/.DS_Store")).forEach((f) => fail(f.replace(root, ""), ".DS_Store present"));
files.filter((f) => extname(f) === ".js" || f.endsWith(".mjs")).forEach((f) => {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); } catch (e) { fail(f.replace(root, ""), `JS syntax error: ${e.stderr}`); }
});
const site = readFileSync(join(root, "config/site.js"), "utf8");
if (/example\.com|XXXX|REPLACE/.test(site)) fail("config/site.js", "fake placeholder value present");
const trk = readFileSync(join(root, "config/tracking.js"), "utf8");
if (/ga4MeasurementId:\s*"G-/i.test(trk)) warn("config/tracking.js", "GA4 is enabled; confirm the ID is genuine");

console.log(`Checked ${seo.pages.length} pages, ${locs.length} sitemap URLs, ${files.length} files.`);
warnings.forEach((w) => console.log("WARN ", w));
failures.forEach((f) => console.log("FAIL ", f));
console.log(failures.length ? `\n${failures.length} check(s) failed.` : "\nAll checks passed.");
process.exit(failures.length ? 1 : 0);
