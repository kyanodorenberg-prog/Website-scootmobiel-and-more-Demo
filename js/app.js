// Scootmobiel & More — demo site logica (vanilla JS)
const PHONE = "045 511 5968";
const PHONE_LINK = "tel:+31455115968";
const WA_LINK = "https://wa.me/31455115968";

const eur = n => "€ " + n.toLocaleString("nl-NL", { minimumFractionDigits: 0 }) + ",-";
const priceOf = p => p.sale || p.price;
const byId = id => PRODUCTS.find(p => p.id === id);

/* ---------- Winkelwagen (localStorage, met fallback) ---------- */
let memCart = [];
function getCart() { try { return JSON.parse(localStorage.getItem("sam_cart") || "[]"); } catch (e) { return memCart; } }
function setCart(c) { memCart = c; try { localStorage.setItem("sam_cart", JSON.stringify(c)); } catch (e) {} updateBadge(); }
function addToCart(id) {
  const c = getCart(); const row = c.find(r => r.id === id);
  row ? row.qty++ : c.push({ id, qty: 1 }); setCart(c);
  toast(byId(id).name + " is toegevoegd aan uw winkelwagen");
}
function updateBadge() {
  const n = getCart().reduce((s, r) => s + r.qty, 0);
  document.querySelectorAll(".cart-count").forEach(el => { el.textContent = n; el.hidden = n === 0; });
}
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.innerHTML = msg + ' <a href="winkelwagen.html">Bekijk winkelwagen →</a>';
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
      ${p.cond === "2e hands" ? '<p class="perk">✓ Inclusief nieuwe accu</p>' : '<p class="perk">✓ Met garantie</p>'}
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
    grid.innerHTML = list.length ? list.map(card).join("") : '<p class="empty">Geen producten gevonden. Bel ons gerust, wij denken graag mee!</p>';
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
    <a href="aanbod.html?cat=${encodeURIComponent(p.cat)}" class="back">← ${p.cat}</a>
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
      <div><b>Liever even overleggen?</b><br>Wij helpen u graag persoonlijk.</div>
      <a class="btn btn-ghost" href="${PHONE_LINK}">📞 ${PHONE}</a>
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
    return `<div class="cart-row"><img src="${p.img}" alt=""><div><b>${p.name}</b><br><small>${p.cond}</small></div>
      <div class="qty"><button onclick="chg('${p.id}',-1)" aria-label="Minder">−</button><span>${r.qty}</span><button onclick="chg('${p.id}',1)" aria-label="Meer">+</button></div>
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
    el.innerHTML = '<div class="empty-cart"><h2>Bedankt voor uw bestelling!</h2><p>Wij bellen u binnen één werkdag om de bezorging tot aan huis af te spreken.</p><a class="btn btn-red btn-lg" href="index.html">Terug naar home</a></div>'; });
}
function chg(id, d) { const c = getCart(); const r = c.find(x => x.id === id); if (!r) return; r.qty += d; setCart(c.filter(x => x.qty > 0)); renderCart(); }

function initForms() {
  document.querySelectorAll("form.lead").forEach(f => {
    const pid = new URLSearchParams(location.search).get("product");
    if (pid && byId(pid) && f.onderwerp) { const o = new Option("Proefrit: " + byId(pid).name, "", true, true); f.onderwerp.add(o, 0); }
    f.addEventListener("submit", e => { e.preventDefault();
      f.innerHTML = '<div class="success"><h3>Bedankt! ✓</h3><p>Wij nemen binnen één werkdag persoonlijk contact met u op.</p></div>'; });
  });
}

/* ---------- Header / footer (gedeeld) ---------- */
const LOGO = `<a href="index.html" class="logo" aria-label="Scootmobiel & More, home">
  <svg viewBox="0 0 64 48" aria-hidden="true"><circle cx="16" cy="38" r="7" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="38" r="7" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 30h36l6-18h-8M30 30V16h-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 16c0-5 4-8 9-8" fill="none" stroke="#D7262E" stroke-width="4" stroke-linecap="round"/></svg>
  <span class="wm"><span class="wm-top">SCOOTMOBIEL</span><span class="wm-bar">&amp; MORE</span></span></a>`;

function chrome() {
  const here = location.pathname.split("/").pop() || "index.html";
  const nav = [["index.html", "Home"], ["aanbod.html", "Aanbod"], ["showroom.html", "Showroom"], ["over-ons.html", "Over ons"], ["contact.html", "Contact"]];
  const h = document.getElementById("site-header");
  if (h) h.innerHTML = `
  <div class="topbar"><div class="wrap">
    <span>🚚 Bezorging tot aan huis</span><span class="hide-s">✓ Garantie op alles</span><span class="hide-s">🔋 2e hands altijd met nieuwe accu</span>
    <a href="${PHONE_LINK}">📞 ${PHONE}</a></div></div>
  <div class="wrap header-inner">
    ${LOGO}
    <nav class="nav" id="nav">${nav.map(([u, t]) => `<a href="${u}" ${u === here ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <div class="header-actions">
      <a class="btn btn-red hide-s" href="contact.html">Proefrit plannen</a>
      <a class="cart-btn" href="winkelwagen.html" aria-label="Winkelwagen">🛒<span class="cart-count" hidden>0</span></a>
      <button class="menu-btn" aria-label="Menu" onclick="document.getElementById('nav').classList.toggle('open')">☰</button>
    </div>
  </div>`;
  const f = document.getElementById("site-footer");
  if (f) f.innerHTML = `
  <div class="cta-band"><div class="wrap">
    <div><h2>Twijfelt u welke scootmobiel bij u past?</h2><p>Bel ons of kom vrijblijvend langs. Wij nemen alle tijd voor u.</p></div>
    <div class="cta-actions"><a class="btn btn-white btn-lg" href="${PHONE_LINK}">📞 Bel ${PHONE}</a><a class="btn btn-outline-w btn-lg" href="contact.html">Proefrit plannen</a></div>
  </div></div>
  <div class="wrap footer-grid">
    <div>${LOGO}<p>Al meer dan 14 jaar uw vertrouwde adres voor scootmobielen en mobiliteitshulpmiddelen in Heerlen en omgeving.</p></div>
    <div><h4>Aanbod</h4><a href="aanbod.html?cat=Scootmobielen">Scootmobielen</a><a href="aanbod.html?cat=Rolstoelen">Rolstoelen</a><a href="aanbod.html?cat=Rollators">Rollators</a><a href="aanbod.html?cat=E-step">E-steps</a></div>
    <div><h4>Bezoek ons</h4><p>Crutserveldweg 9<br>6416 AD Heerlen</p><p>Di t/m za: 10:00 – 15:00<br>Zo en ma: gesloten</p></div>
    <div><h4>Contact</h4><a href="${PHONE_LINK}">${PHONE}</a><a href="mailto:info@scootmobielandmore.nl">info@scootmobielandmore.nl</a><a href="${WA_LINK}">WhatsApp</a></div>
  </div>
  <div class="wrap footer-bottom"><span>© 2026 Scootmobiel &amp; More</span><span>Demo-ontwerp door <b>Identi Media</b>. Create your identity.</span></div>`;
  const wa = document.createElement("a"); wa.className = "wa-float"; wa.href = WA_LINK; wa.setAttribute("aria-label", "Stuur ons een WhatsApp");
  wa.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" fill="#fff"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.8 14.2c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1a17 17 0 0 1-1.7-.6 13.3 13.3 0 0 1-5.1-4.5c-.6-.8-1.1-1.8-1.1-2.9 0-1 .5-1.6.8-1.9.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l2 .9c.3.2.5.2.5.4.1.1.1.7-.1 1.3Z"/></svg>';
  document.body.appendChild(wa);
}

/* ---------- Scroll-animaties ---------- */
function reveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  els.forEach(e => io.observe(e));
}

document.addEventListener("DOMContentLoaded", () => {
  chrome(); renderFeatured(); renderShop(); renderProduct(); renderCart(); initForms(); updateBadge(); reveal();
});
