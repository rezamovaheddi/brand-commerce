(() => {
  "use strict";
  const DATA = window.DermaviaCatalog;
  if (!DATA || !Array.isArray(DATA.products)) return;
  const products = DATA.products;
  const productById = new Map(products.map((p) => [p.id, p]));
  const STORAGE_KEY = "dermavia_v6_state";
  const LEGACY_KEY = "dermavia_v5_cart";
  const channel = ("BroadcastChannel" in window) ? new BroadcastChannel("dermavia_cart_sync_v6") : null;
  const faDigits = "۰۱۲۳۴۵۶۷۸۹";
  const normalizeDigits = (value) => String(value ?? "").replace(/[۰-۹٠-٩]/g, (d) => {
    const fa = faDigits.indexOf(d);
    if (fa >= 0) return String(fa);
    return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
  });
  const toFa = (value) => String(value).replace(/\d/g, (d) => faDigits[Number(d)]);
  const money = (value) => `${toFa(Number(value || 0).toLocaleString("en-US"))} تومان`;
  const clampQty = (n) => Math.max(1, Math.min(99, Math.floor(Number(n) || 1)));

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && saved.schemaVersion === 6) return saved;
    } catch (_) {}
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
      if (Array.isArray(legacy)) return { schemaVersion: 6, cart: legacy, wishlist: [], updatedAt: 0 };
    } catch (_) {}
    return { schemaVersion: 6, cart: [], wishlist: [], updatedAt: 0 };
  }
  let savedState = loadState();
  let state = {
    cart: sanitizeCart(savedState.cart),
    wishlist: sanitizeWishlist(savedState.wishlist),
    savedForLater: sanitizeCart(savedState.savedForLater),
    couponCode: sanitizeCoupon(savedState.couponCode),
    loyaltyPoints: sanitizePoints(savedState.loyaltyPoints),
    updatedAt: Number(savedState.updatedAt) || 0
  };
  function sanitizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => item && productById.has(item.id))
      .map((item) => ({ id: item.id, qty: clampQty(item.qty) })).slice(0, 30);
  }
  function sanitizeWishlist(raw) {
    return Array.isArray(raw) ? [...new Set(raw.filter((id) => productById.has(id)))].slice(0, products.length) : [];
  }
  function sanitizeCoupon(raw) {
    const code = String(raw || "").trim().toUpperCase();
    return ["DERMAVIA10", "GOLDVIP15"].includes(code) ? code : "";
  }
  function sanitizePoints(raw) {
    const value = Math.floor(Number(raw));
    return Number.isFinite(value) ? Math.max(0, Math.min(10000000, value)) : 0;
  }
  function persist() {
    state.cart = sanitizeCart(state.cart);
    state.wishlist = sanitizeWishlist(state.wishlist);
    state.savedForLater = sanitizeCart(state.savedForLater);
    state.couponCode = sanitizeCoupon(state.couponCode);
    state.loyaltyPoints = sanitizePoints(state.loyaltyPoints);
    state.updatedAt = Math.max(Date.now(), state.updatedAt + 1);
    const payload = { schemaVersion: 6, cart: state.cart, wishlist: state.wishlist, savedForLater: state.savedForLater, couponCode: state.couponCode, loyaltyPoints: state.loyaltyPoints, updatedAt: state.updatedAt };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch (_) {}
    channel?.postMessage({ type: "STATE_SYNC", payload });
    renderShell();
    updatePageWishlist();
  }
  function applyRemote(payload) {
    const timestamp = Number(payload?.updatedAt);
    if (!payload || payload.schemaVersion !== 6 || !Number.isFinite(timestamp) || timestamp <= state.updatedAt) return;
    state = { cart: sanitizeCart(payload.cart), wishlist: sanitizeWishlist(payload.wishlist), savedForLater: sanitizeCart(payload.savedForLater), couponCode: sanitizeCoupon(payload.couponCode), loyaltyPoints: sanitizePoints(payload.loyaltyPoints), updatedAt: timestamp };
    renderShell();
    updatePageWishlist();
  }
  channel?.addEventListener("message", (event) => { if (event.data?.type === "STATE_SYNC") applyRemote(event.data.payload); });
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try { applyRemote(JSON.parse(event.newValue)); } catch (_) {}
  });

  function productArt(type, prefix="product") {
    const safePrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, "") || "product";
    const defs = `<defs>
      <linearGradient id="${safePrefix}-gold" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#805b20"/><stop offset=".28" stop-color="#f6e5b8"/><stop offset=".55" stop-color="#bb8732"/><stop offset=".78" stop-color="#fff4d0"/><stop offset="1" stop-color="#765018"/></linearGradient>
      <linearGradient id="${safePrefix}-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff9e8"/><stop offset=".45" stop-color="#dfbd82"/><stop offset="1" stop-color="#a96f20"/></linearGradient>
      <linearGradient id="${safePrefix}-cream" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffefa"/><stop offset=".55" stop-color="#e7dccb"/><stop offset="1" stop-color="#c4ad91"/></linearGradient>
    </defs>`;
    let shape = "";
    if (type === "serum") shape = `<ellipse cx="120" cy="309" rx="61" ry="12" fill="#594126" opacity=".18"/><path d="M105 59 Q105 22 120 22 Q135 22 135 59 L141 81 L99 81Z" fill="url(#${safePrefix}-cream)" stroke="#fff"/><rect x="84" y="76" width="72" height="38" rx="6" fill="url(#${safePrefix}-gold)"/><path d="M85 112 Q58 125 58 157 L58 278 Q58 307 87 307 H153 Q182 307 182 278 V157 Q182 125 155 112Z" fill="url(#${safePrefix}-glass)" stroke="#fff8e6" stroke-width="3"/><path d="M72 145 Q80 132 92 132 V285 Q80 291 72 281Z" fill="#fff" opacity=".35"/><rect x="115" y="118" width="10" height="151" rx="5" fill="#fff8df" opacity=".36"/><g fill="#fff9d8"><circle cx="97" cy="217" r="3"/><circle cx="139" cy="242" r="2.5"/><circle cx="123" cy="182" r="2"/></g>`;
    else if (type === "jar") shape = `<ellipse cx="120" cy="194" rx="84" ry="12" fill="#594126" opacity=".16"/><rect x="42" y="82" width="156" height="108" rx="22" fill="url(#${safePrefix}-cream)" stroke="#fff" stroke-width="3"/><rect x="37" y="48" width="166" height="43" rx="10" fill="url(#${safePrefix}-gold)" stroke="#fff8df"/><path d="M54 105 V166 Q54 181 68 181" stroke="#fff" stroke-width="12" opacity=".52" stroke-linecap="round"/><text x="120" y="139" font-size="15" text-anchor="middle" fill="#73501d" font-family="Vazirmatn,Tahoma,sans-serif" font-weight="800">درماویا</text><text x="120" y="156" font-size="8" text-anchor="middle" fill="#68523b" letter-spacing="1">CARE COLLECTION</text>`;
    else shape = `<ellipse cx="120" cy="310" rx="54" ry="11" fill="#594126" opacity=".17"/><path d="M90 34 H145 Q150 34 150 41 L129 49 V75 H93 V47Z" fill="url(#${safePrefix}-gold)"/><rect x="82" y="70" width="76" height="27" rx="6" fill="url(#${safePrefix}-gold)"/><rect x="59" y="96" width="122" height="211" rx="21" fill="url(#${safePrefix}-glass)" stroke="#fff8e6" stroke-width="3"/><rect x="72" y="117" width="13" height="170" rx="6" fill="#fff" opacity=".46"/><path d="M98 119 V281" stroke="#fff8dc" stroke-width="6" opacity=".25"/>`;
    const viewBox = type === "jar" ? "20 32 200 178" : "35 12 170 312";
    return `<svg class="dv-product-svg" viewBox="${viewBox}" role="img" aria-label="تصویر برداری مفهومی محصول" xmlns="http://www.w3.org/2000/svg">${defs}${shape}</svg>`;
  }
  function renderProductArt(target, type, prefix="product") {
    if (!target) return;
    const safeType = (type === "serum" || type === "jar") ? type : "pump";
    const parsed = new DOMParser().parseFromString(productArt(safeType, prefix), "image/svg+xml");
    const svg = parsed.documentElement;
    if (svg && svg.nodeName.toLowerCase() === "svg") {
      target.replaceChildren(document.importNode(svg, true));
    } else {
      target.replaceChildren();
    }
  }
  function toast(message) {
    const stack = document.querySelector("[data-toast-stack]");
    if (!stack) return;
    const node = document.createElement("div"); node.className = "dv-toast"; node.textContent = message; stack.append(node);
    window.setTimeout(() => node.remove(), 2800);
  }
  function cartTotal() { return state.cart.reduce((sum, item) => sum + (productById.get(item.id)?.price || 0) * item.qty, 0); }
  function renderCart() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = toFa(count); });
    document.querySelectorAll("[data-cart-count-label]").forEach((el) => { el.textContent = `${toFa(count)} قلم`; });
    document.querySelectorAll("[data-cart-total]").forEach((el) => { el.textContent = money(cartTotal()); });
    const list = document.querySelector("[data-cart-list]");
    if (!list) return;
    list.replaceChildren();
    if (!state.cart.length) {
      const empty = document.createElement("p"); empty.className = "dv-empty"; empty.textContent = "سبد خرید شما خالی است."; list.append(empty); return;
    }
    for (const item of state.cart) {
      const p = productById.get(item.id); if (!p) continue;
      const row = document.createElement("article"); row.className = "dv-cart-row";
      const art = document.createElement("div"); art.className = "dv-cart-row-art"; renderProductArt(art, p.type, `cart-${p.id}`);
      const info = document.createElement("div");
      const name = document.createElement("div"); name.className = "dv-cart-row-title"; name.textContent = p.name;
      const meta = document.createElement("div"); meta.className = "dv-cart-row-meta"; meta.textContent = `${p.volume} • قیمت نمونه ${money(p.price * item.qty)}`;
      const controls = document.createElement("div"); controls.className = "dv-cart-row-controls";
      const qty = document.createElement("span"); qty.className = "dv-cart-row-meta"; qty.textContent = `تعداد: ${toFa(item.qty)}`;
      const actions = document.createElement("div"); actions.className = "dv-qty-controls";
      const minus = document.createElement("button"); minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label", `کاهش تعداد ${p.name}`); minus.dataset.cartChange = "dec"; minus.dataset.productId = p.id;
      const plus = document.createElement("button"); plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", `افزایش تعداد ${p.name}`); plus.dataset.cartChange = "inc"; plus.dataset.productId = p.id;
      actions.append(minus, plus); controls.append(qty, actions); info.append(name, meta, controls); row.append(art, info); list.append(row);
    }
  }
  function renderShell() {
    renderCart();
    if (document.body.dataset.page === "checkout") renderCheckoutPage();
    if (document.body.dataset.page === "loyalty") renderLoyaltyPage();
  }
  function addToCart(id) {
    if (!productById.has(id)) return;
    const found = state.cart.find((item) => item.id === id);
    if (found) found.qty = clampQty(found.qty + 1); else state.cart.push({ id, qty: 1 });
    persist(); toast("محصول به سبد نمونه اضافه شد.");
  }
  function changeQty(id, direction) {
    const item = state.cart.find((entry) => entry.id === id); if (!item) return;
    if (direction === "inc") item.qty = clampQty(item.qty + 1);
    else if (direction === "dec") item.qty -= 1;
    if (item.qty <= 0) state.cart = state.cart.filter((entry) => entry.id !== id);
    persist();
  }
  function toggleWishlist(id) {
    if (!productById.has(id)) return;
    state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter((x) => x !== id) : [...state.wishlist, id];
    persist(); toast(state.wishlist.includes(id) ? "به علاقه‌مندی‌ها اضافه شد." : "از علاقه‌مندی‌ها حذف شد.");
  }
  function updatePageWishlist() {
    document.querySelectorAll("[data-wishlist]").forEach((button) => {
      const active = state.wishlist.includes(button.dataset.wishlist);
      button.setAttribute("aria-pressed", String(active));
      button.textContent = active ? "♥" : "♡";
      button.setAttribute("aria-label", active ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها");
    });
  }
  const cartDialog = document.getElementById("globalCartDialog");
  const menuDialog = document.getElementById("globalMenuDialog");
  document.addEventListener("click", (event) => {
    const openCart = event.target.closest("[data-open-cart]"); if (openCart) { renderCart(); cartDialog?.showModal(); }
    const openMenu = event.target.closest("[data-open-menu]"); if (openMenu) menuDialog?.showModal();
    const close = event.target.closest("[data-close-dialog]"); if (close) close.closest("dialog")?.close();
    const add = event.target.closest("[data-cart-add]"); if (add) addToCart(add.dataset.cartAdd);
    const qty = event.target.closest("[data-cart-change]"); if (qty) changeQty(qty.dataset.productId, qty.dataset.cartChange);
    const wish = event.target.closest("[data-wishlist]"); if (wish) toggleWishlist(wish.dataset.wishlist);
    const zoom = event.target.closest("[data-zoom-product]"); if (zoom) {
      const p = productById.get(zoom.dataset.zoomProduct); const target = document.querySelector("[data-zoom-content]");
      if (p && target) { target.replaceChildren(); const wrap = document.createElement("div"); renderProductArt(wrap, p.type, `zoom-${p.id}`); target.append(wrap); document.getElementById("globalZoomDialog")?.showModal(); }
    }
  });
  document.querySelectorAll("dialog").forEach((dialog) => dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  }));

  // Common safe live search. User input is always a text node; no user HTML is parsed.
  const searchForm = document.querySelector("[data-global-search]");
  const searchInput = searchForm?.querySelector("input[name=q]");
  const searchResults = document.getElementById("globalSearchResults");
  function searchMatches(query) {
    const q = String(query || "").trim().toLocaleLowerCase("fa");
    return q ? products.filter((p) => `${p.name} ${p.subtitle} ${p.volume}`.toLocaleLowerCase("fa").includes(q)).slice(0,4) : [];
  }
  searchInput?.addEventListener("input", () => {
    const matches = searchMatches(searchInput.value); searchResults?.replaceChildren();
    if (!matches.length) { searchResults?.classList.remove("is-open"); searchInput.setAttribute("aria-expanded","false"); return; }
    matches.forEach((p) => {
      const link = document.createElement("a"); link.className = "dv-search-result"; link.role = "option"; link.href = `product-detail.html?id=${encodeURIComponent(p.id)}`; link.textContent = `${p.name} — ${p.volume}`; searchResults.append(link);
    });
    searchResults.classList.add("is-open"); searchInput.setAttribute("aria-expanded","true");
  });
  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault(); const params = new URLSearchParams(); if (searchInput?.value.trim()) params.set("q", searchInput.value.trim());
    window.location.href = `products.html${params.size ? `?${params}` : ""}`;
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-global-search]")) { searchResults?.classList.remove("is-open"); searchInput?.setAttribute("aria-expanded","false"); }
  });

  function parseBound(value) {
    if (value == null || value === "") return null;
    const normalized = normalizeDigits(value);
    if (!/^\d+$/.test(normalized)) return null;
    const number = Number(normalized);
    return Number.isSafeInteger(number) && number >= 0 ? number : null;
  }
  function renderProductsPage() {
    const grid = document.getElementById("productGrid"); if (!grid) return;
    const params = new URLSearchParams(window.location.search);
    const stateFromUrl = {
      q: (params.get("q") || "").slice(0, 120), category: ["all","serum","cream","essence"].includes(params.get("category")) ? params.get("category") : "all",
      min: parseBound(params.get("min")), max: parseBound(params.get("max")),
      sort: ["relevance","price-asc","price-desc","name-asc","name-desc"].includes(params.get("sort")) ? params.get("sort") : "relevance"
    };
    const categoryRadios = [...document.querySelectorAll('input[name="category"]')];
    const minInput = document.getElementById("minPrice"), maxInput = document.getElementById("maxPrice"), sortSelect = document.getElementById("sortProducts");
    const count = document.getElementById("resultCount"), chips = document.getElementById("activeFilters");
    const q = stateFromUrl.q.trim().toLocaleLowerCase("fa");
    let filtered = products.filter((p) => {
      const matchesQ = !q || `${p.name} ${p.subtitle} ${p.volume}`.toLocaleLowerCase("fa").includes(q);
      const matchesCategory = stateFromUrl.category === "all" || p.category === stateFromUrl.category;
      const matchesMin = stateFromUrl.min == null || p.price >= stateFromUrl.min;
      const matchesMax = stateFromUrl.max == null || p.price <= stateFromUrl.max;
      return matchesQ && matchesCategory && matchesMin && matchesMax;
    });
    const sorters = {
      "price-asc": (a,b) => a.price-b.price, "price-desc": (a,b) => b.price-a.price,
      "name-asc": (a,b) => a.name.localeCompare(b.name,"fa"), "name-desc": (a,b) => b.name.localeCompare(a.name,"fa")
    };
    if (sorters[stateFromUrl.sort]) filtered.sort(sorters[stateFromUrl.sort]);
    categoryRadios.forEach((radio) => { radio.checked = radio.value === stateFromUrl.category; });
    if (minInput) minInput.value = stateFromUrl.min ?? ""; if (maxInput) maxInput.value = stateFromUrl.max ?? "";
    if (sortSelect) sortSelect.value = ["relevance", ...Object.keys(sorters)].includes(stateFromUrl.sort) ? stateFromUrl.sort : "relevance";
    count.textContent = `${toFa(filtered.length)} محصول نمونه از ${toFa(products.length)} محصول`;
    chips.replaceChildren();
    const addChip = (label, key) => {
      const chip = document.createElement("span"); chip.className = "dv-filter-chip";
      const text = document.createElement("span"); text.textContent = label;
      const button = document.createElement("button"); button.type = "button"; button.textContent = "×"; button.setAttribute("aria-label", `حذف فیلتر ${label}`); button.dataset.removeFilter = key;
      chip.append(text,button); chips.append(chip);
    };
    if (q) addChip(`جست‌وجو: ${stateFromUrl.q}`, "q");
    if (stateFromUrl.category !== "all") addChip(({serum:"سرم",cream:"کرم",essence:"اسانس"})[stateFromUrl.category] || "نوع محصول", "category");
    if (stateFromUrl.min != null) addChip(`از ${toFa(stateFromUrl.min.toLocaleString("en-US"))} تومان`, "min");
    if (stateFromUrl.max != null) addChip(`تا ${toFa(stateFromUrl.max.toLocaleString("en-US"))} تومان`, "max");
    if (!filtered.length) {
      const empty = document.createElement("div"); empty.className = "dv-empty";
      const title = document.createElement("strong"); title.textContent = "محصولی با این فیلترها پیدا نشد.";
      const copy = document.createElement("p"); copy.textContent = "فیلترها را تغییر دهید یا همه فیلترها را پاک کنید.";
      const clear = document.createElement("button"); clear.className = "dv-soft-btn"; clear.type = "button"; clear.id = "emptyClearFilters"; clear.textContent = "پاک‌کردن فیلترها";
      empty.append(title,copy,clear); grid.replaceChildren(empty);
    } else {
      const cards = filtered.map((p) => {
        const card = document.createElement("article"); card.className = "dv-product-card";
        const art = document.createElement("div"); art.className = "dv-card-art"; renderProductArt(art, p.type, `card-${p.id}`);
        const body = document.createElement("div"); body.className = "dv-product-card-body";
        const category = document.createElement("span"); category.className = "dv-section-kicker"; category.textContent = ({serum:"سرم نمونه",cream:"کرم نمونه",essence:"اسانس نمونه"})[p.category];
        const title = document.createElement("h3"); title.textContent = p.name;
        const sub = document.createElement("p"); sub.className = "dv-subtitle"; sub.textContent = p.subtitle;
        const meta = document.createElement("div"); meta.className = "dv-card-meta";
        const vol = document.createElement("span"); vol.textContent = p.volume;
        const sample = document.createElement("span"); sample.textContent = "اطلاعات نمونه"; meta.append(vol,sample);
        const price = document.createElement("div"); price.className = "dv-price"; price.textContent = money(p.price);
        const caption = document.createElement("span"); caption.className = "dv-price-caption"; caption.textContent = "قیمت نمونه — نیازمند تأیید"; price.append(caption);
        const actions = document.createElement("div"); actions.className = "dv-card-actions";
        const link = document.createElement("a"); link.href = `product-detail.html?id=${encodeURIComponent(p.id)}`; link.textContent = "مشاهده جزئیات";
        const wish = document.createElement("button"); wish.type = "button"; wish.dataset.wishlist = p.id; wish.setAttribute("aria-pressed",String(state.wishlist.includes(p.id))); wish.setAttribute("aria-label", state.wishlist.includes(p.id) ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"); wish.textContent = state.wishlist.includes(p.id) ? "♥" : "♡";
        actions.append(link,wish); body.append(category,title,sub,meta,price,actions); card.append(art,body); return card;
      });
      grid.replaceChildren(...cards);
    }
    grid.setAttribute("aria-busy","false");
    const navSearch = document.getElementById("globalSearch"); if (navSearch && stateFromUrl.q && navSearch.value !== stateFromUrl.q) navSearch.value = stateFromUrl.q;
  }
  function updateUrl(next) {
    const params = new URLSearchParams();
    if (next.q) params.set("q",next.q);
    if (next.category && next.category !== "all") params.set("category",next.category);
    if (next.min != null && Number.isFinite(next.min)) params.set("min",String(next.min));
    if (next.max != null && Number.isFinite(next.max)) params.set("max",String(next.max));
    if (next.sort && next.sort !== "relevance") params.set("sort",next.sort);
    const query = params.toString(); history.pushState({},"",`${location.pathname}${query ? `?${query}` : ""}`); renderProductsPage();
  }
  function currentFilters() {
    const p = new URLSearchParams(location.search);
    return { q:p.get("q")||"", category:p.get("category")||"all", min:p.has("min")?Number(p.get("min")):null, max:p.has("max")?Number(p.get("max")):null, sort:p.get("sort")||"relevance" };
  }
  if (document.body.dataset.page === "products") {
    renderProductsPage();
    document.addEventListener("change", (event) => {
      if (event.target.matches('input[name="category"]')) updateUrl({...currentFilters(),category:event.target.value});
      if (event.target.id === "sortProducts") updateUrl({...currentFilters(),sort:event.target.value});
    });
    document.getElementById("applyPrice")?.addEventListener("click", () => {
      const minRaw = document.getElementById("minPrice").value, maxRaw = document.getElementById("maxPrice").value;
      const min = minRaw.trim() === "" ? null : parseBound(minRaw), max = maxRaw.trim() === "" ? null : parseBound(maxRaw);
      const error = document.getElementById("priceFilterError");
      let errorText = "";
      if ((minRaw.trim() && min == null) || (maxRaw.trim() && max == null)) errorText = "قیمت را فقط با رقم وارد کنید.";
      else if (min != null && max != null && min > max) errorText = "حداقل قیمت نباید از حداکثر قیمت بیشتر باشد.";
      if (error) { error.textContent = errorText; error.hidden = !errorText; }
      if (errorText) { toast(errorText); return; }
      updateUrl({...currentFilters(),min,max});
    });
    const clearAll = () => { history.pushState({},"",location.pathname); renderProductsPage(); };
    document.getElementById("clearFilters")?.addEventListener("click",clearAll);
    document.getElementById("productGrid")?.addEventListener("click", (event) => { if (event.target.closest("#emptyClearFilters")) clearAll(); });
    document.getElementById("activeFilters")?.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-filter]"); if (!btn) return;
      const next = currentFilters(); const key = btn.dataset.removeFilter;
      if (key === "q") next.q = ""; else if (key === "category") next.category = "all"; else next[key] = null;
      updateUrl(next);
    });
    window.addEventListener("popstate",renderProductsPage);
  }

  function setupMobilePurchaseBar() {
    const bar = document.querySelector(".dv-mobile-buybar");
    const primary = document.getElementById("pdpAddToCart");
    if (!bar || !primary || primary.disabled) { if (bar) bar.hidden = true; return; }
    const sync = () => {
      const isMobile = window.matchMedia("(max-width: 760px)").matches;
      if (!isMobile) { bar.hidden = true; return; }
      const primaryBottomDocument = primary.getBoundingClientRect().bottom + window.scrollY;
      // Only reveal the fixed bar after the main CTA has scrolled above the viewport.
      bar.hidden = window.scrollY <= primaryBottomDocument;
    };
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  const SHIPPING_FREE_THRESHOLD = 2500000;
  const SHIPPING_GIFT_THRESHOLD = 4500000;
  const COUPON_CODES = ["DERMAVIA10", "GOLDVIP15"];
  let checkoutStep = 1;
  let checkoutDraft = null;
  let paymentLocked = false;

  function cartCount() { return state.cart.reduce((sum, item) => sum + item.qty, 0); }
  function setCoupon(code, announce = true) {
    const normalized = sanitizeCoupon(code);
    if (!normalized) { toast("کد باشگاه معتبر نیست."); return false; }
    state.couponCode = normalized; persist();
    if (announce) toast(`کد ${normalized} برای پیش‌نمایش تسویه انتخاب شد.`);
    return true;
  }
  function moveToSaved(id) {
    const item = state.cart.find((entry) => entry.id === id); if (!item) return;
    const saved = state.savedForLater.find((entry) => entry.id === id);
    if (saved) saved.qty = clampQty(saved.qty + item.qty);
    else state.savedForLater.push({ id: item.id, qty: item.qty });
    state.cart = state.cart.filter((entry) => entry.id !== id);
    persist(); toast("محصول به فهرست «ذخیره برای بعد» منتقل شد.");
  }
  function restoreSaved(id) {
    const item = state.savedForLater.find((entry) => entry.id === id); if (!item) return;
    const inCart = state.cart.find((entry) => entry.id === id);
    if (inCart) inCart.qty = clampQty(inCart.qty + item.qty);
    else if (state.cart.length < 30) state.cart.push({ id, qty: item.qty });
    state.savedForLater = state.savedForLater.filter((entry) => entry.id !== id);
    persist(); toast("محصول دوباره به سبد منتقل شد.");
  }
  function cartProgress(total) {
    const width = Math.max(0, Math.min(100, (total / SHIPPING_GIFT_THRESHOLD) * 100));
    const freeReached = total >= SHIPPING_FREE_THRESHOLD;
    const giftReached = total >= SHIPPING_GIFT_THRESHOLD;
    let message = "";
    if (giftReached) message = "آستانه دوم تکمیل شده: سمپل ۱۰ میل کرم خاویار و جعبه هدیه مخملی در طرح نسخه ۶.۰ پیش‌بینی شده است.";
    else if (freeReached) message = `ارسال اکسپرس رایگان در طرح نسخه ۶.۰ فعال می‌شود؛ تا هدیه مرحله دوم ${money(SHIPPING_GIFT_THRESHOLD - total)} باقی مانده است.`;
    else message = `برای رسیدن به آستانه ارسال اکسپرس رایگان ${money(SHIPPING_FREE_THRESHOLD - total)} دیگر به سبد اضافه کنید.`;
    return { width, freeReached, giftReached, message };
  }
  function renderCheckoutCartLine(item, saved = false) {
    const product = productById.get(item.id); if (!product) return null;
    const row = document.createElement("article"); row.className = "dv-checkout-item";
    const art = document.createElement("div"); art.className = "dv-checkout-item-art"; renderProductArt(art, product.type, `${saved ? "saved" : "checkout"}-${product.id}`);
    const body = document.createElement("div"); body.className = "dv-checkout-item-body";
    const name = document.createElement("strong"); name.textContent = product.name;
    const detail = document.createElement("span"); detail.textContent = `${product.volume} • قیمت واحد نمونه ${money(product.price)}`;
    const price = document.createElement("b"); price.textContent = money(product.price * item.qty);
    const actions = document.createElement("div"); actions.className = "dv-checkout-item-actions";
    if (saved) {
      const restore = document.createElement("button"); restore.type = "button"; restore.className = "dv-soft-btn"; restore.textContent = "بازگرداندن به سبد"; restore.dataset.restoreSaved = item.id;
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "dv-text-btn"; remove.textContent = "حذف"; remove.dataset.removeSaved = item.id;
      actions.append(restore, remove);
    } else {
      const dec = document.createElement("button"); dec.type = "button"; dec.textContent = "−"; dec.setAttribute("aria-label", `کاهش تعداد ${product.name}`); dec.dataset.checkoutQty = "dec"; dec.dataset.productId = item.id;
      const qty = document.createElement("span"); qty.textContent = `تعداد ${toFa(item.qty)}`;
      const inc = document.createElement("button"); inc.type = "button"; inc.textContent = "+"; inc.setAttribute("aria-label", `افزایش تعداد ${product.name}`); inc.dataset.checkoutQty = "inc"; inc.dataset.productId = item.id;
      const save = document.createElement("button"); save.type = "button"; save.className = "dv-text-btn"; save.textContent = "ذخیره برای بعد"; save.dataset.saveLater = item.id;
      actions.append(dec, qty, inc, save);
    }
    body.append(name, detail, price, actions); row.append(art, body); return row;
  }
  function renderShippingProgress(total) {
    const data = cartProgress(total);
    const fill = document.getElementById("shippingGoalFill");
    if (fill) fill.style.width = `${data.width}%`;
    const track = fill?.parentElement;
    if (track) track.setAttribute("aria-valuenow", String(Math.min(SHIPPING_GIFT_THRESHOLD, cartTotal())));
    const one = document.getElementById("shippingGoalOne"); if (one) one.classList.toggle("is-reached", data.freeReached);
    const two = document.getElementById("shippingGoalTwo"); if (two) two.classList.toggle("is-reached", data.giftReached);
    const message = document.getElementById("shippingGoalMessage"); if (message) message.textContent = data.message;
  }
  function renderCheckoutSummary(total) {
    ["checkoutSubtotal", "checkoutReviewSubtotal"].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = money(total); });
    ["checkoutShipping", "checkoutReviewShipping"].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = "پس از تعیین شهر و اتصال سیاست ارسال مشخص می‌شود"; });
    ["checkoutCoupon", "checkoutReviewCoupon"].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = state.couponCode || "بدون کد"; });
    const totalLabel = document.getElementById("checkoutTotal"); if (totalLabel) totalLabel.textContent = money(total);
    const reviewTotal = document.getElementById("checkoutReviewTotal"); if (reviewTotal) reviewTotal.textContent = money(total);
  }
  function renderCheckoutPage() {
    if (document.body.dataset.page !== "checkout") return;
    const total = cartTotal();
    const list = document.getElementById("checkoutCartItems");
    if (list) {
      list.replaceChildren();
      if (!state.cart.length) { const empty = document.createElement("p"); empty.className = "dv-empty"; empty.textContent = "سبد خرید خالی است. برای ادامه، ابتدا محصولی انتخاب کنید."; list.append(empty); }
      else state.cart.forEach((item) => { const row = renderCheckoutCartLine(item); if (row) list.append(row); });
    }
    const savedList = document.getElementById("savedForLaterItems");
    if (savedList) {
      savedList.replaceChildren();
      if (!state.savedForLater.length) { const empty = document.createElement("p"); empty.className = "dv-muted"; empty.textContent = "هنوز محصولی ذخیره نشده است."; savedList.append(empty); }
      else state.savedForLater.forEach((item) => { const row = renderCheckoutCartLine(item, true); if (row) savedList.append(row); });
    }
    const couponInput = document.getElementById("checkoutCouponInput");
    if (couponInput && couponInput.value !== state.couponCode) couponInput.value = state.couponCode;
    const couponStatus = document.getElementById("checkoutCouponStatus");
    if (couponStatus) couponStatus.textContent = state.couponCode ? `کد ${state.couponCode} انتخاب شده است؛ مبلغ تخفیف در این پیش‌نمایش محاسبه نمی‌شود.` : "کدی انتخاب نشده است.";
    renderShippingProgress(total); renderCheckoutSummary(total);
    const count = document.getElementById("checkoutItemCount"); if (count) count.textContent = `${toFa(cartCount())} قلم`;
    const continueButton = document.getElementById("checkoutToDetails"); if (continueButton) continueButton.disabled = !state.cart.length;
    updateCheckoutSteps();
    if (checkoutStep === 3) renderReviewLines();
  }
  function updateCheckoutSteps() {
    [1,2,3].forEach((step) => {
      const section = document.getElementById(`checkoutStep${step}`);
      if (section) section.hidden = checkoutStep !== step;
      const marker = document.querySelector(`[data-step-marker="${step}"]`);
      if (marker) { marker.classList.toggle("is-current", checkoutStep === step); marker.classList.toggle("is-complete", checkoutStep > step); marker.setAttribute("aria-current", checkoutStep === step ? "step" : "false"); }
    });
    const title = document.getElementById("checkoutStepHeading");
    if (title) title.textContent = checkoutStep === 1 ? "بررسی سبد خرید" : checkoutStep === 2 ? "اطلاعات ارسال مهمان" : "بازبینی نهایی";
  }
  function renderReviewLines() {
    const target = document.getElementById("checkoutReviewItems"); if (!target) return;
    target.replaceChildren();
    state.cart.forEach((item) => {
      const product = productById.get(item.id); if (!product) return;
      const line = document.createElement("div"); line.className = "dv-review-line";
      const name = document.createElement("span"); name.textContent = `${product.name} × ${toFa(item.qty)}`;
      const price = document.createElement("strong"); price.textContent = money(product.price * item.qty);
      line.append(name, price); target.append(line);
    });
    const customerTarget = document.getElementById("checkoutReviewCustomer");
    if (customerTarget && checkoutDraft) {
      customerTarget.replaceChildren();
      const lines = [
        ["نام", checkoutDraft.fullName], ["موبایل", checkoutDraft.mobile],
        ["استان", checkoutDraft.province], ["شهر", checkoutDraft.city],
        ["کد پستی", checkoutDraft.postalCode], ["نشانی", checkoutDraft.address],
        ["یادداشت هدیه", checkoutDraft.giftNote || "ثبت نشده"]
      ];
      lines.forEach(([label, value]) => { const row = document.createElement("p"); const strong = document.createElement("b"); strong.textContent = `${label}: `; const span = document.createElement("span"); span.textContent = value; row.append(strong, span); customerTarget.append(row); });
    }
  }
  function setCheckoutStep(step) {
    if (step === 2 && !state.cart.length) { toast("سبد خرید خالی است."); return; }
    if (step === 3 && !checkoutDraft) { toast("ابتدا اطلاعات ارسال را تکمیل کنید."); return; }
    checkoutStep = Math.max(1, Math.min(3, step)); renderCheckoutPage();
    const heading = document.getElementById("checkoutStepHeading"); heading?.focus();
  }
  function validateGuestForm() {
    const form = document.getElementById("guestCheckoutForm"); if (!form) return false;
    const fields = Object.fromEntries(["fullName","mobile","province","city","postalCode","address","giftNote"].map((id) => [id, form.elements[id]?.value.trim() || ""]));
    const mobile = normalizeIranMobile(fields.mobile);
    const postal = normalizeIranPostal(fields.postalCode);
    const errors = {
      fullName: fields.fullName.length < 3 ? "نام و نام خانوادگی را کامل وارد کنید." : "",
      mobile: mobile ? "" : "شماره همراه معتبر ایران را وارد کنید.",
      province: fields.province.length < 2 ? "استان را وارد کنید." : "",
      city: fields.city.length < 2 ? "شهر را وارد کنید." : "",
      postalCode: postal ? "" : "کد پستی ۱۰ رقمی معتبر را وارد کنید.",
      address: fields.address.length < 10 ? "نشانی باید حداقل ۱۰ نویسه داشته باشد." : ""
    };
    Object.entries(errors).forEach(([name, message]) => {
      const field = form.elements[name]; const error = document.getElementById(`${name}Error`);
      if (field) { field.setAttribute("aria-invalid", message ? "true" : "false"); field.setCustomValidity(message); }
      if (error) error.textContent = message;
    });
    const firstInvalid = Object.keys(errors).find((key) => errors[key]);
    if (firstInvalid) { form.elements[firstInvalid].focus(); return false; }
    checkoutDraft = { ...fields, mobile, postalCode: postal };
    return true;
  }
  function normalizeIranMobile(raw) {
    const value = normalizeDigits(raw).replace(/[\s\-()]+/g, "");
    const match = value.match(/^(?:(?:\+|00)98|0)?(9(?:0[0-5]|1[0-9]|2[0-3]|3[0-9]|41|9[0-9])\d{7})$/);
    return match ? `0${match[1]}` : null;
  }
  function normalizeIranPostal(raw) {
    const value = normalizeDigits(raw).replace(/[\s\-()]+/g, "");
    return /^(?!(\d)\1{9})(?!(\d)\2{3})[1-9]{4}[1-46-9]\d{5}$/.test(value) ? value : null;
  }
  function renderLoyaltyPage() {
    if (document.body.dataset.page !== "loyalty") return;
    const points = sanitizePoints(state.loyaltyPoints);
    const tier = points >= 2000 ? {name:"اثیری VIP", next:null, floor:2000, code:"GOLDVIP15"} : points >= 1000 ? {name:"طلایی", next:2000, floor:1000, code:"DERMAVIA10"} : {name:"مروارید", next:1000, floor:0, code:"DERMAVIA10"};
    const pointsEl = document.getElementById("loyaltyPoints"); if (pointsEl) pointsEl.textContent = toFa(points);
    const tierName = document.getElementById("loyaltyTierName"); if (tierName) tierName.textContent = tier.name;
    const nextText = document.getElementById("loyaltyNextText"); if (nextText) nextText.textContent = tier.next == null ? "بالاترین سطح تعریف‌شده در این نسخه" : `${toFa(tier.next - points)} امتیاز تا سطح بعدی`;
    const progress = document.getElementById("loyaltyProgressFill"); if (progress) progress.style.width = `${tier.next == null ? 100 : Math.max(0, Math.min(100, (points - tier.floor) / (tier.next - tier.floor) * 100))}%`;
    const activeCoupon = document.getElementById("loyaltySelectedCoupon"); if (activeCoupon) activeCoupon.textContent = state.couponCode || "هیچ کدی انتخاب نشده است";
    document.querySelectorAll("[data-coupon-code]").forEach((button) => {
      const selected = button.dataset.couponCode === state.couponCode;
      button.setAttribute("aria-pressed", String(selected));
      const status = button.querySelector("[data-coupon-status]"); if (status) status.textContent = selected ? "انتخاب شده" : "انتخاب کد";
    });
    const orderState = document.getElementById("loyaltyHistory");
    if (orderState) { orderState.textContent = "هنوز سفارش پرداخت‌شده‌ای برای محاسبه امتیاز در این نمونه ثبت نشده است."; }
  }
  function initCheckoutPage() {
    renderCheckoutPage();
    document.getElementById("checkoutCartItems")?.addEventListener("click", (event) => {
      const button = event.target.closest("button"); if (!button) return;
      const id = button.dataset.productId;
      if (button.dataset.checkoutQty) changeQty(id, button.dataset.checkoutQty);
      if (button.dataset.saveLater) moveToSaved(button.dataset.saveLater);
    });
    document.getElementById("savedForLaterItems")?.addEventListener("click", (event) => {
      const button = event.target.closest("button"); if (!button) return;
      if (button.dataset.restoreSaved) restoreSaved(button.dataset.restoreSaved);
      if (button.dataset.removeSaved) { state.savedForLater = state.savedForLater.filter((item) => item.id !== button.dataset.removeSaved); persist(); }
    });
    document.getElementById("applyCheckoutCoupon")?.addEventListener("click", () => {
      const input = document.getElementById("checkoutCouponInput"); const code = String(input?.value || "").trim().toUpperCase();
      if (!COUPON_CODES.includes(code)) { const status = document.getElementById("checkoutCouponStatus"); if (status) status.textContent = "این کد در فهرست کدهای شناخته‌شده نمونه وجود ندارد."; return; }
      setCoupon(code, false);
    });
    document.getElementById("removeCheckoutCoupon")?.addEventListener("click", () => { state.couponCode = ""; persist(); toast("کد انتخاب‌شده پاک شد."); });
    document.getElementById("checkoutToDetails")?.addEventListener("click", () => setCheckoutStep(2));
    document.getElementById("backToCart")?.addEventListener("click", () => setCheckoutStep(1));
    document.getElementById("guestCheckoutForm")?.addEventListener("submit", (event) => {
      event.preventDefault(); if (validateGuestForm()) setCheckoutStep(3);
    });
    document.getElementById("backToDetails")?.addEventListener("click", () => setCheckoutStep(2));
    document.getElementById("editCartFromReview")?.addEventListener("click", () => setCheckoutStep(1));
    document.getElementById("checkoutPaymentPreview")?.addEventListener("click", (event) => {
      event.preventDefault(); if (paymentLocked) return; paymentLocked = true;
      event.currentTarget.disabled = true; toast("درگاه پرداخت متصل نیست؛ هیچ سفارش یا پرداختی ثبت نشد.");
    });
    document.getElementById("guestCheckoutForm")?.addEventListener("input", (event) => {
      if (event.target.name) { event.target.setCustomValidity(""); const error = document.getElementById(`${event.target.name}Error`); if (error) error.textContent = ""; }
    });
  }
  function initLoyaltyPage() {
    renderLoyaltyPage();
    document.querySelectorAll("[data-coupon-code]").forEach((button) => {
      button.addEventListener("click", () => setCoupon(button.dataset.couponCode));
    });
    document.getElementById("clearLoyaltyCoupon")?.addEventListener("click", () => { state.couponCode = ""; persist(); toast("کد باشگاه از پیش‌نمایش حذف شد."); });
    document.getElementById("copyLoyaltyCoupon")?.addEventListener("click", async () => {
      const code = state.couponCode; if (!code) { toast("ابتدا یک کد را انتخاب کنید."); return; }
      try { await navigator.clipboard.writeText(code); toast("کد باشگاه کپی شد."); }
      catch (_) { const input = document.createElement("input"); input.value = code; document.body.append(input); input.select(); const ok = document.execCommand("copy"); input.remove(); toast(ok ? "کد باشگاه کپی شد." : "کپی خودکار در این مرورگر در دسترس نیست."); }
    });
  }

  function renderPdp() {
    const title = document.getElementById("pdpTitle"); if (!title) return;
    const id = new URLSearchParams(location.search).get("id") || products[0].id;
    const p = productById.get(id);
    if (!p) {
      document.title = "محصول پیدا نشد | درماویا";
      title.textContent = "این محصول در کاتالوگ نمونه پیدا نشد.";
      document.getElementById("pdpSubtitle").textContent = "شناسه محصول معتبر نیست یا محصول از فهرست نمونه حذف شده است.";
      document.getElementById("pdpArt").replaceChildren();
      document.getElementById("pdpPrice").textContent = "—";
      document.getElementById("pdpVolume").textContent = "—";
      document.getElementById("pdpAddToCart").disabled = true;
      document.getElementById("mobilePdpAdd").disabled = true;
      document.querySelector(".dv-mobile-buybar")?.setAttribute("hidden", "");
      return;
    }
    document.title = `${p.name} | درماویا`;
    title.textContent = p.name;
    document.getElementById("pdpBreadcrumbName").textContent = p.name;
    document.getElementById("pdpSubtitle").textContent = p.subtitle;
    document.getElementById("pdpPrice").textContent = money(p.price);
    document.getElementById("mobilePdpPrice").textContent = money(p.price);
    document.getElementById("pdpVolume").textContent = p.volume;
    document.getElementById("pdpDescription").textContent = p.description;
    document.getElementById("detailOverview").textContent = p.description;
    const art = document.getElementById("pdpArt"); renderProductArt(art, p.type, `pdp-${p.id}`);
    const add = () => addToCart(p.id);
    document.getElementById("pdpAddToCart").addEventListener("click",add);
    document.getElementById("mobilePdpAdd").addEventListener("click",add);
    const zoom = document.getElementById("zoomProduct"); zoom.dataset.zoomProduct = p.id;
    const wish = document.getElementById("pdpWishlist"); wish.dataset.wishlist = p.id;
    updatePageWishlist();
    setupMobilePurchaseBar();
  }
  renderShell();
  if (document.body.dataset.page === "pdp") renderPdp();
  if (document.body.dataset.page === "checkout") initCheckoutPage();
  if (document.body.dataset.page === "loyalty") initLoyaltyPage();
})();
