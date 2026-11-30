// Scootmobiel & More — demo site (vanilla JS, geen emoji's)
const PHONE = "045 511 5968";
const PHONE_LINK = "tel:+31455115968";
const WA_LINK = "https://wa.me/31455115968";

const eur = n => "€ " + n.toLocaleString("nl-NL", { minimumFractionDigits: 0 }) + ",-";
const priceOf = p => p.sale || p.price;
const byId = id => PRODUCTS.find(p => p.id === id);

/* icons (inline SVG, geen emoji's) */
const ICO = {
  truck: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1z"/><path d="M16 8h4l3 4v4h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  battery: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="18" height="10" rx="1"/><line x1="22" y1="11" x2="22" y2="13"/><path d="M11 10l-2 4h3l-2 4" stroke-width="1.8"/></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 4v6c0 5-3.5 9-9 10-5.5-1-9-5-9-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  people: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M21 20v-2a4 4 0 0 0-3-3.87"/><path d="M15 3.13a4 4 0 0 1 0 7.75"/></svg>',
  phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  cart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.5"/><circle cx="18" cy="21" r="1.5"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7.5"/></svg>',
  wrench: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0 5.4 5.3l1.6 1.6a8 8 0 0 1-11-11L12.3 4a4 4 0 0 0 2.4 2.3z"/><path d="M2 22l8-8"/></svg>',
  calendar: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  scooter: '<svg width="26" height="22" viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="24" r="5"/><circle cx="38" cy="24" r="5"/><path d="M6 20h26l4-12h-6M20 20V10h-6"/><path d="M14 10c0-3 3-5 6-5"/></svg>'
};

/* ---------- Winkelwagen ---------- */
let memCart = [];
function getCart() { try { return JSON.parse(localStorage.getItem("sam_cart") || "[]"); } catch (e) { return memCart; } }
function setCart(c) { memCart = c; try { localStorage.setItem("sam_cart", JSON.stringify(c)); } catch (e) {} updateBadge(); }
function addToCart(id) {
  const c = getCart(); const row = c.find(r => r.id === id);
  row ? row.qty++ : c.push({ id, qty: 1 }); setCart(c);
  toast(byId(id).name + " toegevoegd aan uw winkelwagen");
}
function updateBadge() {
  const n = getCart().reduce((s, r) => s + r.qty, 0);
  document.querySelectorAll(".cart-count").forEach(el => { el.textContent = n; el.hidden = n === 0; });
}
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.innerHTML = msg + ' <a href="winkelwagen.html">Naar winkelwagen</a>';
  t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 3500);
}

/* ---------- Productkaart ---------- */
function card(p) {
  const pct = p.sale ? Math.round((1 - p.sale / p.price) * 100) : 0;
  return `<article class="card">
    <a href="product.html?id=${p.id}" class="card-img">
      <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.parentNode.classList.add('noimg')">
      <span class="tag ${p.cond === "Nieuw" ? "tag-new" : ""}">${p.cond}</span>
      ${pct ? `<span class="tag tag-sale">-${pct}%</span>` : ""}
    </a>
    <div class="card-body">
      <p class="card-cat">${p.cat}</p>
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <p class="price">${p.sale ? `<s>${eur(p.price)}</s>` : ""}<strong>${eur(priceOf(p))}</strong></p>
      ${p.cond === "2e hands" ? `<p class="perk">${ICO.check} Inclusief nieuwe accu</p>` : `<p class="perk">${ICO.check} Met garantie</p>`}
      <div class="card-actions">
        <button class="btn btn-red" onclick="addToCart('${p.id}')">In winkelwagen</button>
        <a class="btn btn-ghost" href="product.html?id=${p.id}">Bekijken</a>
      </div>
    </div>
  </article>`;
}

/* ---------- Pagina's ---------- */
function renderFeatured() {
  const el = document.getElementById("featured"); if (!el) return;
  el.innerHTML = PRODUCTS.filter(p => p.featured).map(card).join("");
}

function renderShop() {
  const grid = document.getElementById("shop-grid"); if (!grid) return;
  const params = new URLSearchParams(location.search);
  const state = { cat: params.get("cat") || "Alles", cond: "Alles", sort: "pop" };
  const cats = ["Alles", ...new Set(PRODUCTS.map(p => p.cat))];
  const catBox = document.getElementById("f-cat");
  catBox.innerHTML = cats.map(c => `<button data-cat="${c}">${c}</button>`).join("");
  function draw() {
    let list = PRODUCTS.filter(p => (state.cat === "Alles" || p.cat === state.cat) && (state.cond === "Alles" || p.cond === state.cond));
    if (state.sort === "low") list.sort((a, b) => priceOf(a) - priceOf(b));
    if (state.sort === "high") list.sort((a, b) => priceOf(b) - priceOf(a));
    grid.innerHTML = list.length ? list.map(card).join("") : '<p class="empty">Geen producten gevonden. Bel ons gerust, wij denken graag mee.</p>';
    document.getElementById("shop-count").textContent = list.length + (list.length === 1 ? " product" : " producten");
    catBox.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.cat === state.cat));
    document.querySelectorAll("#f-cond button").forEach(b => b.classList.toggle("active", b.dataset.cond === state.cond));
  }
  catBox.addEventListener("click", e => { if (e.target.dataset.cat) { state.cat = e.target.dataset.cat; draw(); } });
  document.getElementById("f-cond").addEventListener("click", e => { if (e.target.dataset.cond) { state.cond = e.target.dataset.cond; draw(); } });
  document.getElementById("f-sort").addEventListener("change", e => { state.sort = e.target.value; draw(); });
  draw();
}

function renderProduct() {
  const el = document.getElementById("product"); if (!el) return;
  const p = byId(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
  document.title = p.name + " | Scootmobiel & More";
  const used = p.cond === "2e hands";
  el.innerHTML = `
  <div class="pd-img"><img src="${p.img.replace(/-\d+x\d+(\.\w+)$/, "$1")}" alt="${p.name}" onerror="this.onerror=null;this.src='${p.img}'"></div>
  <div class="pd-info">
    <a href="aanbod.html?cat=${encodeURIComponent(p.cat)}" class="back">&larr; ${p.cat}</a>
    <span class="tag-inline ${used ? "" : "tag-new"}">${p.cond}</span>
    <h1>${p.name}</h1>
    <p class="pd-price">${p.sale ? `<s>${eur(p.price)}</s>` : ""}<strong>${eur(priceOf(p))}</strong></p>
    <ul class="checks">
      ${used ? "<li>Altijd geleverd met een <b>nieuwe accu</b></li><li>Volledig nagekeken door onze eigen monteurs</li>" : "<li>Nieuw, met volledige fabrieksgarantie</li>"}
      <li><b>Bezorging tot aan huis</b>, wij leggen alles rustig uit</li>
      <li>Garantie en onderhoud door ons eigen team</li>
      <li>Eerst proberen? Kom langs in onze showroom in Heerlen</li>
    </ul>
    <div class="pd-actions">
      <button class="btn btn-red btn-lg" onclick="addToCart('${p.id}')">In winkelwagen</button>
      <a class="btn btn-dark btn-lg" href="contact.html?product=${p.id}">Proefrit aanvragen</a>
    </div>
    <div class="help-box">
      <div><b>Liever even overleggen?</b><small>Wij helpen u graag persoonlijk, zonder haast.</small></div>
      <a class="btn btn-ghost" href="${PHONE_LINK}">${ICO.phone} ${PHONE}</a>
    </div>
  </div>`;
  const rel = document.getElementById("related");
  if (rel) rel.innerHTML = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 3).map(card).join("");
}

function renderCart() {
  const el = document.getElementById("cart"); if (!el) return;
  const c = getCart();
  if (!c.length) { el.innerHTML = '<div class="empty-cart"><h2>Uw winkelwagen is nog leeg</h2><p>Bekijk ons aanbod of kom langs in de showroom.</p><a class="btn btn-red btn-lg" href="aanbod.html">Naar het aanbod</a></div>'; return; }
  let total = 0;
  const rows = c.map(r => { const p = byId(r.id); if (!p) return ""; const sub = priceOf(p) * r.qty; total += sub;
    return `<div class="cart-row"><img src="${p.img}" alt=""><div><b>${p.name}</b><small>${p.cond}</small></div>
      <div class="qty"><button onclick="chg('${p.id}',-1)" aria-label="Minder">&minus;</button><span>${r.qty}</span><button onclick="chg('${p.id}',1)" aria-label="Meer">+</button></div>
      <strong>${eur(sub)}</strong></div>`; }).join("");
  el.innerHTML = `<div class="cart-list">${rows}</div>
  <aside class="cart-sum">
    <h3>Overzicht</h3>
    <p><span>Subtotaal</span><span>${eur(total)}</span></p>
    <p><span>Bezorging tot aan huis</span><span class="green">Gratis</span></p>
    <p class="total"><span>Totaal (incl. btw)</span><span>${eur(total)}</span></p>
    <form id="checkout" class="form">
      <label>Naam<input required name="naam" autocomplete="name"></label>
      <label>Telefoonnummer<input required name="tel" type="tel" autocomplete="tel"></label>
      <label>Adres en woonplaats<input required name="adres" autocomplete="street-address"></label>
      <label class="radio"><input type="radio" name="betaal" checked> Betalen bij bezorging</label>
      <label class="radio"><input type="radio" name="betaal"> iDEAL (online)</label>
      <button class="btn btn-red btn-lg full">Bestelling plaatsen</button>
      <small class="demo-note">Demo: er wordt niets besteld of betaald.</small>
    </form>
  </aside>`;
  document.getElementById("checkout").addEventListener("submit", e => { e.preventDefault(); setCart([]);
    el.innerHTML = '<div class="empty-cart"><h2>Bedankt voor uw bestelling.</h2><p>Wij bellen u binnen één werkdag om de bezorging tot aan huis af te spreken.</p><a class="btn btn-red btn-lg" href="index.html">Terug naar home</a></div>'; });
}
function chg(id, d) { const c = getCart(); const r = c.find(x => x.id === id); if (!r) return; r.qty += d; setCart(c.filter(x => x.qty > 0)); renderCart(); }

function initForms() {
  document.querySelectorAll("form.lead").forEach(f => {
    const pid = new URLSearchParams(location.search).get("product");
    if (pid && byId(pid) && f.onderwerp) { const o = new Option("Proefrit: " + byId(pid).name, "", true, true); f.onderwerp.add(o, 0); }
    f.addEventListener("submit", e => { e.preventDefault();
      f.innerHTML = '<div class="success"><h3>Bedankt.</h3><p>Wij nemen binnen één werkdag persoonlijk contact met u op.</p></div>'; });
  });
}

/* ---------- Header / footer (gedeeld) ---------- */
const LOGO = `<a href="index.html" class="logo" aria-label="Scootmobiel & More, home"><img src="img/logo-scootmobiel-and-more.png" alt="Scootmobiel & More"></a>`;

function chrome() {
  const here = location.pathname.split("/").pop() || "index.html";
  const nav = [["index.html", "Home"], ["aanbod.html", "Aanbod"], ["showroom.html", "Showroom"], ["over-ons.html", "Over ons"], ["contact.html", "Contact"]];
  const h = document.getElementById("site-header");
  if (h) h.innerHTML = `
  <div class="topbar"><div class="wrap">
    <span><b>Bezorging tot aan huis</b></span><span class="sep hide-s">·</span>
    <span class="hide-s"><b>14+ jaar ervaring</b></span><span class="sep hide-s">·</span>
    <span class="hide-s"><b>Di t/m za 10:00 – 15:00</b></span>
    <a href="${PHONE_LINK}">${PHONE}</a></div></div>
  <div class="wrap header-inner">
    ${LOGO}
    <nav class="nav" id="nav">${nav.map(([u, t]) => `<a href="${u}" ${u === here ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <div class="header-actions">
      <a class="btn btn-red hide-s" href="contact.html">Proefrit plannen</a>
      <a class="cart-btn" href="winkelwagen.html" aria-label="Winkelwagen">${ICO.cart}<span class="cart-count" hidden>0</span></a>
      <button class="menu-btn" aria-label="Menu" onclick="document.getElementById('nav').classList.toggle('open')"><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="promo-strip"><div class="wrap"><b>15% KORTING</b><span>op alle scootmobielen in de showroom &mdash; <a href="showroom.html">plan uw bezoek</a></span></div></div>`;
  const f = document.getElementById("site-footer");
  if (f) f.innerHTML = `
  <div class="cta-band"><div class="wrap">
    <div><h2>Twijfelt u welke scootmobiel bij u past?</h2><p>Bel ons of kom vrijblijvend langs in Heerlen. Wij nemen alle tijd voor u.</p></div>
    <div class="cta-actions"><a class="btn btn-white btn-lg" href="${PHONE_LINK}">Bel ${PHONE}</a><a class="btn btn-outline-w btn-lg" href="contact.html">Proefrit plannen</a></div>
  </div></div>
  <div class="wrap footer-grid">
    <div>${LOGO}<p>Al meer dan 14 jaar uw vertrouwde adres voor scootmobielen en mobiliteitshulpmiddelen in Heerlen en omgeving.</p></div>
    <div><h4>Aanbod</h4><a href="aanbod.html?cat=Scootmobielen">Scootmobielen</a><a href="aanbod.html?cat=Rolstoelen">Rolstoelen</a><a href="aanbod.html?cat=Rollators">Rollators</a><a href="aanbod.html?cat=E-step">E-steps</a></div>
    <div><h4>Bezoek ons</h4><p>Crutserveldweg 9<br>6416 AD Heerlen</p><p>Di t/m za 10:00 – 15:00<br>Zo en ma gesloten</p></div>
    <div><h4>Contact</h4><a href="${PHONE_LINK}">${PHONE}</a><a href="mailto:info@scootmobielandmore.nl">info@scootmobielandmore.nl</a><a href="${WA_LINK}">WhatsApp</a></div>
  </div>
  <div class="wrap footer-bottom"><span>© 2026 Scootmobiel &amp; More</span><span>Demo-ontwerp door <span class="im">Identi Media</span> &mdash; Create your identity.</span></div>`;
  const wa = document.createElement("a"); wa.className = "wa-float"; wa.href = WA_LINK; wa.setAttribute("aria-label", "Stuur ons een WhatsApp");
  wa.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1a17 17 0 0 1-1.7-.6 13.3 13.3 0 0 1-5.1-4.5c-.6-.8-1.1-1.8-1.1-2.9 0-1 .5-1.6.8-1.9.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l2 .9c.3.2.5.2.5.4.1.1.1.7-.1 1.3Z"/></svg>';
  document.body.appendChild(wa);
}

function reveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  els.forEach(e => io.observe(e));
}

document.addEventListener("DOMContentLoaded", () => {
  chrome(); renderFeatured(); renderShop(); renderProduct(); renderCart(); initForms(); updateBadge(); reveal();
});
