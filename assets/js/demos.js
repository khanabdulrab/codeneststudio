/**
 * Author: Abdul Khan
 * Date: 2026-11-29
 * Purpose: Give every service an interactive, clearly labelled demo so visitors can see what that kind of work feels like.
 * Description: Mounts one demo per page into [data-demo]. All data is made-up sample data held in memory; nothing is stored, sent or tracked. The demos are concepts, not client projects.
 * Reference: CodeNest website fixes
 */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const seg = (root, sel, fn) => $$(sel, root).forEach((b) => b.addEventListener("click", () => { $$(sel, root).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); fn(b); }));
  const demos = {};

  demos.website = (root) => {
    root.innerHTML = `<div class="d-bar"><div class="d-seg" role="group" aria-label="Preview size"><button type="button" aria-pressed="true" data-w="100%">Desktop</button><button type="button" aria-pressed="false" data-w="360px">Phone</button></div><div class="d-swatches" role="group" aria-label="Accent colour">${["#2F78F5", "#0B7D53", "#C2410C", "#7C3AED"].map((c) => `<button type="button" style="--c:${c}" data-c="${c}" aria-label="Use accent ${c}"></button>`).join("")}</div></div>
    <div class="d-stage"><div class="d-device" id="dv"><div class="w-site" id="ws" style="--accent:#2F78F5"><div class="w-nav"><b>Your Brand</b><span>Services</span><span>About</span><span>Contact</span></div><div class="w-hero"><small>Sample layout</small><h3>A clear message for your customers</h3><p>Say what you do, who it is for and what to do next.</p><span class="w-btn">Request a quote</span></div><div class="w-cards"><div><i></i><b>Service one</b><p>Short, plain explanation.</p></div><div><i></i><b>Service two</b><p>Short, plain explanation.</p></div><div><i></i><b>Service three</b><p>Short, plain explanation.</p></div></div></div></div></div>
    <p class="d-note">Switch the preview size and accent colour. Real sites are built around your own brand, content and pages.</p>`;
    seg(root, "[data-w]", (b) => { $("#dv", root).style.maxWidth = b.dataset.w; });
    $$("[data-c]", root).forEach((b) => b.addEventListener("click", () => { $("#ws", root).style.setProperty("--accent", b.dataset.c); }));
  };

  demos.ecommerce = (root) => {
    const items = [["Sample lamp", "Home", 1499], ["Sample cushion", "Home", 699], ["Sample earbuds", "Gadgets", 2299], ["Sample charger", "Gadgets", 899], ["Sample tee", "Apparel", 799], ["Sample cap", "Apparel", 499]];
    const cart = {};
    let cat = "All";
    root.innerHTML = `<div class="d-grid2"><div><div class="d-chips" role="group" aria-label="Category">${["All", "Home", "Gadgets", "Apparel"].map((c, i) => `<button type="button" aria-pressed="${i === 0}" data-cat="${c}">${c}</button>`).join("")}</div><div class="d-products" id="pl"></div></div><aside class="d-panel"><h3>Your cart <span id="cc" class="d-badge">0</span></h3><ul class="d-list" id="cl" aria-live="polite"></ul><p class="d-total">Total <b id="ct">₹0</b></p><button class="d-btn" id="co" type="button" disabled>Checkout (demo)</button><p class="d-note" id="cm"></p></aside></div>`;
    const draw = () => {
      $("#pl", root).innerHTML = items.map((p, i) => ({ p, i })).filter(({ p }) => cat === "All" || p.includes(cat)).map(({ p, i }) => `<article class="d-card"><div class="d-thumb t${i % 3}"></div><h4>${p[0]}</h4><p>${inr(p[2])}</p><button class="d-btn sm" type="button" data-add="${i}">Add to cart</button></article>`).join("");
      $$("[data-add]", root).forEach((b) => b.addEventListener("click", () => { cart[b.dataset.add] = (cart[b.dataset.add] || 0) + 1; cartDraw(); }));
    };
    const cartDraw = () => {
      const ids = Object.keys(cart);
      $("#cl", root).innerHTML = ids.length ? ids.map((i) => `<li><span>${items[i][0]} × ${cart[i]}</span><span>${inr(items[i][2] * cart[i])}</span><button type="button" class="d-x" data-rm="${i}" aria-label="Remove ${items[i][0]}">×</button></li>`).join("") : `<li class="muted">Cart is empty</li>`;
      $("#cc", root).textContent = ids.reduce((s, i) => s + cart[i], 0);
      $("#ct", root).textContent = inr(ids.reduce((s, i) => s + items[i][2] * cart[i], 0));
      $("#co", root).disabled = !ids.length;
      $$("[data-rm]", root).forEach((b) => b.addEventListener("click", () => { delete cart[b.dataset.rm]; cartDraw(); }));
    };
    seg(root, "[data-cat]", (b) => { cat = b.dataset.cat; draw(); });
    $("#co", root).addEventListener("click", () => { Object.keys(cart).forEach((k) => delete cart[k]); cartDraw(); $("#cm", root).textContent = "Demo order placed. Nothing was charged or saved."; });
    draw(); cartDraw();
  };

  demos.webapp = (root) => {
    let role = "Staff";
    const rows = [["Laptop for new joiner", "Pending"], ["Leave: 3 days", "Pending"], ["Office chair", "Approved"]];
    root.innerHTML = `<div class="d-bar"><div class="d-seg" role="group" aria-label="Signed in as"><button type="button" aria-pressed="true" data-r="Staff">Signed in as Staff</button><button type="button" aria-pressed="false" data-r="Manager">Signed in as Manager</button></div></div>
    <div class="d-panel"><h3>Requests</h3><ul class="d-list rows" id="rq" aria-live="polite"></ul><form class="d-inline" id="nf"><input class="d-input" id="ni" maxlength="60" placeholder="New request, e.g. Software licence" aria-label="New request"><button class="d-btn sm" type="submit">Submit</button></form></div>
    <p class="d-note">Same data, different view per role. Staff can submit; managers can approve or reject.</p>`;
    const draw = () => {
      $("#rq", root).innerHTML = rows.map((r, i) => `<li><span>${esc(r[0])}</span><span class="d-pill ${r[1].toLowerCase()}">${r[1]}</span>${role === "Manager" && r[1] === "Pending" ? `<span><button class="d-btn sm" data-a="${i}" data-v="Approved" type="button">Approve</button> <button class="d-btn sm ghost" data-a="${i}" data-v="Rejected" type="button">Reject</button></span>` : ""}</li>`).join("");
      $$("[data-a]", root).forEach((b) => b.addEventListener("click", () => { rows[b.dataset.a][1] = b.dataset.v; draw(); }));
      $("#nf", root).hidden = role !== "Staff";
    };
    seg(root, "[data-r]", (b) => { role = b.dataset.r; draw(); });
    $("#nf", root).addEventListener("submit", (e) => { e.preventDefault(); const v = $("#ni", root).value.trim(); if (!v) return; rows.unshift([v, "Pending"]); $("#ni", root).value = ""; draw(); });
    draw();
  };

  demos.laravel = (root) => {
    const people = [["Asha Rao", "asha@sample.test", "Manager"], ["Dev Mehta", "dev@sample.test", "Staff"]];
    const steps = ["Route", "Controller", "Validation", "Model", "Database"];
    root.innerHTML = `<div class="d-flow" id="fl">${steps.map((s) => `<span>${s}</span>`).join("")}</div>
    <div class="d-grid2"><div class="d-panel"><h3>Users</h3><table class="d-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>
    <form class="d-panel" id="uf" novalidate><h3>Add user</h3><label>Name<input class="d-input" name="n" maxlength="40"></label><label>Email<input class="d-input" name="e" maxlength="60"></label><label>Role<select class="d-input" name="r"><option>Staff</option><option>Manager</option></select></label><p class="d-err" id="er" role="alert"></p><button class="d-btn" type="submit">Save user</button></form></div>
    <p class="d-note">Watch the request move through the layers. Validation runs before anything reaches the data layer.</p>`;
    const draw = () => { $("#tb", root).innerHTML = people.map((p, i) => `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td><td>${p[2]}</td><td><button class="d-x" data-d="${i}" type="button" aria-label="Delete ${esc(p[0])}">×</button></td></tr>`).join(""); $$("[data-d]", root).forEach((b) => b.addEventListener("click", () => { people.splice(b.dataset.d, 1); draw(); })); };
    const run = async (upto) => { const sp = $$("#fl span", root); sp.forEach((s) => s.className = ""); for (let i = 0; i <= upto; i++) { sp[i].className = i === upto && upto < 4 ? "stop" : "on"; await new Promise((r) => setTimeout(r, 260)); } };
    $("#uf", root).addEventListener("submit", async (e) => {
      e.preventDefault(); const f = e.target; const n = f.n.value.trim(), em = f.e.value.trim();
      const errs = []; if (n.length < 2) errs.push("Name needs at least 2 characters."); if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(em)) errs.push("Enter a valid email address.");
      $("#er", root).textContent = errs.join(" ");
      if (errs.length) { await run(2); return; }
      await run(4); people.push([n, em, f.r.value]); f.reset(); draw();
    });
    draw();
  };

  demos.custom = (root) => {
    const st = ["Received", "Reviewed", "Approved", "Dispatched", "Closed"];
    let i = 0; const log = [];
    root.innerHTML = `<ol class="d-steps" id="sp">${st.map((s) => `<li>${s}</li>`).join("")}</ol><div class="d-bar"><button class="d-btn" id="ad" type="button">Move to next stage</button><button class="d-btn ghost" id="rs" type="button">Reset</button></div><div class="d-panel"><h3>Activity log</h3><ul class="d-list" id="lg" aria-live="polite"></ul></div><p class="d-note">A process with your own stages, rules and history. Every change is recorded with who and when.</p>`;
    const draw = () => { $$("#sp li", root).forEach((li, k) => li.className = k < i ? "done" : k === i ? "now" : ""); $("#ad", root).disabled = i === st.length - 1; $("#lg", root).innerHTML = log.length ? log.map((l) => `<li>${l}</li>`).join("") : `<li class="muted">No activity yet</li>`; };
    $("#ad", root).addEventListener("click", () => { i++; log.unshift(`${new Date().toLocaleTimeString()} · Sample order moved to <b>${st[i]}</b>`); draw(); });
    $("#rs", root).addEventListener("click", () => { i = 0; log.length = 0; draw(); });
    draw();
  };

  demos.crm = (root) => {
    const cols = ["New", "Contacted", "Quoted", "Won"];
    const leads = [["Sample Traders", 45000, 0], ["Demo Clinic", 120000, 0], ["Test Studio", 80000, 1], ["Sample Logistics", 250000, 2]];
    root.innerHTML = `<div class="d-kpis"><div><small>Open pipeline</small><b id="kp">₹0</b></div><div><small>Won</small><b id="kw">₹0</b></div></div><div class="d-board" id="bd"></div><p class="d-note">Move sample leads between stages and watch the totals update. Names and values are made up.</p>`;
    const draw = () => {
      $("#bd", root).innerHTML = cols.map((c, ci) => `<section class="d-col"><h4>${c} <span class="d-badge">${leads.filter((l) => l[2] === ci).length}</span></h4>${leads.map((l, i) => ({ l, i })).filter(({ l }) => l[2] === ci).map(({ l, i }) => `<article class="d-card sm"><b>${l[0]}</b><p>${inr(l[1])}</p><div>${ci > 0 ? `<button class="d-x" data-m="${i}" data-d="-1" type="button" aria-label="Move ${l[0]} back">←</button>` : ""}${ci < 3 ? `<button class="d-x" data-m="${i}" data-d="1" type="button" aria-label="Move ${l[0]} forward">→</button>` : ""}</div></article>`).join("")}</section>`).join("");
      $("#kp", root).textContent = inr(leads.filter((l) => l[2] < 3).reduce((s, l) => s + l[1], 0));
      $("#kw", root).textContent = inr(leads.filter((l) => l[2] === 3).reduce((s, l) => s + l[1], 0));
      $$("[data-m]", root).forEach((b) => b.addEventListener("click", () => { leads[b.dataset.m][2] += Number(b.dataset.d); draw(); }));
    };
    draw();
  };

  demos.api = (root) => {
    let outage = true, tries = 0;
    root.innerHTML = `<div class="d-bar"><label class="d-check"><input type="checkbox" id="ou" checked> Simulate shipping service outage</label><button class="d-btn" id="sn" type="button">Send order to shipping service</button></div>
    <div class="d-grid2"><div class="d-panel"><h3>Request</h3><pre class="d-code" id="rq">Press the button to send a sample order.</pre></div><div class="d-panel"><h3>Response</h3><pre class="d-code" id="rs">–</pre></div></div>
    <div class="d-panel"><h3>Activity log</h3><ul class="d-list" id="lg" aria-live="polite"><li class="muted">Nothing sent yet</li></ul></div>
    <p class="d-note">Good integrations validate data, handle failures and keep a log. Untick the outage box to see a successful retry.</p>`;
    $("#ou", root).addEventListener("change", (e) => { outage = e.target.checked; });
    const add = (t) => { const lg = $("#lg", root); if ($(".muted", lg)) lg.innerHTML = ""; lg.insertAdjacentHTML("afterbegin", `<li>${new Date().toLocaleTimeString()} · ${t}</li>`); };
    $("#sn", root).addEventListener("click", () => {
      tries++; $("#rq", root).textContent = JSON.stringify({ order_id: "SAMPLE-1001", items: 2, city: "Sample City", attempt: tries }, null, 2);
      $("#rs", root).textContent = "Waiting…";
      setTimeout(() => {
        if (outage) { $("#rs", root).textContent = JSON.stringify({ status: 503, error: "Service unavailable" }, null, 2); add(`Attempt ${tries} failed (503). Order kept in queue for retry.`); }
        else { $("#rs", root).textContent = JSON.stringify({ status: 200, tracking_id: "DEMO-TRACK-001" }, null, 2); add(`Attempt ${tries} succeeded. Tracking id stored.`); tries = 0; }
      }, 650);
    });
  };

  demos.maintenance = (root) => {
    const items = ["Backups verified", "Updates applied", "Broken links checked", "Forms tested", "Security review done", "Content up to date"];
    const on = new Set([0, 3]);
    root.innerHTML = `<div class="d-grid2"><div class="d-panel"><h3>Monthly checklist</h3><ul class="d-list">${items.map((t, i) => `<li><label class="d-check"><input type="checkbox" data-i="${i}"${on.has(i) ? " checked" : ""}> ${t}</label></li>`).join("")}</ul></div><div class="d-panel d-center"><div class="d-ring" id="rg"><b id="rv">0%</b></div><p id="rl" class="d-note"></p></div></div><p class="d-note">An illustrative checklist. Real maintenance is scoped after reviewing your site.</p>`;
    const draw = () => { const p = Math.round(on.size / items.length * 100); $("#rg", root).style.setProperty("--p", p); $("#rv", root).textContent = p + "%"; $("#rl", root).textContent = on.size === items.length ? "Everything checked this month." : `${items.length - on.size} item${items.length - on.size === 1 ? "" : "s"} still to do.`; };
    $$("[data-i]", root).forEach((c) => c.addEventListener("change", () => { c.checked ? on.add(+c.dataset.i) : on.delete(+c.dataset.i); draw(); }));
    draw();
  };

  demos.pos = (root) => {
    const items = [["Notebook", 60, 12], ["Pen pack", 40, 3], ["Water bottle", 120, 8], ["Snack box", 90, 5], ["Cable", 150, 2], ["Bag", 450, 6]];
    const stock = items.map((i) => i[2]); const bill = {};
    root.innerHTML = `<div class="d-grid2"><div><div class="d-products" id="it"></div></div><aside class="d-panel"><h3>Current bill</h3><ul class="d-list" id="bl" aria-live="polite"></ul><label class="d-row">Tax<select class="d-input" id="tx"><option value="5">5%</option><option value="12">12%</option><option value="18" selected>18%</option></select></label><label class="d-row">Discount %<input class="d-input" id="dc" type="number" min="0" max="50" value="0"></label><p class="d-total">Total <b id="tt">₹0</b></p><button class="d-btn" id="py" type="button" disabled>Take payment</button><p class="d-receipt" id="rc" hidden></p></aside></div><p class="d-note">Sample prices and tax rates, for demonstration only. Stock drops when a bill is paid; items running low turn red.</p>`;
    const sub = () => Object.keys(bill).reduce((s, i) => s + items[i][1] * bill[i], 0);
    const total = () => Math.max(0, sub() * (1 - Math.min(50, Math.max(0, +$("#dc", root).value || 0)) / 100) * (1 + +$("#tx", root).value / 100));
    const draw = () => {
      $("#it", root).innerHTML = items.map((p, i) => `<button type="button" class="d-card item" data-p="${i}" ${stock[i] - (bill[i] || 0) <= 0 ? "disabled" : ""}><h4>${p[0]}</h4><p>${inr(p[1])}</p><span class="d-pill ${stock[i] <= 3 ? "rejected" : "approved"}">Stock ${stock[i] - (bill[i] || 0)}</span></button>`).join("");
      $$("[data-p]", root).forEach((b) => b.addEventListener("click", () => { bill[b.dataset.p] = (bill[b.dataset.p] || 0) + 1; $("#rc", root).hidden = true; draw(); }));
      const ids = Object.keys(bill);
      $("#bl", root).innerHTML = ids.length ? ids.map((i) => `<li><span>${items[i][0]} × ${bill[i]}</span><span>${inr(items[i][1] * bill[i])}</span><button class="d-x" data-r="${i}" type="button" aria-label="Remove ${items[i][0]}">×</button></li>`).join("") : `<li class="muted">Tap an item to add it</li>`;
      $$("[data-r]", root).forEach((b) => b.addEventListener("click", () => { delete bill[b.dataset.r]; draw(); }));
      $("#tt", root).textContent = inr(total()); $("#py", root).disabled = !ids.length;
    };
    ["#tx", "#dc"].forEach((s) => $(s, root).addEventListener("input", draw));
    $("#py", root).addEventListener("click", () => { const t = total(); Object.keys(bill).forEach((i) => { stock[i] -= bill[i]; delete bill[i]; }); const rc = $("#rc", root); rc.textContent = `Paid ${inr(t)}. Sample receipt, nothing saved.`; rc.hidden = false; draw(); });
    draw();
  };

  demos.mis = (root) => {
    const data = { "7 days": [12, 18, 15, 22, 19, 26, 24], "30 days": [14, 20, 17, 25, 22, 30, 28, 24, 31, 27], "12 months": [60, 72, 68, 80, 76, 90, 85, 96, 92, 104, 99, 112] };
    const scale = { All: 1, North: 0.4, South: 0.35, West: 0.25 };
    let range = "7 days", br = "All";
    root.innerHTML = `<div class="d-bar"><div class="d-seg" role="group" aria-label="Period">${Object.keys(data).map((k, i) => `<button type="button" aria-pressed="${i === 0}" data-rg="${k}">${k}</button>`).join("")}</div><label class="d-row">Branch<select class="d-input" id="bs">${Object.keys(scale).map((k) => `<option>${k}</option>`).join("")}</select></label></div>
    <div class="d-kpis" id="kp"></div><div class="d-panel"><h3>Sales trend (sample, ₹ thousands)</h3><svg id="ch" viewBox="0 0 600 220" role="img" aria-label="Bar chart of sample sales"></svg></div><p class="d-note">Every figure here is sample data. A real dashboard uses your own data with one agreed definition per measure.</p>`;
    const draw = () => {
      const v = data[range].map((x) => x * scale[br]); const sum = v.reduce((a, b) => a + b, 0); const max = Math.max(...v);
      $("#kp", root).innerHTML = [["Sales", inr(sum * 1000)], ["Orders", Math.round(sum * 3.2)], ["Avg order", inr(sum * 1000 / (sum * 3.2))], ["Returns", Math.round(sum * 0.09)]].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join("");
      const w = 600 / v.length;
      $("#ch", root).innerHTML = v.map((x, i) => `<rect x="${i * w + w * 0.15}" y="${200 - x / max * 180}" width="${w * 0.7}" height="${x / max * 180}" rx="6" fill="url(#bg)"></rect>`).join("") + `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2F78F5"/><stop offset="1" stop-color="#8E2CEF"/></linearGradient></defs>`;
    };
    seg(root, "[data-rg]", (b) => { range = b.dataset.rg; draw(); });
    $("#bs", root).addEventListener("change", (e) => { br = e.target.value; draw(); });
    draw();
  };

  demos.chatbot = (root) => {
    const kb = [[/price|cost|quote|charge/, "Pricing depends on the scope, so we prepare a project-specific quote after reviewing your requirements."], [/time|open|hour|when/, "We reply to enquiries during business hours. Leave your details and someone will get back to you."], [/deliver|ship|return|refund/, "Delivery and return terms are listed on the policy page. I can pass your order question to the team."], [/hello|hi\b|hey/, "Hello! I can answer common questions about services, timings and delivery."]];
    root.innerHTML = `<div class="d-chat"><div class="d-chat-head">Ask us anything <small>Demo assistant</small></div><div class="d-chat-log" id="lg" aria-live="polite"></div><div class="d-chips" id="qr">${["Pricing", "Timings", "Delivery", "Talk to a person"].map((q) => `<button type="button" data-q="${q}">${q}</button>`).join("")}</div><form class="d-inline" id="cf"><input class="d-input" id="ci" maxlength="120" placeholder="Type a question" aria-label="Your question"><button class="d-btn sm" type="submit">Send</button></form></div><p class="d-note">The assistant only answers from approved content. Anything else is handed to a person. Nothing typed here is stored or sent.</p>`;
    const msg = (who, text) => { const d = document.createElement("div"); d.className = "m " + who; d.textContent = text; $("#lg", root).append(d); $("#lg", root).scrollTop = 9e9; return d; };
    const lead = () => { const f = document.createElement("form"); f.className = "d-inline"; f.innerHTML = `<input class="d-input" placeholder="Your name" aria-label="Your name" maxlength="40"><button class="d-btn sm" type="submit">Request a call</button>`; f.addEventListener("submit", (e) => { e.preventDefault(); f.remove(); msg("bot", "Thanks! In a real setup your details would now reach the team. This demo stores nothing."); }); $("#lg", root).append(f); };
    const ask = (t) => { msg("me", t); const hit = /person|human|agent/i.test(t) ? "I'll hand you over to a person. Please share your name so they can reach you." : (kb.find(([r]) => r.test(t.toLowerCase())) || [])[1]; setTimeout(() => { if (hit) { msg("bot", hit); if (/hand you over/.test(hit)) lead(); } else { msg("bot", "I'm not sure about that, so I won't guess. Would you like a person to follow up?"); lead(); } }, 350); };
    msg("bot", "Hi! Pick a question or type your own.");
    $$("[data-q]", root).forEach((b) => b.addEventListener("click", () => ask(b.dataset.q)));
    $("#cf", root).addEventListener("submit", (e) => { e.preventDefault(); const v = $("#ci", root).value.trim(); if (v) { $("#ci", root).value = ""; ask(v); } });
  };

  demos.seo = (root) => {
    const fixes = [["Compress and size images", 18], ["Unique page titles", 16], ["Meta descriptions", 12], ["Fix heading order", 10], ["Add sitemap and robots.txt", 10], ["Add structured data", 8]];
    const on = new Set();
    root.innerHTML = `<div class="d-grid2"><div class="d-panel"><h3>Apply fixes</h3><ul class="d-list">${fixes.map((f, i) => `<li><label class="d-check"><input type="checkbox" data-i="${i}"> ${f[0]}</label></li>`).join("")}</ul></div><div class="d-panel d-center"><div class="d-ring" id="rg"><b id="rv"></b></div><p class="d-note">Illustrative score for this demo. It is not a Lighthouse or ranking result.</p></div></div>
    <div class="d-panel"><h3>Search result preview</h3><div class="d-snip"><small id="su">yourbusiness.com</small><b id="st"></b><p id="sd"></p></div></div>`;
    const draw = () => {
      const s = 30 + [...on].reduce((a, i) => a + fixes[i][1], 0); $("#rg", root).style.setProperty("--p", s); $("#rv", root).textContent = s;
      $("#st", root).textContent = on.has(1) ? "Website Development Services | Your Brand" : "Home"; $("#sd", root).textContent = on.has(2) ? "Clear description of what the page offers and who it is for, written for people." : "No description provided, so a search engine picks random text from the page.";
    };
    $$("[data-i]", root).forEach((c) => c.addEventListener("change", () => { c.checked ? on.add(+c.dataset.i) : on.delete(+c.dataset.i); draw(); }));
    draw();
  };

  demos.android = (root) => {
    const items = [["Chicken wrap", "Fresh and filling", 180], ["Veg bowl", "Rice, beans, salad", 150], ["Cold coffee", "Iced and sweet", 120], ["Brownie", "Warm, with a scoop", 140]];
    const orders = []; let tab = "Home", open = null, notify = true, toast = "";
    root.innerHTML = `<div class="a-wrap"><div class="a-phone"><div class="a-bar">Sample Cafe <span id="at"></span></div><div class="a-body" id="ab" aria-live="polite"></div><nav class="a-tabs" aria-label="App tabs">${["Home", "Orders", "Settings"].map((t) => `<button type="button" data-t="${t}" aria-pressed="${t === "Home"}">${t}</button>`).join("")}</nav></div></div><p class="d-note">A sample app in a phone frame. Browse, open an item, place a demo order and check the Orders and Settings tabs.</p>`;
    const draw = () => {
      const b = $("#ab", root);
      $$("[data-t]", root).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.t === tab)));
      $("#at", root).textContent = notify ? "🔔" : "🔕";
      if (tab === "Home" && open === null) b.innerHTML = `<h4>Today's menu</h4>${items.map((p, i) => `<button type="button" class="a-row" data-o="${i}"><span><b>${p[0]}</b><small>${p[1]}</small></span><span>${inr(p[2])}</span></button>`).join("")}`;
      else if (tab === "Home") { const p = items[open]; b.innerHTML = `<button type="button" class="a-back" id="bk">← Back</button><div class="d-thumb t${open % 3}"></div><h4>${p[0]}</h4><p>${p[1]}. ${inr(p[2])}</p><button class="d-btn" id="od" type="button">Place order</button>`; }
      else if (tab === "Orders") b.innerHTML = `<h4>Your orders</h4>` + (orders.length ? orders.map((o) => `<div class="a-row static"><span><b>${o[0]}</b><small>${o[1]}</small></span><span class="d-pill ${o[1] === "Ready" ? "approved" : ""}">${o[1]}</span></div>`).join("") : `<p class="muted">No orders yet</p>`);
      else b.innerHTML = `<h4>Settings</h4><label class="d-check"><input type="checkbox" id="nt"${notify ? " checked" : ""}> Order notifications</label><p class="muted">When on, you get a message as soon as an order is ready.</p>`;
      if (toast) { b.insertAdjacentHTML("beforeend", `<div class="a-toast" role="status">${toast}</div>`); toast = ""; }
      $$("[data-o]", root).forEach((x) => x.addEventListener("click", () => { open = +x.dataset.o; draw(); }));
      const bk = $("#bk", root); if (bk) bk.addEventListener("click", () => { open = null; draw(); });
      const od = $("#od", root); if (od) od.addEventListener("click", () => { const o = [items[open][0], "Preparing"]; orders.unshift(o); toast = notify ? "Order placed. We will notify you when it is ready." : "Order placed."; open = null; if (notify) setTimeout(() => { o[1] = "Ready"; if (tab === "Orders") draw(); }, 2500); draw(); });
      const nt = $("#nt", root); if (nt) nt.addEventListener("change", () => { notify = nt.checked; draw(); });
    };
    $$("[data-t]", root).forEach((x) => x.addEventListener("click", () => { tab = x.dataset.t; open = null; draw(); }));
    draw();
  };

  const host = $("[data-demo]");
  if (host && demos[host.dataset.demo]) demos[host.dataset.demo](host);
})();
