/* ==========================================================
   VK Herbal Hair Oil – site logic
   EDIT THIS CONFIG to change prices, offer text or WhatsApp number.
   ========================================================== */
const CONFIG = {
  whatsapp: "919043935655",                 // country code + number, no "+"
  announcement: "Cash on Delivery available · Delivered all over India in 5–7 days",
  products: [
    { id: "100", size: "100 ml", mrp: 199, price: 179 },
    { id: "200", size: "200 ml", mrp: 399, price: 349 },
    { id: "300", size: "300 ml", mrp: 599, price: 499 },
    { id: "500", size: "500 ml", mrp: 799, price: 699, flag: "Best Value" }
  ],
  reviewsVisible: 6                          // reviews shown before "Show more"
};

(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rupee = n => "₹" + n.toLocaleString("en-IN");
  const off = p => Math.round((p.mrp - p.price) / p.mrp * 100);
  const per100 = p => Math.round(p.price / parseInt(p.size, 10) * 100);
  const byId = id => CONFIG.products.find(p => p.id === id);
  const waLink = text => "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- Static bits ---------- */
  $("#year").textContent = new Date().getFullYear();
  const ann = $("#announce");
  if (CONFIG.announcement) $("#announceText").textContent = CONFIG.announcement; else ann.hidden = true;
  const minPrice = Math.min(...CONFIG.products.map(p => p.price));
  $("#fromPrice").textContent = rupee(minPrice);
  $("#waFloat").href = waLink("Hi, I'd like to know more about VK Herbal Hair Oil");
  $("#contactWa").href = waLink("Hi, I'd like to know more about VK Herbal Hair Oil");
  $("#founderWa").href = waLink("Hi Oviya, I'd like to know more about VK Hair Oil");

  /* ---------- Bottle illustration (scales with size) ---------- */
  const bottle = (id, h) => {
    const w = Math.round(h * 0.42);
    return `<svg width="${w}" height="${h}" viewBox="0 0 60 142" aria-hidden="true">
      <defs><linearGradient id="cap${id}${h}" x1="0" x2="1"><stop offset="0" stop-color="#8c6a22"/><stop offset=".45" stop-color="#f0d68e"/><stop offset="1" stop-color="#9a7428"/></linearGradient>
      <linearGradient id="gl${id}${h}" x1="0" x2="1"><stop offset="0" stop-color="#0d120c"/><stop offset=".3" stop-color="#1f2a1c"/><stop offset="1" stop-color="#070906"/></linearGradient></defs>
      <rect x="19" y="1" width="22" height="20" rx="3" fill="url(#cap${id}${h})"/>
      <rect x="22" y="20" width="16" height="7" fill="#151b13"/>
      <path d="M22 27h16c8 4 14 9 14 18v88a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8V45c0-9 6-14 14-18Z" fill="url(#gl${id}${h})" stroke="#c9a44c" stroke-opacity=".35"/>
      <ellipse cx="30" cy="88" rx="17" ry="31" fill="#050605" stroke="#c9a44c" stroke-width="1.2"/>
      <text x="30" y="86" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="17" font-weight="700" fill="#e6cb84">VK</text>
      <text x="30" y="98" text-anchor="middle" font-family="Manrope,sans-serif" font-size="4.6" letter-spacing=".8" fill="#e6cb84">HERBAL</text>
      <circle cx="26" cy="107" r="2.4" fill="#c0392b"/><circle cx="31" cy="108" r="2" fill="#9bbf4a"/><circle cx="35" cy="106.5" r="1.8" fill="#f1ead8"/>
    </svg>`;
  };
  const artH = { "100": 112, "200": 130, "300": 150, "500": 170 };

  /* ---------- Product selector ---------- */
  let current = CONFIG.products[0].id, qty = 1;
  const sizesEl = $("#sizes");
  sizesEl.innerHTML = CONFIG.products.map(p =>
    `<button type="button" class="size" role="radio" aria-checked="false" data-id="${p.id}">
      ${p.flag ? `<span class="size__flag">${esc(p.flag)}</span>` : ""}<b>${p.size}</b><small>${rupee(p.price)}</small></button>`).join("");

  const renderProduct = () => {
    const p = byId(current);
    $$(".size", sizesEl).forEach(b => b.setAttribute("aria-checked", b.dataset.id === current));
    $("#priceNow").textContent = rupee(p.price);
    $("#priceMrp").textContent = rupee(p.mrp);
    $("#priceOff").textContent = off(p) + "% OFF";
    $("#pricePer").textContent = `${p.size} · ${rupee(per100(p))} per 100 ml · Inclusive of all taxes`;
    $("#qty").textContent = qty;
  };
  sizesEl.addEventListener("click", e => {
    const b = e.target.closest(".size"); if (!b) return;
    current = b.dataset.id; renderProduct();
  });
  sizesEl.addEventListener("keydown", e => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const ids = CONFIG.products.map(p => p.id);
    const i = (ids.indexOf(current) + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length;
    current = ids[i]; renderProduct(); $(`.size[data-id="${current}"]`).focus();
  });
  $("#qtyMinus").onclick = () => { qty = Math.max(1, qty - 1); renderProduct(); };
  $("#qtyPlus").onclick = () => { qty = Math.min(20, qty + 1); renderProduct(); };
  $("#addToBag").onclick = () => { addToBag(current, qty); toast(`Added ${qty} × ${byId(current).size} to your bag`); openBag(); };
  $("#buyNow").onclick = () => {
    const p = byId(current);
    window.open(waLink(`Hi, I want to order VK Herbal Hair Oil:\n\n${qty} × ${p.size} – ${rupee(p.price * qty)}\n\nPayment: Cash on Delivery`), "_blank", "noopener");
  };
  renderProduct();

  /* ---------- Size cards ---------- */
  $("#sizeCards").innerHTML = CONFIG.products.map(p => `
    <article class="scard reveal">
      ${p.flag ? `<span class="scard__flag">${esc(p.flag)}</span>` : ""}
      <div class="scard__art">${bottle(p.id, artH[p.id] || 140)}</div>
      <h3>${p.size}</h3>
      <p class="scard__price">${rupee(p.price)}<s>${rupee(p.mrp)}</s></p>
      <p class="scard__per">${off(p)}% off · ${rupee(per100(p))}/100 ml</p>
      <button class="btn btn--dark btn--sm" data-add="${p.id}"><svg class="i"><use href="#i-bag"/></svg> Add to Bag</button>
    </article>`).join("");
  $("#sizeCards").addEventListener("click", e => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    addToBag(b.dataset.add, 1); toast(`Added ${byId(b.dataset.add).size} to your bag`); openBag();
  });

  /* ---------- Bag ---------- */
  let bag = store.get("vk_bag", {});
  Object.keys(bag).forEach(k => { if (!byId(k)) delete bag[k]; });
  const drawer = $("#drawer"), scrim = $("#scrim");

  function addToBag(id, n) { bag[id] = Math.min(20, (bag[id] || 0) + n); saveBag(); }
  function saveBag() { store.set("vk_bag", bag); renderBag(); }
  function bagTotal() { return Object.entries(bag).reduce((s, [id, n]) => s + byId(id).price * n, 0); }

  function renderBag() {
    const items = Object.entries(bag).filter(([, n]) => n > 0);
    const count = items.reduce((s, [, n]) => s + n, 0);
    const c = $("#bagCount"); c.textContent = count; c.classList.toggle("show", count > 0);
    $("#bagEmpty").hidden = items.length > 0;
    $("#checkout").hidden = items.length === 0;
    $("#bagList").innerHTML = items.map(([id, n]) => {
      const p = byId(id);
      return `<li class="bag-item" data-id="${id}">
        <div class="bag-item__art">${bottle(id + "b", 58)}</div>
        <div><h4>VK Herbal Hair Oil</h4><small>${p.size} · ${rupee(p.price)}</small>
          <div class="qty"><button type="button" data-d="-1" aria-label="Decrease">−</button><span>${n}</span><button type="button" data-d="1" aria-label="Increase">+</button></div></div>
        <div class="bag-item__right"><b>${rupee(p.price * n)}</b><button type="button" class="bag-remove" data-rm>Remove</button></div>
      </li>`;
    }).join("");
    $("#bagTotal").textContent = rupee(bagTotal());
  }
  $("#bagList").addEventListener("click", e => {
    const li = e.target.closest(".bag-item"); if (!li) return;
    const id = li.dataset.id;
    if (e.target.closest("[data-rm]")) delete bag[id];
    const d = e.target.closest("[data-d]");
    if (d) { bag[id] += +d.dataset.d; if (bag[id] < 1) delete bag[id]; if (bag[id] > 20) bag[id] = 20; }
    saveBag();
  });

  let lastFocus = null;
  function openBag() {
    lastFocus = document.activeElement;
    scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add("show"));
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#bagClose").focus(), 50);
  }
  function closeBag() {
    scrim.classList.remove("show"); drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => { scrim.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  }
  $("#bagOpen").onclick = openBag;
  $("#bagClose").onclick = closeBag;
  scrim.onclick = closeBag;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) closeBag(); });
  $$("[data-close-bag]").forEach(a => a.addEventListener("click", closeBag));

  /* Checkout -> WhatsApp */
  const saved = store.get("vk_customer", {});
  ["coName", "coPhone", "coAddr", "coCity", "coPin"].forEach(k => { if (saved[k]) $("#" + k).value = saved[k]; });
  $("#checkout").addEventListener("submit", e => {
    e.preventDefault();
    const v = k => $("#" + k).value.trim();
    const msg = $("#coMsg");
    const phone = v("coPhone").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!v("coName")) return fail("Please enter your name.", "coName");
    if (!/^[6-9]\d{9}$/.test(phone)) return fail("Please enter a valid 10-digit mobile number.", "coPhone");
    if (v("coAddr").length < 8) return fail("Please enter your full address.", "coAddr");
    if (!v("coCity")) return fail("Please enter your city.", "coCity");
    if (!/^\d{6}$/.test(v("coPin"))) return fail("Please enter a valid 6-digit pincode.", "coPin");
    msg.textContent = "";
    store.set("vk_customer", { coName: v("coName"), coPhone: v("coPhone"), coAddr: v("coAddr"), coCity: v("coCity"), coPin: v("coPin") });

    const lines = Object.entries(bag).map(([id, n]) => { const p = byId(id); return `• ${n} × ${p.size} – ${rupee(p.price * n)}`; });
    const text =
`*New Order – VK Herbal Hair Oil*

${lines.join("\n")}

*Total: ${rupee(bagTotal())}*
Payment: Cash on Delivery

*Delivery Details*
Name: ${v("coName")}
Mobile: ${phone}
Address: ${v("coAddr")}
City: ${v("coCity")} – ${v("coPin")}`;
    window.open(waLink(text), "_blank", "noopener");
    toast("Opening WhatsApp – press Send to confirm your order");
    function fail(t, id) { msg.textContent = t; $("#" + id).focus(); }
  });
  renderBag();

  /* ---------- Mobile menu ---------- */
  const nav = $("#nav"), menuBtn = $("#menuBtn");
  menuBtn.onclick = () => { const o = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); };
  $$("a", nav).forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

  /* ---------- Toast ---------- */
  let tt;
  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 2600); }

  /* ---------- Reveal on scroll ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px" }) : null;
  const watch = () => $$(".reveal:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));
  watch();

  /* ---------- Reviews (Firebase) ---------- */
  const grid = $("#reviewGrid"), moreBtn = $("#moreReviews");
  let expanded = false;
  const applyLimit = () => {
    const cards = $$(".review", grid);
    cards.forEach((c, i) => c.classList.toggle("is-hidden", !expanded && i >= CONFIG.reviewsVisible));
    moreBtn.hidden = cards.length <= CONFIG.reviewsVisible;
    moreBtn.textContent = expanded ? "Show fewer reviews" : `Show all ${cards.length} reviews`;
  };
  moreBtn.onclick = () => { expanded = !expanded; applyLimit(); if (!expanded) $("#reviews").scrollIntoView({ behavior: "smooth" }); };

  const loadReviews = async () => {
    const T = window.firebaseTools, db = window.firebaseDB; if (!T || !db) return;
    try {
      const snap = await T.getDocs(T.query(T.collection(db, "feedbacks"), T.orderBy("date", "desc")));
      $$(".review[data-remote]", grid).forEach(n => n.remove());
      snap.docs.map(d => d.data()).forEach(fb => {
        if (!fb || !fb.name || !fb.message) return;
        const r = Math.max(1, Math.min(5, parseInt(fb.rating, 10) || 5));
        const fig = document.createElement("figure");
        fig.className = "review"; fig.dataset.remote = "1";
        fig.innerHTML = `<div class="stars" aria-label="${r} out of 5 stars">${"★".repeat(r)}${"☆".repeat(5 - r)}</div>
          <blockquote>“${esc(fb.message)}”</blockquote>
          <figcaption><span class="avatar">${esc(fb.name.trim().charAt(0).toUpperCase())}</span>${esc(fb.name)}${fb.location ? " · " + esc(fb.location) : ""}</figcaption>`;
        grid.appendChild(fig);
      });
      applyLimit();
    } catch (err) { console.warn("Reviews could not be loaded", err); }
  };
  if (window.firebaseDB) loadReviews(); else window.addEventListener("firebase-ready", loadReviews, { once: true });

  /* Write a review */
  const formWrap = $("#reviewFormWrap"), form = $("#reviewForm"), out = $("#rvMsgOut");
  let rating = 5;
  const paintStars = n => $$("#rate button").forEach(b => b.classList.toggle("on", +b.dataset.v <= n));
  paintStars(rating);
  $("#rate").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { rating = +b.dataset.v; paintStars(rating); } });
  $("#writeReview").onclick = () => { formWrap.hidden = !formWrap.hidden; if (!formWrap.hidden) { $("#rvName").focus(); formWrap.scrollIntoView({ behavior: "smooth", block: "center" }); } };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("#rvName").value.trim(), location = $("#rvLoc").value.trim(), message = $("#rvMsg").value.trim();
    out.className = "form-msg";
    if (!name || !message) { out.textContent = "Please enter your name and review."; return; }
    const T = window.firebaseTools, db = window.firebaseDB;
    if (!T || !db) { out.textContent = "Reviews are unavailable right now. Please try again later."; return; }
    const btn = $("#rvSubmit"); btn.disabled = true; btn.textContent = "Submitting…";
    try {
      await T.addDoc(T.collection(db, "feedbacks"), { name, location, message, rating, date: T.serverTimestamp() });
      form.reset(); rating = 5; paintStars(5);
      out.className = "form-msg ok"; out.textContent = "Thank you! Your review has been posted.";
      await loadReviews();
    } catch (err) {
      console.error(err); out.textContent = "Sorry, your review could not be submitted. Please try again.";
    } finally { btn.disabled = false; btn.textContent = "Submit Review"; }
  });
})();
