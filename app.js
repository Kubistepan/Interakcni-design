"use strict";

const root = document.querySelector("#root");
const dialog = document.querySelector("#dialog");
const notification = document.querySelector("#notification");
const storageKey = "aj-produkty-prototype-v1";
const sampleAddress = { label: "Sklad Praha", street: "Průmyslová 124", zip: "102 00", city: "Praha 10" };
const sampleAccount = {
  email: "anna@firma.cz", company: "AJ Solutions s.r.o.", ico: "12345678",
  dic: "CZ12345678", first: "Anna", last: "Korálová", phone: "+420 777 222 333",
  ...sampleAddress
};
function loadData() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}
const data = {
  cart: {}, compare: [], profiles: {}, account: "", orders: [], addresses: {},
  lists: {}, quotes: [], projectRequests: [], reviews: {}, favorites: {}, vat: true, ...loadData()
};
const allProducts = "Všechny produkty";
const categories = {
  Kancelář: ["Kancelářský nábytek", "Chytřejší pracoviště", "Ergonomické a funkční vybavení pro kanceláře všech velikostí."],
  "Sklad a dílna": ["Sklad a dílna", "Skladové vybavení", "Odolné a variabilní vybavení pro efektivní využití každého skladu."],
  Škola: ["Vybavení pro školy", "Prostor pro vzdělávání", "Bezpečné a odolné vybavení pro třídy i společné prostory."],
  Jídelna: ["Jídelny a odpočinkové zóny", "Pohodlí každý den", "Praktický nábytek pro příjemné společné chvíle."],
  "Venkovní vybavení": ["Venkovní vybavení", "Prostor také venku", "Odolné vybavení pro firemní areály, školy a veřejné prostory."],
  Akce: ["Akční nabídka", "Výhodné ceny", "Oblíbené vybavení pro pracoviště za mimořádně výhodné ceny."]
};
const state = {
  category: "Akce", search: "", filters: {}, detail: {},
  checkout: { delivery: "Kurýr AJ", payment: "Faktura", address: 0, services: [], reference: "" },
  auth: {}, afterLogin: "", lastOrder: null
};
const paths = {
  arrow: '<path d="m12 19-7-7 7-7m-7 7h14"/>',
  cart: '<path d="M2 3h2l2.6 12h12l3-9H5"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  grid: '<path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z"/>',
  heart: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
  trash: '<path d="M3 6h18M8 6V3h8v3m3 0-1 15H6L5 6m5 4v7m4-7v7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>'
};
const escape = (value = "") => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const icon = (name, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const money = value => `${Math.round(value).toLocaleString("cs-CZ")} Kč`;
const price = value => `<span class="price"><strong>${money(data.vat ? value * 1.21 : value)}</strong><small>${data.vat ? "včetně" : "bez"} DPH</small></span>`;
const button = (label, action, value = "", variant = "primary", extra = "") =>
  `<button type="button" class="btn btn-${variant}" data-action="${action}" data-value="${escape(value)}" ${extra}>${label}</button>`;
const link = (label, page, variant = "primary") => `<a class="btn btn-${variant}" href="#${page}">${label}</a>`;
const product = id => products.find(item => item.id === Number(id));
const selected = value => value ? " checked" : "";
const normalize = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const account = () => data.profiles[data.account];
const addresses = () => data.addresses[data.account] || [];
const list = () => data.lists[data.account] || {};
const details = id => (state.detail[id] ||= { qty: 1, tab: "Popis", photo: 0, depth: 0, color: 0 });
const route = () => (location.hash.slice(1) || "home").split("/");
const colorsFor = id => productColors[id] || [];
const colorName = (id, color = 0) => colorsFor(id)[color]?.[0];
const cartKey = (id, depth = 0, color = 0) => color ? `${id}:${depth}:${color}` : `${id}:${depth}`;
const cartRows = () => Object.entries(data.cart).map(([key, qty]) => {
  const [id, depth, color = 0] = key.split(":").map(Number);
  return { key, p: product(id), depth, color, qty };
}).filter(row => row.p && row.qty > 0);
const cartCount = () => cartRows().reduce((sum, row) => sum + row.qty, 0);
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // The current session still works if the browser blocks file storage.
  }
}
function go(page) {
  const next = "#" + page;
  if (location.hash === next) render();
  else location.hash = next;
}
let timer;
function notify(message, cart = false) {
  clearTimeout(timer);
  notification.innerHTML = `${icon("check")} <span>${escape(message)}</span>${cart ? '<a href="#checkout">Zobrazit košík</a>' : ""}`;
  notification.hidden = false;
  timer = setTimeout(() => { notification.hidden = true; }, 4000);
}
function modal(title, content) {
  dialog.innerHTML = `<div class="modal"><button class="modal-close" type="button" data-action="close" aria-label="Zavřít">${icon("x")}</button><h2 id="dialog-title">${title}</h2>${content}</div>`;
  refreshFormFields(dialog);
  if (!dialog.open) dialog.showModal();
}
function breadcrumb(...labels) {
  return `<nav class="breadcrumb" aria-label="Drobečková navigace">${route()[0] !== "catalog" ? `<button data-action="back">${icon("arrow", 15)} Zpět</button>` : ""}<a href="#home">Domů</a>${labels.map(label => `<span>${icon("chevron", 12)} ${escape(label)}</span>`).join("")}</nav>`;
}
function logo() {
  return '<span>AJ</span><b>PRODUKTY</b>';
}
function vatSwitch() {
  return `<div class="vat-switch" aria-label="Zobrazení cen">
      <button data-action="vat" data-value="gross" class="${data.vat ? "active" : ""}" aria-pressed="${data.vat}">s DPH</button>
      <button data-action="vat" data-value="net" class="${!data.vat ? "active" : ""}" aria-pressed="${!data.vat}">bez DPH</button>
    </div>`;
}
function searchForm() {
  return `<form class="searchbox" data-form="search">
      <button aria-label="Vyhledat">${icon("search")}</button><input name="query" aria-label="Hledat produkty" placeholder="Hledat produkty, kategorie nebo číslo výrobku" value="${escape(state.search)}"><kbd>Enter</kbd>
    </form>`;
}
function quickLinks() {
  return `<a href="#${account() ? "account" : "login"}">${icon("user")}Účet</a>
    <a href="#wishlist" aria-label="Můj seznam" title="Můj seznam">${icon("heart")}Můj seznam</a>
    <a href="#compare">${icon("list")}Srovnání${data.compare.length ? `<b>${data.compare.length}</b>` : ""}</a>
    <a href="#checkout">${icon("cart")}Košík${cartCount() ? `<b>${cartCount()}</b>` : ""}</a>`;
}
function navigationLinks() {
  return `<button class="products-button" data-action="shop">${icon("grid", 17)} Produkty</button>
    ${Object.keys(categories).map(category => `<button class="nav-link ${route()[0] === "catalog" && category === state.category && !state.search ? "active" : ""}" data-action="category" data-value="${category}">${category}</button>`).join("")}
    <span class="nav-spacer" aria-hidden="true"></span><a class="nav-link nav-extra" href="#catalogs">Katalogy</a>
    <a class="nav-link" href="#spaces">Vzorové prostory</a><a class="nav-link" href="#request">Poptávka na míru</a>`;
}
function header() {
  return `<div class="topbar"><div class="container topbar-inner">
    ${vatSwitch()}<div class="top-benefits"><span>✓ Doprava zdarma od 5 000 Kč</span><span>30 let zkušeností</span><span>Kontakt: 800 700 700</span></div>
  </div></div>
  <header><div class="container header-main">
    <a class="logo" href="#home" aria-label="AJ Produkty, úvod">${logo()}</a>
    <button class="mobile-menu-button" type="button" data-action="mobile-menu" aria-haspopup="dialog">${icon("menu")} Menu</button>
    ${searchForm()}
    <div class="header-actions">
      ${quickLinks()}
    </div>
  </div>
  <nav class="nav" aria-label="Hlavní navigace"><div class="container nav-inner">
    ${navigationLinks()}
  </div></nav></header>
  <nav class="mobile-quickbar" aria-label="Rychlá navigace">
    <button type="button" data-action="mobile-search" aria-haspopup="dialog">${icon("search")}Hledat</button>
    ${quickLinks()}
  </nav>`;
}
function footer() {
  return `<footer><div class="container"><a href="#home" class="logo light">${logo()}</a>
    <p>Chytřejší řešení pro lepší pracoviště.<small class="prototype-note">Školní prototyp · ukázková data</small></p>
    <div><a href="#help">Obchodní podmínky</a><a href="#help/doprava">Doprava a platba</a><a href="#help/kontakt">Kontakt</a></div>
  </div></footer>`;
}
const unique = values => [...new Set(values)];
function filters() {
  return (state.filters[state.search ? "search:" + state.search : state.category] ||= {
    types: [], materials: [], max: 60000, width: "", sort: "Doporučené", view: "grid"
  });
}
function matchesSearch(p, words) {
  const text = normalize([p.name, p.code, p.category, p.kind, p.type, p.material, ...p.materials, p.desc].join(" "));
  return words.every(word => text.includes(word));
}
function width(p) {
  return ({1: 1000, 2: 1500, 33: 1200})[p.id] || 800;
}
function spec(p, depth = 0) {
  const shelves = p.kind === "Regály" || p.id === 33;
  return {
    "Číslo výrobku": p.code, "Materiál": p.material, "Šířka": `${width(p)} mm`,
    ...(shelves ? { "Výška": "2000 mm", "Hloubka": depth ? "500 mm" : "400 mm", "Nosnost police": p.id === 2 ? "250 kg" : "300 kg" } : {})
  };
}
function stars(rating) {
  return `<div class="stars" aria-label="Hodnocení ${rating} z 5">${Array.from({length: 5}, () => icon("star", 13)).join("")}<b>${rating}</b></div>`;
}
function compareCheck(p) {
  return `<label class="compare-check"><input type="checkbox" data-change="compare" value="${p.id}"${selected(data.compare.includes(p.id))}> Přidat ke srovnání</label>`;
}
function colors(p, current) {
  const options = colorsFor(p.id);
  if (!options.length) return "";
  return `<div class="color-options" aria-label="Barevné varianty">
    <strong>${current === undefined ? "Barvy" : "Barva: " + colorName(p.id, current)}</strong>
    <div>${options.map(([name, shade], index) => {
      const sample = `<span class="color-sample" style="--sample:${shade}" aria-hidden="true"></span>`;
      return current === undefined
        ? `<a href="#detail/${p.id}/${index}" title="${name}" aria-label="${p.name}, barva ${name}">${sample}</a>`
        : `<button type="button" data-action="color" data-value="${index}" aria-pressed="${index === current}">${sample}${name}</button>`;
    }).join("")}</div></div>`;
}
function card(p, view) {
  return `<article class="product-card ${view === "list" ? "list-card" : ""}">
    <div class="product-media"><a href="#detail/${p.id}"><img src="${p.image}" alt="${escape(p.name)}" loading="lazy"></a><span class="badge">${escape(p.badge)}</span>
      <button class="heart" data-action="list-add" data-value="${p.id}" aria-label="Přidat ${escape(p.name)} do nákupního seznamu" title="Přidat do nákupního seznamu">${icon("heart")}</button>
    </div><div class="product-body">
      <a href="#detail/${p.id}" class="product-title">${escape(p.name)}</a><p>${escape(p.desc)}</p>
      <span class="code">Číslo výrobku: ${p.code}</span>${stars(p.rating)}
      <span class="availability"><i></i>Skladem ${p.stock} ks</span>
      ${colors(p)}<div class="card-bottom">${price(p.price)}${button("Přidat do košíku", "add", p.id)}</div>${compareCheck(p)}
    </div></article>`;
}
function catalog() {
  const f = filters();
  const expanded = state.expandedFilters === (state.search || state.category);
  const [title, eyebrow, description] = state.category === allProducts
    ? [allProducts, "", "Vyberte vybavení podle typu, materiálu nebo rozměrů."]
    : categories[state.category];
  const words = normalize(state.search).split(/\s+/).filter(Boolean);
  const available = words.length ? products.filter(p => matchesSearch(p, words)) : products.filter(p => state.category === allProducts || p.category === state.category);
  const availableTypes = unique(available.map(p => p.type)).sort((a, b) => a.localeCompare(b, "cs"));
  const availableMaterials = unique(available.flatMap(p => p.materials)).sort((a, b) => a.localeCompare(b, "cs"));
  const visible = available.filter(p => (!f.types.length || f.types.includes(p.type))
    && f.materials.every(material => p.materials.includes(material)) && p.price <= f.max
    && (!f.width || width(p) <= Number(f.width)));
  if (f.sort === "Nejlevnější") visible.sort((a, b) => a.price - b.price);
  if (f.sort === "Nejdražší") visible.sort((a, b) => b.price - a.price);
  if (f.sort === "Nejlépe hodnocené") visible.sort((a, b) => b.rating - a.rating);
  const choices = (items, key) => items.map(item => `<label>
    <input type="checkbox" data-filter="${key}" value="${escape(item)}"${selected(f[key].includes(item))}>
    ${escape(item)}
  </label>`).join("");
  const saved = data.favorites[state.search ? "search:" + state.search : state.category];
  return `<main id="main" class="container page">
    ${breadcrumb(...(words.length ? ["Vyhledávání"] : [state.category, title]))}
    <div class="catalog-heading"><div>
      <span class="eyebrow">${words.length ? "Vyhledávání" : eyebrow}</span>
      <h1>${words.length ? `Výsledky pro „${escape(state.search)}“` : title}</h1>
      <p>${words.length ? "Vyberte produkt nebo výsledky upřesněte filtrem." : description}</p>
    </div><div class="category-photo"><img src="${state.category === "Akce" ? productPhotos.office[0] : state.category === "Kancelář" ? office : warehouse}" alt=""><a href="#guide">Průvodce výběrem ${icon("arrow", 16)}</a></div></div>
    <div class="catalog-layout"><aside class="filters">
      <button class="mobile-filter-toggle" type="button" data-action="mobile-filters" aria-controls="catalog-filters" aria-expanded="${expanded}">
        ${expanded ? "Skrýt filtry" : "Zobrazit filtry"}${icon("chevron", 16)}
      </button>
      <div id="catalog-filters" class="filter-content${expanded ? " is-expanded" : ""}">
      <div class="filter-title"><h3>Filtry</h3><button data-action="reset-filters">Vymazat vše</button></div>
      <details class="filter-section" open><summary>Typ produktu</summary>${choices(availableTypes, "types")}</details>
      <details class="filter-section" open><summary>Materiál</summary>${choices(availableMaterials, "materials")}</details>
      <div class="filter-section"><b>Cenové rozpětí</b><input aria-label="Maximální cena bez DPH" type="range" min="1000" max="60000" step="100" value="${f.max}" data-filter="max">
        <div class="range"><span>Od 1 000 Kč</span><span>Do ${money(f.max)}</span></div>
      </div>
      ${state.category !== "Akce" || words.length ? `<form class="filter-section" data-form="width"><label for="max-width"><b>Maximální šířka (mm)</b></label><input id="max-width" name="width" type="number" min="1" max="10000" value="${escape(f.width)}"><button class="btn btn-secondary">Použít šířku</button></form>` : ""}
      ${button("Uložit filtr", "save-filter", "", "secondary")}
      ${saved ? button("Použít uložený filtr", "restore-filter", "", "ghost") : ""}
    </div></aside><section aria-label="Výsledky">
      <div class="result-tools"><div><b>${visible.length} ${visible.length === 1 ? "produkt" : visible.length > 1 && visible.length < 5 ? "produkty" : "produktů"}</b>
      ${["types", "materials"].flatMap(key => f[key].map(item => button(escape(item) + " ×", "clear-filter", key + "|" + item, "ghost"))).join("")}</div>
      <div class="view-tools"><label>Řadit podle <select data-filter="sort">${["Doporučené", "Nejlevnější", "Nejdražší", "Nejlépe hodnocené"].map(x => `<option${x === f.sort ? " selected" : ""}>${x}</option>`).join("")}</select></label>
      <div class="view-switch">${["grid", "list"].map(view => `<button class="${view === f.view ? "active" : ""}" data-action="view" data-value="${view}" aria-label="${view === "grid" ? "Mřížka" : "Seznam"}" aria-pressed="${view === f.view}">${icon(view)}</button>`).join("")}</div></div></div>
      <div class="product-${f.view}">${visible.map(p => card(p, f.view)).join("") || `<div class="empty-results"><h2>Žádné produkty</h2><p>Zkuste změnit hledaný výraz nebo upravit výběr filtrů.</p>${button("Vymazat filtry", "reset-filters", "", "secondary")}${words.length ? button("Zrušit hledání", "clear-search", "", "secondary") : ""}</div>`}</div>
    </section></div>
    ${data.compare.length ? `<div class="compare-bar"><div><b>Vybráno: ${data.compare.length}</b><span>Produkty ke srovnání</span></div>${link("Porovnat produkty", "compare")}</div>` : ""}
  </main>`;
}
function detail(p, color) {
  if (!p) return missing();
  const d = details(p.id);
  if (colorName(p.id, color) && color !== undefined) d.color = color;
  const specs = spec(p, d.depth);
  if (colorName(p.id, d.color)) specs.Barva = colorName(p.id, d.color);
  const shelves = Boolean(specs["Nosnost police"]);
  const photos = p.id === 1 ? [p.image, warehouse, office] : [p.image, p.category === "Kancelář" ? office : warehouse];
  const ownReviews = data.reviews[p.id] || [];
  const reviews = p.id === 1
    ? [{name: "Martin, Brno", rating: 5, comment: "Regál je stabilní a montáž byla opravdu rychlá. Oceňujeme i přesné informace o nosnosti."}, ...ownReviews]
    : ownReviews;
  const tabs = ["Popis", "Parametry", "Ke stažení", "Recenze"];
  const definitions = {
    Šířka: "Vnější šířka výrobku od levého k pravému okraji.",
    Výška: "Celková výška sestaveného výrobku.",
    Hloubka: "Vnější rozměr od přední po zadní hranu.",
    "Nosnost police": "Maximální rovnoměrně rozložené zatížení jedné police."
  };
  const params = `<div class="spec-card"><h3>Základní parametry</h3><dl>${Object.entries(specs).map(([label, value]) => `<dt>${label}${definitions[label] ? `<button class="info-button" data-action="info" data-value="${escape(definitions[label])}" aria-label="Vysvětlit: ${label}" title="${escape(definitions[label])}">${icon("info", 15)}</button>` : ""}</dt><dd>${escape(value)}</dd>`).join("")}</dl></div>`;
  const reviewCards = reviews.map(r => `<article class="review-card"><div><b>${escape(r.name)}</b>${stars(r.rating)}</div><p>${escape(r.comment)}</p></article>`);
  return `<main class="container page">
    ${breadcrumb(p.category, p.kind, p.name)}
    <div class="detail-layout"><div class="gallery">
      <div class="thumbs">${photos.map((src, i) => `<button class="${d.photo === i ? "active" : ""}" data-action="photo" data-value="${i}" aria-label="Fotografie ${i + 1}"><img src="${src}" alt=""></button>`).join("")}</div>
      <div class="main-image"><span class="badge">${escape(p.badge)}</span><img src="${photos[d.photo]}" alt="${escape(d.photo ? "Ilustrační fotografie prostředí" : p.name)}"><button class="zoom" data-action="zoom" data-value="${photos[d.photo]}">${icon("search")} Zvětšit</button></div>
    </div><div class="detail-info">
      <span class="eyebrow">${shelves ? "AJ Strong" : "AJ Produkty"}</span><h1>${escape(p.name)}</h1><p class="lead">${escape(p.desc)}</p>
      <div class="rating-row">${stars(p.rating)}<button data-action="show-reviews">${reviews.length} recenzí</button><span>Č. výrobku: ${p.code}</span></div>
      <div class="key-points">${(shelves ? [`Nosnost police ${specs["Nosnost police"]}`, "Bezšroubová montáž", "Výškově nastavitelné police"] : [p.material, `Šířka ${specs["Šířka"]}`, p.kind]).map(value => `<span>${icon("check")} ${escape(value)}</span>`).join("")}</div>
      ${p.id === 1 ? `<div class="option"><b>Rozměry (V × Š × H) <button class="info-button" data-action="info" data-value="Rozměry jsou uvedeny v pořadí výška, šířka a hloubka." aria-label="Vysvětlit rozměry">${icon("info", 16)}</button></b><div>${[0, 1].map(i => `<button class="${d.depth === i ? "selected" : ""}" data-action="variant" data-value="${i}">2000 × 1000 × ${i ? "500" : "400"} mm</button>`).join("")}</div></div>` : ""}
      ${colors(p, d.color)}
      <div class="purchase-box"><div class="price big">${price(p.price)}</div>
        <div class="stock"><i></i><b>Skladem: ${p.stock} ks</b><span>Dodání 2–3 pracovní dny</span></div>
        <div class="buy-row">${quantity(d.qty, "detail-qty", p.id)}${button(icon("cart") + " Přidat do košíku", "add-detail", p.id)}</div>
        ${compareCheck(p)} ${button(icon("heart", 16) + " Přidat do nákupního seznamu", "list-add", p.id, "ghost")}
      </div>
      <div class="service-notes">${["Záruka 7 let", "Návrh řešení zdarma", "Možnost montáže"].map(x => `<span>${icon("check", 16)} ${x}</span>`).join("")}</div>
    </div></div>
    <section class="tabs-section"><div class="tabs">${tabs.map(tab => `<button class="${tab === d.tab ? "active" : ""}" data-action="tab" data-value="${tab}">${tab === "Recenze" ? `Recenze (${reviews.length})` : tab}</button>`).join("")}</div>
    ${d.tab === "Popis" ? `<div class="tab-content"><div><h2>${shelves ? "Spolehlivý základ každého skladu" : "Popis produktu"}</h2><p>${escape(p.desc)}</p></div>${params}</div>` : ""}
    ${d.tab === "Parametry" ? `<div class="tab-content">${params}</div>` : ""}
    ${d.tab === "Ke stažení" ? `<div class="empty-tab"><a href="assets/katalog.pdf" target="_blank" rel="noopener">Otevřít PDF katalog</a><a href="assets/katalog.pdf" download>Stáhnout PDF katalog</a></div>` : ""}
    ${d.tab === "Recenze" ? `<div class="review-list">${reviewCards.join("") || "<p>Zatím bez recenzí.</p>"}</div>` : ""}
    </section>
    <section class="reviews"><div><span class="eyebrow">Hodnocení zákazníků</span><h2>Recenze produktu</h2></div><div class="review-score"><strong>${p.rating.toLocaleString("cs-CZ")}</strong>${stars(p.rating)}</div>${d.tab === "Recenze" ? "" : reviewCards[0] || ""}${button("Přidat recenzi", "review", p.id, "secondary")}</section>
  </main>`;
}
function quantity(qty, action, key) {
  return `<div class="qty">
    <button type="button" data-action="${action}" data-value="${key}|-1" aria-label="Snížit počet kusů"${qty <= 1 ? " disabled" : ""}>${icon("minus", 17)}</button>
    <b aria-label="Počet kusů">${qty}</b>
    <button type="button" data-action="${action}" data-value="${key}|1" aria-label="Zvýšit počet kusů">${icon("plus", 17)}</button>
  </div>`;
}
function pageTitle(title, eyebrow = "", description = "") {
  return `<div class="page-title">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h1>${title}</h1>${description ? `<p>${description}</p>` : ""}</div>`;
}
function comparePage() {
  const items = data.compare.map(product).filter(Boolean);
  const labels = unique(items.flatMap(p => Object.keys(spec(p))));
  const row = (label, cells) => `<tr><th scope="row">${label}</th>${cells.map(value => `<td>${value}</td>`).join("")}</tr>`;
  return `<main class="container page">${breadcrumb("Srovnání produktů")}${pageTitle("Srovnání produktů", "Rozhodujte se jednoduše", "Porovnejte ceny, dostupnost a parametry vybraných produktů.")}
    ${items.length ? `<div class="comparison"><table class="comparison-table">
      <thead><tr><th scope="col">Produkty</th>${items.map(p => `<th scope="col"><div class="compare-product">
        <img src="${p.image}" alt=""><a href="#detail/${p.id}">${escape(p.name)}</a><span>Číslo výrobku: ${p.code}</span>
        ${button(icon("x", 16), "remove-compare", p.id, "ghost", 'aria-label="Odebrat ze srovnání"')}
        ${button("Přidat do košíku", "add", p.id)}
      </div></th>`).join("")}</tr></thead>
      <tbody>${row("Cena", items.map(p => price(p.price)))}${row("Dostupnost", items.map(p => `Skladem ${p.stock} ks`))}
      <tr><th colspan="${items.length + 1}" class="table-section-title">Technické parametry</th></tr>
      ${labels.map(label => row(label, items.map(p => escape(spec(p)[label] || "—")))).join("")}</tbody></table></div>` :
      `<div class="empty-results"><h2>Nemáte vybrané produkty</h2><p>Při prohlížení katalogu zaškrtněte Přidat ke srovnání.</p>${link("Vybrat produkty", "catalog")}</div>`}
  </main>`;
}
const registrationHints = {
  ico: "Přesně 8 číslic, např. 12345678.",
  dic: "CZ a 8 až 10 číslic, např. CZ12345678.",
  company: "Oficiální název firmy, např. AJ Solutions s.r.o.",
  label: "Krátký název adresy, např. Hlavní kancelář.",
  street: "Ulice a číslo, např. Průmyslová 124.",
  zip: "Pět číslic, např. 102 00.",
  city: "Název města, např. Humpolec nebo Praha 10.",
  first: "Křestní jméno, např. Jan.",
  last: "Příjmení, např. Novák.",
  email: "Adresa ve formátu jmeno@firma.cz.",
  phone: "9 číslic, případně +420, např. +420 777 123 456.",
  password: "Alespoň 8 znaků, např. TestAJ2026.",
  confirm: "Zadejte znovu stejné heslo."
};
function field(label, name, value = "", options = "", registration = false) {
  const hint = registration ? registrationHints[name] : "";
  const required = registration && options.split(" ").includes("required");
  return `<label class="form-field${required ? " registration-required" : ""}">
    <span>${label}${required ? ' <span aria-hidden="true">*</span>' : ""}</span>
    ${hint ? `<small class="field-hint" id="reg-${name}-hint">${hint}</small>` : ""}
    <input name="${name}" value="${escape(value)}" ${options}${hint ? ` aria-label="${escape(label)}" aria-describedby="reg-${name}-hint reg-${name}-error"` : ""}>
    ${hint ? `<small class="field-error" id="reg-${name}-error" aria-live="polite"></small>` : ""}
  </label>`;
}
const addressText = a => a ? `[${escape(a.label || a.company || "Dodací adresa")}] ${escape(a.street)}, ${escape(a.zip)} ${escape(a.city)}` : "Zvolte dodací adresu";
function addressFields(a = {}, registration = false) {
  const addressField = (...args) => field(...args, registration);
  return `<div class="local-grid">${addressField("Název adresy", "label", a.label, "required")}${addressField("Ulice a číslo popisné", "street", a.street, "required")}
    ${addressField("PSČ", "zip", a.zip, 'required inputmode="numeric" pattern="[0-9]{3} ?[0-9]{2}" title="Zadejte pět číslic, např. 102 00"')}
    ${addressField("Město", "city", a.city, 'required autocomplete="address-level2"')}</div>`;
}
function loginPage() {
  return `<main class="container page auth-page">${breadcrumb("Přihlášení")}
    <div class="auth-layout"><div class="auth-intro">
      <span class="eyebrow">Účet AJ Produkty</span><h1>Vítejte zpět</h1>
      <p>Přihlaste se ke svému účtu a pokračujte tam, kde jste naposledy skončili.</p>
      <ul>${["Přehled objednávek", "Uložené fakturační a dodací adresy", "Nákupní seznam a poptávky"].map(item => `<li>${icon("check", 16)} ${item}</li>`).join("")}</ul>
    </div><form class="register-card login-card" data-form="login">
      <div class="login-heading"><span class="eyebrow">Existující zákazník</span><h2>Přihlášení k účtu</h2><p>Zadejte údaje, které jste použili při registraci.</p></div>
      <div class="login-fields">${field("E-mail", "email", state.auth.email, 'type="email" required autocomplete="username" placeholder="jmeno@firma.cz"')}
      ${field("Heslo pro prototyp", "password", "", 'type="password" required autocomplete="current-password" placeholder="Ukázkové heslo"')}
      <button class="btn btn-primary full">Přihlásit se</button>
      <span class="muted">Ještě nemáte účet?</span>
      ${button("Vytvořit nový účet", "register", "", "secondary")}
      ${button("Přihlásit se ukázkovým účtem", "demo", "", "ghost")}
      <small class="muted">Přihlášení je místní simulace. Používejte ukázkové údaje.</small></div>
    </form></div>
  </main>`;
}
function registerPage() {
  const registrationField = (...args) => field(...args, true);
  const a = state.auth;
  const company = a.kind !== "person";
  return `<main class="container page auth-page">${breadcrumb("Registrace účtu")}${pageTitle("Vytvoření účtu", "Účet AJ Produkty")}
    <form class="register-card local-form" data-form="register" novalidate>
      <p class="muted">Povinná pole mají hvězdičku (*) a barevné označení.</p><h2>Typ účtu</h2><div class="choice-buttons">${button("Firemní účet", "account-kind", "company", company ? "primary" : "secondary")}${button("Soukromá osoba", "account-kind", "person", company ? "secondary" : "primary")}</div>
      ${company ? `<h2>Firemní údaje</h2><div class="local-grid">${registrationField("IČ", "ico", a.ico, 'required inputmode="numeric" pattern="[0-9]{8}" title="IČ musí obsahovat přesně osm číslic"')}
      ${registrationField("DIČ (nepovinné)", "dic", a.dic, 'pattern="CZ[0-9]{8,10}" title="Například CZ12345678"')}</div>
      ${button("Vyhledat firmu podle IČ", "lookup", "", "secondary")}
      ${a.lookup ? `<p class="inline-note">${escape(a.lookup)}</p>` : ""}
      ${registrationField("Název společnosti", "company", a.company, "required")}` : ""}
      <h2>Fakturační adresa</h2>${addressFields({label: "Hlavní adresa", ...a}, true)}
      <h2>Kontaktní údaje</h2><div class="local-grid">${registrationField("Jméno", "first", a.first, "required")}${registrationField("Příjmení", "last", a.last, "required")}
      ${registrationField("E-mail", "email", a.email, 'type="email" required autocomplete="username"')}${registrationField("Telefon", "phone", a.phone, 'type="tel" required')}</div>
      <h2>Přihlašovací údaje</h2><div class="local-grid">${registrationField("Heslo pro prototyp", "password", "", 'type="password" minlength="8" required autocomplete="new-password"')}${registrationField("Potvrzení hesla", "confirm", "", 'type="password" minlength="8" required autocomplete="new-password"')}</div>
      <button class="btn btn-primary">Vytvořit účet</button>
    </form>
  </main>`;
}
function privatePage(title, body) {
  return `<main class="container page">${breadcrumb("Můj účet", title)}
    ${pageTitle(title, "Účet AJ Produkty")}
    ${account() ? `<div class="account-layout"><nav class="account-nav" aria-label="Můj účet">
      <a href="#account">Přehled účtu</a><a href="#addresses">Má nastavení a dodací adresy</a>
      <a href="#orders">Historie objednávek</a><a href="#wishlist">Můj seznam</a>${button("Odhlásit se", "logout", "", "ghost")}
    </nav><div class="account-content">${body}</div></div>` : `<div class="empty-results"><h2>Přihlaste se do zákaznického účtu</h2>${link("Přihlásit se", "login")}</div>`}
  </main>`;
}
function accountPage() {
  const a = account();
  return privatePage("Můj účet", a ? `<section class="register-card"><h2>${escape(a.first + " " + a.last)}</h2>
    <p>${escape(a.company || "Soukromý účet")}</p><p>${escape(a.email)}</p>
    ${a.ico ? `<p>IČ: ${escape(a.ico)}${a.dic ? ` · DIČ: ${escape(a.dic)}` : ""}</p>` : ""}
    <h3>Fakturační adresa</h3><p>${addressText(a)}</p></section>` : "");
}
function addressPage() {
  return privatePage("Má nastavení", `<section class="register-card"><h2>Dodací adresy</h2>
    ${addresses().map(a => `<p class="saved-row">${addressText(a)}</p>`).join("") || "<p>Zatím bez uložené adresy.</p>"}
    ${button("Přidat dodací adresu", "address")}</section>`);
}
function orderPage(id) {
  const orders = data.orders.filter(o => o.email === data.account);
  if (!id) return privatePage("Historie objednávek", `<section class="register-card">
    ${orders.map(o => `<div class="saved-row"><a href="#orders/${o.id}">Objednávka ${o.id}</a><span>${o.status} · ${money(o.gross)}</span>${button("Přidat znovu do košíku", "reorder", o.id, "secondary")}</div>`).join("") || "<p>Zatím nemáte žádné objednávky.</p>"}</section>`);
  const order = orders.find(o => o.id === id);
  if (!order) return privatePage("Detail objednávky", '<p>Objednávka nebyla nalezena.</p><a href="#orders">Zpět na historii objednávek</a>');
  return privatePage(`Objednávka ${escape(id)}`, `<section class="register-card"><h2>${escape(order.status)}</h2>
    <p>Vytvořeno: ${escape(order.date)}</p><p>Způsob platby: ${escape(order.payment)}</p>
    <p>Doprava: ${escape(order.delivery)}</p><p>${addressText(order.address)}</p>
    <p>Doplňkové služby: ${escape(order.services.join(", ") || "Bez doplňkových služeb")}</p>
    ${order.reference ? `<p>Vaše číslo objednávky: ${escape(order.reference)}</p>` : ""}
    <h3>Objednané produkty</h3>${order.items.map(item => `<div class="saved-row"><a href="#detail/${item.id}">${escape(item.name)}</a><span>${item.qty} ks${colorName(item.id, item.color) ? " · " + colorName(item.id, item.color) : ""}</span></div>`).join("")}
    <strong>Celkem včetně DPH: ${money(order.gross)}</strong><div class="stretch">${button("Přidat znovu do košíku", "reorder", order.id)}</div></section>`);
}
function wishlist() {
  const rows = Object.entries(list());
  const quotes = [...data.projectRequests.filter(q => q.listAccount === data.account && q.listAccount),
    ...data.quotes.filter(q => q.email === data.account)];
  return privatePage("Můj seznam", `<section class="register-card">
    <h2>Vybrané produkty</h2>${rows.map(([id, qty]) => {
      const p = product(id);
      return `<div class="saved-row"><a href="#detail/${id}">${escape(p.name)}</a><label>Počet kusů <input type="number" min="1" max="999" value="${qty}" data-change="list-qty" data-id="${id}"></label>${button("Přidat do košíku", "list-cart", id, "secondary")}${button("Odebrat", "list-remove", id, "ghost")}</div>`;
    }).join("") || "<p>Produkty přidáte do seznamu ikonou srdce v katalogu nebo z detailu produktu.</p>"}
    ${rows.length ? `<div class="wishlist-actions">${button("Přidat vše do košíku", "list-cart-all")}
      ${link("Poptat produkty ze seznamu", "request/wishlist", "secondary")}</div>` : link("Prohlédnout produkty", "catalog", "secondary")}
    <h2>Odeslané poptávky</h2>${quotes.map(q => `<div class="saved-row"><b>${q.id}</b><span>Odesláno · ${q.count} ks · ${escape(q.date)}</span></div>`).join("") || "<p>Zatím bez poptávek.</p>"}</section>`);
}
function orderTotals() {
  const subtotal = cartRows().reduce((sum, row) => sum + row.p.price * row.qty, 0);
  const delivery = state.checkout.delivery === "Osobní odběr" || subtotal >= 5000 ? 0 : 490;
  const net = subtotal + delivery;
  return { subtotal, delivery, net, vat: net * .21, gross: net * 1.21 };
}
function orderPrice(value) {
  return money(data.vat ? value * 1.21 : value);
}
function orderLines(editable) {
  return cartRows().map(({key, p, depth, color, qty}) => `<div class="cart-line">
    <a href="#detail/${p.id}"><img src="${p.image}" alt=""></a>
    <div><a href="#detail/${p.id}"><b>${escape(p.name)}</b></a><small>Číslo výrobku: ${p.code}</small>
      ${p.id === 1 ? `<small>Hloubka: ${depth ? "500" : "400"} mm</small>` : ""}
      ${colorName(p.id, color) ? `<small>Barva: ${colorName(p.id, color)}</small>` : ""}
      <small>Skladem ${p.stock} ks · dodání 2–3 pracovní dny</small></div>
    <div>${editable ? quantity(qty, "cart-qty", key) + button(icon("trash", 16), "cart-remove", key, "ghost", 'aria-label="Odebrat položku"') : `<b>${qty} ks</b>`}</div>
    ${price(p.price * qty)}</div>`).join("");
}
function checkout() {
  const a = account();
  const order = state.checkout;
  const total = orderTotals();
  const quantities = cartCount();
  return `<main class="container page checkout">${breadcrumb("Košík a pokladna")}
    <div class="checkout-title"><div><span class="eyebrow">Bezpečný nákup</span><h1>Pokladna</h1></div><div class="steps" aria-label="Krok 1 ze 3"><span class="done">1</span><i></i><span>2</span><i></i><span>3</span></div></div>
    ${quantities ? `<div class="checkout-grid"><div class="checkout-main">
      <section class="checkout-card"><div class="section-head"><h2><span>1</span> Shrnutí objednávky</h2>${button("Vyprázdnit košík", "empty-cart", "", "ghost")}</div>${orderLines(true)}</section>
      <section class="checkout-card"><div class="section-head"><h2><span>2</span> Základní údaje</h2>${a ? link("Můj účet", "account", "ghost") : ""}</div>
      ${a ? `<div class="checkout-data"><div><h3>${a.company ? "Firemní údaje" : "Zákazník"}</h3><p>${escape(a.company || a.first + " " + a.last)}</p>${a.ico ? `<p>IČ: ${escape(a.ico)}</p>` : ""}${a.dic ? `<p>DIČ: ${escape(a.dic)}</p>` : ""}</div>
      <div><h3>Fakturační adresa</h3><p>${escape(a.street)}</p><p>${escape(a.zip)} ${escape(a.city)}</p></div>
      <div><h3>Kontaktní údaje</h3><p>${escape(a.first + " " + a.last)}</p><p>${escape(a.email)}</p><p>${escape(a.phone)}</p></div></div>` :
      `<p>Přihlaste se, aby se načetly firemní a dodací údaje.</p>${button("Přihlásit se", "checkout-login", "", "secondary")}`}</section>
      <section class="checkout-card"><div class="section-head"><h2><span>3</span> Dodání zboží</h2></div>
      ${a ? `<div class="section-head"><label class="form-field"><span>Dodací adresa</span><select data-change="delivery-address" aria-label="Dodací adresa">${addresses().map((address, index) => `<option value="${index}"${index === order.address ? " selected" : ""}>${addressText(address)}</option>`).join("")}</select></label>${button("Přidat dodací adresu", "address", "", "secondary")}</div>` : ""}
      ${radioChoices("delivery", ["Kurýr AJ", "Osobní odběr"], order.delivery, [total.subtotal >= 5000 ? "Doručení 2–3 pracovní dny · zdarma" : "Doručení 2–3 pracovní dny · " + orderPrice(490), "Praha – Horní Počernice · zdarma"])}</section>
      <section class="checkout-card"><div class="section-head"><h2><span>4</span> Doplňkové služby</h2></div>${serviceChoices(order.services, "checkout-service")}</section>
      <section class="checkout-card"><div class="section-head"><h2><span>5</span> Způsob platby</h2></div>
      ${radioChoices("payment", ["Faktura", "Platební karta", "Bankovní převod"], order.payment, ["Splatnost 14 dní", "Simulovaná platba kartou", "Pokyny k platbě po objednání"])}</section>
    </div><aside class="order-summary"><h2>Souhrn</h2>
      <dl><dt>Mezisoučet</dt><dd>${orderPrice(total.subtotal)}</dd><dt>Doprava</dt><dd>${total.delivery ? orderPrice(total.delivery) : "Zdarma"}</dd><dt>DPH 21 %</dt><dd>${data.vat ? "Zahrnuto" : money(total.vat)}</dd></dl>
      <div class="summary-total"><b>Celkem k úhradě</b><small>${data.vat ? "včetně DPH" : "bez DPH"}</small><strong>${orderPrice(total.net)}</strong></div>
      <label class="form-field"><span>Vaše číslo objednávky</span><input data-input="reference" maxlength="80" placeholder="Nepovinné" value="${escape(order.reference)}"></label>
      <div class="stretch">${button("Pokračovat k potvrzení", "confirm")}</div>
    </aside></div>` : `<div class="empty-results"><h2>Váš košík je prázdný</h2><p>Přidejte produkty z katalogu.</p>${link("Pokračovat v nákupu", "catalog", "secondary")}</div>`}
  </main>`;
}
const services = ["Montáž odborným týmem", "Vynáška na místo", "Ekologická likvidace obalů"];
function serviceChoices(active, change) {
  return services.map(service => `<label class="choice"><input type="checkbox" name="service" value="${service}" data-change="${change}"${selected(active.includes(service))}><span><b>${service}</b><small>Cenu upřesníme po domluvě.</small></span></label>`).join("");
}
function radioChoices(name, items, current, hints) {
  return items.map((item, index) => `<label class="choice ${item === current ? "active" : ""}"><input type="radio" name="${name}" data-change="${name}" value="${item}"${selected(item === current)}><span><b>${item}</b><small>${hints[index]}</small></span></label>`).join("");
}
function confirmation() {
  if (!account() || !cartCount()) return checkout();
  const order = state.checkout;
  const choice = (title, value) => `<div class="confirm-choice"><div><b>${title}</b><a href="#checkout">Změnit</a></div><p>${value}</p></div>`;
  return `<main class="container page">${breadcrumb("Kontrola objednávky")}<div class="confirm-header">
    <span class="eyebrow">Poslední krok</span><h1>Opravdu chcete odeslat objednávku?</h1>
    <p>Zkontrolujte prosím údaje. Potvrzením vytvoříte objednávku v prototypu.</p>
    </div><div class="confirm-grid"><div class="checkout-main"><section class="checkout-card">${orderLines(false)}</section>
    <div class="local-grid">${choice("Dodací adresa", addressText(addresses()[order.address] || addresses()[0]))}
    ${choice("Způsob platby", escape(order.payment))}${choice("Termín dodání", order.delivery === "Osobní odběr" ? "Osobní odběr" : "2–3 pracovní dny")}
    ${choice("Doplňkové služby", escape(order.services.join(", ") || "Bez doplňkových služeb"))}
    ${order.reference ? choice("Vaše číslo objednávky", escape(order.reference)) : ""}</div></div>
    <aside class="order-summary"><h2>Celkem k úhradě (${data.vat ? "vč. DPH" : "bez DPH"})</h2><p class="final-total">${orderPrice(orderTotals().net)}</p>
    <div class="stretch">${button("Ano, opravdu objednat", "place-order")}${link("Vrátit se k úpravám", "checkout", "secondary")}</div></aside></div>
  </main>`;
}
function success() {
  return `<main class="container page"><div class="empty-results success">${icon("check", 48)}<h1>Objednávka byla přijata</h1>
    ${state.lastOrder ? `<p>Objednávka ${state.lastOrder} byla uložena do historie.</p>${link("Zobrazit detail objednávky", "orders/" + state.lastOrder)}` : link("Historie objednávek", "orders")}
    ${link("Pokračovat v nákupu", "catalog", "secondary")}</div></main>`;
}
function catalogs() {
  return `<main class="container page">${breadcrumb("Katalogy")}${pageTitle("PDF katalogy", "Katalogy AJ Produkty", "Prohlédněte si ukázkový sortiment nebo si katalog uložte do počítače.")}
    <section class="register-card catalog-download"><img src="${warehouse}" alt="Skladové vybavení"><div><h2>AJ Produkty 2.0 – katalog sortimentu</h2><p>Ukázkový katalog prototypu · PDF</p>
    <a class="btn btn-secondary" href="assets/katalog.pdf" target="_blank" rel="noopener">Prohlédnout PDF katalog</a>
    <a class="btn btn-primary" href="assets/katalog.pdf" download="AJ-Produkty-katalog.pdf">Stáhnout PDF katalog</a></div></section></main>`;
}
function guide() {
  const title = "Průvodce výběrem";
  return `<main class="container page">${breadcrumb(title)}
    ${pageTitle(title, "", "Již brzy tu spustíme AI asistenta, který vám pomůže s výběrem vhodného vybavení.")}
  </main>`;
}
const exampleSpaces = [
  { title: "Kancelář pro jednoho – Klasik", image: "assets/pudorys-klasik.svg", description: "Jeden pracovní stůl a úložné skříně podél stěny." },
  { title: "Kancelář pro dva – Duo", image: "assets/pudorys-duo.svg", description: "Dvě samostatná pracovní místa se společným úložným prostorem." },
  { title: "Kancelář pro čtyři – Tým", image: "assets/pudorys-tym.svg", description: "Čtyři pracovní místa a malý stůl pro společné porady." }
];
function home() {
  const tiles = [
    ["Nakupovat v e-shopu", "Projděte sortiment, porovnejte produkty a vyberte si vybavení.", button("Otevřít e-shop", "shop")],
    ["Vzorové prostory", "Prohlédněte si půdorysy vybavených kanceláří pro jednoho až čtyři lidi.", link("Prohlédnout vzorové prostory", "spaces", "secondary")],
    ["Individuální poptávka", "Popište svůj prostor a požadavky na vybavení.", link("Poptat řešení na míru", "request", "secondary")]
  ];
  return `<main class="container page landing">
    <section class="landing-hero">
      <div class="landing-copy"><h1>Lepší místo pro práci</h1>
        <p>Vybavení pro kanceláře, sklady a společné prostory. Od jednoho pracovního stolu až po návrh celého pracoviště.</p>
        <a class="btn btn-primary" href="#faq">Časté dotazy (FAQ)</a>
      </div>
      <img src="assets/tym-v-kancelari.jpg" alt="Kolegové spolupracují u stolu v kanceláři">
    </section>
    <div class="landing-tiles">${tiles.map(([title, description, action]) => `<section class="landing-card"><h2>${title}</h2><p>${description}</p>${action}</section>`).join("")}</div>
    <section class="home-faq" id="faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Časté dotazy</h2>
      <details><summary>Jaké jsou možnosti doručení?</summary><p>V pokladně si vyberete kurýra nebo osobní odběr. Cenu dopravy uvidíte v souhrnu objednávky.</p></details>
      <details><summary>Jak požádat o návrh prostoru na míru?</summary><p>V poptávce uveďte typ prostoru a co potřebujete vybavit. <a href="#request">Otevřít formulář poptávky</a></p></details>
      <details><summary>Mohu zopakovat předchozí objednávku?</summary><p>V historii objednávek použijte „Přidat znovu do košíku“. Před potvrzením můžete upravit množství.</p></details>
      <details><summary>Kde si stáhnu katalog?</summary><p>PDF najdete v sekci <a href="#catalogs">Katalogy</a>.</p></details>
    </section>
  </main>`;
}
function spaces() {
  return `<main class="container page">${breadcrumb("Vzorové prostory")}
    ${pageTitle("Vzorové prostory", "", "Vyberte si půdorys kanceláře a pošlete poptávku na její vybavení.")}
    <div class="landing-tiles">${exampleSpaces.map((space, index) => `<article class="space-card">
      <button class="space-image" type="button" data-action="space-preview" data-value="${index}" aria-label="Zvětšit ukázku: ${space.title}"><img src="${space.image}" alt="${space.title}"></button>
      <div class="landing-card"><h2>${space.title}</h2><p>${space.description}</p>
      ${link("Objednat", "request/" + (index + 1))}</div>
    </article>`).join("")}</div>
  </main>`;
}
function requestPage(selection) {
  const fromSpace = exampleSpaces[Number(selection) - 1];
  const listRows = selection === "wishlist" ? Object.entries(list()) : [];
  const combination = "Kombinace produktů";
  const selectedSpace = fromSpace?.title || (listRows.length ? combination : "");
  const requirements = listRows.length
    ? ["Chtěl/a bych požádat o individuální nabídku na tuto kombinaci produktů:", "",
      ...listRows.map(([id, qty]) => `– ${product(id).name} (č. ${product(id).code}), ${qty} ks`)].join("\n")
    : fromSpace ? `Mám zájem objednat vzorovou kancelář „${fromSpace.title}“.` : "";
  const a = account();
  const receipt = data.projectRequests.find(r => r.id === selection);
  return `<main class="container page">${breadcrumb("Individuální poptávka")}
    ${pageTitle("Individuální poptávka na míru", "", "Popište prostor, který vybavujete, a co v něm potřebujete.")}
    ${receipt ? `<section class="register-card local-form"><h2>Poptávka byla uložena</h2><p>Číslo poptávky: <strong>${receipt.id}</strong></p><p>Poptávka zůstala v tomto prohlížeči.</p><div>${link("Zpět na úvod", "home")} ${link("Nová poptávka", "request", "secondary")}</div></section>` :
    `<div class="request-layout"><form class="register-card local-form" data-form="project-request">
      <span class="muted">Školní prototyp. Používejte fiktivní kontaktní údaje.</span>
      <div class="local-grid">
        ${field("Jméno a příjmení", "name", a ? a.first + " " + a.last : "", 'required maxlength="100"')}
        ${field("Firma (nepovinné)", "company", a?.company, 'maxlength="100"')}
        ${field("E-mail", "email", a?.email, 'type="email" required maxlength="160"')}
        ${field("Telefon (nepovinné)", "phone", a?.phone, 'type="tel" maxlength="35"')}
      </div>
      <label class="form-field"><span>Typ prostoru</span><select name="space" required><option value="">Vyberte typ prostoru</option>${[...exampleSpaces.map(s => s.title), "Jiný prostor", ...(listRows.length ? [combination] : [])].map(title => `<option${selectedSpace === title ? " selected" : ""}>${title}</option>`).join("")}</select></label>
      <label class="form-field"><span>Co potřebujete?</span><textarea name="requirements" required maxlength="${Math.max(1500, requirements.length + (listRows.length ? 500 : 0))}" rows="${listRows.length ? 8 : 5}" placeholder="Například vybavení kanceláře pro šest lidí včetně úložných prostor.">${escape(requirements)}</textarea></label>
      <button class="btn btn-primary">Odeslat poptávku</button>
    </form><aside class="request-aside"><img src="${fromSpace?.image || office}" alt="${fromSpace?.title || "Ukázka vybavené kanceláře"}">
      <div><h2>${fromSpace?.title || "Co uvést v poptávce"}</h2><p>Pomůže nám typ prostoru, jeho přibližné rozměry, počet lidí a vybavení, které potřebujete.</p>${link("Prohlédnout vzorové prostory", "spaces", "secondary")}</div>
    </aside></div>`}
  </main>`;
}

function help(topic) {
  const topics = {
    doprava: ["Doprava a platba", "U objednávky lze zvolit kurýra nebo osobní odběr. Prototyp nabízí fakturu, převod i simulovanou platbu kartou."],
    kontakt: ["Kontakt", "V prototypu můžete vyzkoušet poptávku z nákupního seznamu."],
    podminky: ["Obchodní podmínky", "Tento školní prototyp používá ukázková data. Objednávky a poptávky se zapisují pouze do prohlížeče."]
  };
  const [title, description] = topics[topic] || topics.podminky;
  return `<main class="container page">${breadcrumb(title)}${pageTitle(title, "", description)}${link("Zpět do katalogu", "catalog", "secondary")}</main>`;
}
function missing() {
  return `<main class="container page"><div class="empty-results"><h1>Stránka nebyla nalezena</h1>${link("Zpět do katalogu", "catalog")}</div></main>`;
}
const views = {
  home, faq: home, spaces, request: requestPage, catalog, detail: (id, color) => detail(product(id), color === undefined ? undefined : Number(color)), compare: comparePage, login: loginPage,
  register: registerPage, account: accountPage, addresses: addressPage, orders: orderPage,
  wishlist, checkout, confirm: confirmation, success, catalogs, guide,
  inspiration: spaces, help
};
let previousRoute = "";
function render() {
  const [page, value, variant] = route();
  const active = document.activeElement;
  const locator = active instanceof HTMLElement && root.contains(active)
    ? ["action", "change", "filter"].map(key => active.dataset[key] === undefined ? "" :
      `[data-${key}="${CSS.escape(active.dataset[key])}"]${active.hasAttribute("data-value") ? `[data-value="${CSS.escape(active.dataset.value)}"]` : ""}${active.hasAttribute("value") ? `[value="${CSS.escape(active.value)}"]` : ""}`).find(Boolean)
    : "";
  const currentRoute = route().join("/");
  const changed = previousRoute !== currentRoute;
  const view = Object.hasOwn(views, page) ? views[page] : missing;
  root.innerHTML = header() + view(value, variant) + footer();
  refreshFormFields(root);
  if (!changed && locator && !dialog.open) root.querySelector(locator)?.focus({preventScroll: true});
  if (changed) {
    previousRoute = currentRoute;
    if (page === "faq") document.getElementById("faq").scrollIntoView();
    else window.scrollTo(0, 0);
  }
}
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  render();
});
function signIn(email) {
  data.account = email;
  save();
  state.checkout.address = 0;
  const destination = state.afterLogin || "account";
  state.afterLogin = "";
  const pendingItem = state.pendingItem;
  state.pendingItem = null;
  if (pendingItem) addToList(pendingItem);
  else notify("Přihlášení proběhlo úspěšně.");
  go(destination);
}
function requireAccount(destination) {
  if (account()) return true;
  state.afterLogin = destination;
  go("login");
  notify("Pro tento krok se přihlaste.");
  return false;
}
function addToCart(id, amount = 1, depth = 0, color = 0, quiet = false) {
  const p = product(id);
  const key = cartKey(id, depth, color);
  const used = cartRows().filter(row => row.p.id === p.id).reduce((sum, row) => sum + row.qty, 0);
  if (used + amount > p.stock) {
    if (!quiet) notify(`Dostupné množství je ${p.stock} ks. V košíku už máte ${used} ks.`);
    return false;
  }
  data.cart[key] = (data.cart[key] || 0) + amount;
  if (!quiet) notify("Produkt byl přidán do košíku.", true);
  return true;
}
function addToList(id) {
  const items = (data.lists[data.account] ||= {});
  items[id] = (items[id] || 0) + 1;
  notify("Produkt byl přidán do nákupního seznamu.");
}
dialog.addEventListener("close", () => {
  if (!dialog.open) dialog.replaceChildren();
});
function registerValues(form) {
  const {password, confirm, ...values} = Object.fromEntries(new FormData(form));
  state.auth = {...state.auth, ...values};
  return {password, confirm, values};
}
function controlError(input, message) {
  input.setCustomValidity(message);
  updateFieldStatus(input);
  input.reportValidity();
}
const formFieldControls = ".form-field input:not([type=hidden]), .form-field select, .form-field textarea";
function updateFieldStatus(input) {
  if (!input.matches(formFieldControls)) return;
  const value = input.value.trim();
  const valid = value !== "" && input.validity.valid &&
    (input.name !== "city" || cityIsValid(value)) &&
    (input.name !== "password" || input.form?.dataset.form !== "login");
  input.closest(".form-field").classList.toggle("field-valid", valid);
}
function refreshFormFields(container) {
  for (const input of container.querySelectorAll(formFieldControls)) {
    if (input.form?.dataset.form === "register" && input.value.trim()) validateRegistrationField(input);
    else updateFieldStatus(input);
  }
}
function validateRegistrationField(input, checkEmpty = false) {
  const value = input.value.trim();
  const {name, form, validity} = input;
  let error = "";
  if (!value) {
    if (checkEmpty && input.required) error = "Vyplňte prosím toto pole.";
  } else if (validity.typeMismatch || validity.patternMismatch ||
      (name === "password" && input.value.length < 8) ||
      (name === "city" && !cityIsValid(value)) ||
      (name === "phone" && !/^(?:\+420)?[0-9]{9}$/.test(value.replace(/\s/g, "")))) {
    error = registrationHints[name];
  } else if (name === "confirm" && input.value !== form.elements.password.value) {
    error = "Hesla se neshodují.";
  } else if (name === "email" && Object.hasOwn(data.profiles, value.toLowerCase())) {
    error = "Účet s tímto e-mailem už existuje.";
  }
  input.setCustomValidity(error);
  input.setAttribute("aria-invalid", String(Boolean(error)));
  updateFieldStatus(input);
  const message = document.getElementById(`reg-${name}-error`);
  if (message && message.textContent !== error) message.textContent = error;
  return !error;
}
function cityIsValid(value) {
  return /^\p{L}[\p{L}\s.'-]*(?:\s\d{1,2})?$/u.test(value.trim());
}
async function demoPasswordDigest(email, password) {
  const bytes = new TextEncoder().encode(email + "\n" + password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
function completeOrder() {
  if (!account() || !cartCount() || route()[0] !== "confirm") return;
  const order = {
    ...state.checkout, ...orderTotals(), id: "AJ-" + String(data.orders.length + 1001),
    email: data.account, date: new Date().toLocaleDateString("cs-CZ"), status: "Přijato ke zpracování",
    address: addresses()[state.checkout.address] || addresses()[0],
    items: cartRows().map(({p, qty, depth, color}) => ({id: p.id, name: p.name, qty, depth, color}))
  };
  data.orders.unshift(order);
  state.lastOrder = order.id;
  data.cart = {};
  state.checkout.services = [];
  state.checkout.reference = "";
  go("success");
}
function sampleLogin() {
  if (!data.profiles[sampleAccount.email]) {
    data.profiles[sampleAccount.email] = {...sampleAccount};
    data.addresses[sampleAccount.email] = [sampleAddress];
    data.orders.push(...["Čeká na doručení", "Doručeno", "Stornováno"].map((status, i) => ({
      id: `AJ-2026-00${3 - i}`, email: sampleAccount.email, status, date: `${24 - i * 3}. 11. 2026`,
      payment: "Faktura", delivery: "Kurýr AJ", address: sampleAddress, services: [],
      gross: Math.round(products[i].price * 1.21), items: [{id: products[i].id, name: products[i].name, qty: 1}]
    })));
  }
  signIn(sampleAccount.email);
}
const actions = {
  "mobile-menu"() {
    const shopCategories = ["Akce", ...Object.keys(categories).filter(category => category !== "Akce")];
    modal("Menu", `<nav class="mobile-menu-links" aria-label="Hlavní navigace">
      <details>
        <summary>E-shop ${icon("chevron", 18)}</summary>
        <div class="mobile-shop-links">
          <button type="button" data-action="shop">${allProducts}</button>
          ${shopCategories.map(category => `<button type="button" data-action="category" data-value="${category}">${category}</button>`).join("")}
        </div>
      </details>
      <a href="#spaces">Vzorové prostory</a>
      <a href="#request">Poptávka na míru</a>
      <a href="#catalogs">Katalogy</a>
      </nav>
      <div class="mobile-menu-vat"><h3>Zobrazení cen</h3>${vatSwitch()}</div>`);
    return false;
  },
  "mobile-search"() {
    modal("Hledat produkty", searchForm());
    dialog.querySelector("input").focus();
    return false;
  },
  "mobile-filters"() {
    const key = state.search || state.category;
    state.expandedFilters = state.expandedFilters === key ? null : key;
  },
  shop() {
    state.category = allProducts;
    state.search = "";
    go("catalog");
  },
  "space-preview"(value) {
    const space = exampleSpaces[Number(value)];
    modal(space.title, `<img class="zoom-image" src="${space.image}" alt="${space.title}"><p>${space.description}</p>`);
    return false;
  },
  category(value) {
    if (!Object.hasOwn(categories, value)) return;
    state.category = value;
    state.search = "";
    go("catalog");
  },
  vat(value) {
    data.vat = value === "gross";
    for (const control of dialog.querySelectorAll("[data-action=vat]")) {
      const current = control.dataset.value === value;
      control.classList.toggle("active", current);
      control.setAttribute("aria-pressed", String(current));
    }
  },
  back() {
    if (history.state?.aj) history.back();
    else go("home");
  },
  "reset-filters"() { Object.assign(filters(), {types: [], materials: [], max: 60000, width: ""}); },
  "clear-filter"(value) {
    const [key, item] = value.split("|");
    filters()[key] = filters()[key].filter(choice => choice !== item);
  },
  "clear-search"() { state.search = ""; },
  "save-filter"() {
    data.favorites[state.search ? "search:" + state.search : state.category] = {...filters()};
    notify("Filtr byl uložen.");
  },
  "restore-filter"() {
    const saved = data.favorites[state.search ? "search:" + state.search : state.category];
    if (!saved) return;
    const {kind, material, types, materials, ...settings} = saved;
    const scoped = state.search
      ? products.filter(p => matchesSearch(p, normalize(state.search).split(/\s+/)))
      : products.filter(p => state.category === allProducts || p.category === state.category);
    Object.assign(filters(), settings, {
      types: types ?? unique(scoped.filter(p => kind && (state.search ? p.category : p.kind) === kind).map(p => p.type)),
      materials: materials ?? unique(scoped.filter(p => p.material === material).flatMap(p => p.materials))
    });
  },
  view(value) { filters().view = value; },
  add(value) { addToCart(value); },
  reorder(id) {
    const order = data.orders.find(o => o.id === id && o.email === data.account);
    if (!account() || !order) return;
    let added = 0;
    for (const item of order.items) {
      const p = product(item.id);
      if (p && addToCart(p.id, item.qty, item.depth, item.color, true)) added++;
    }
    const skipped = order.items.length - added;
    if (added) go("checkout");
    notify(added
      ? `Do košíku přidáno: ${added} položek.${skipped ? ` Nepřidáno kvůli dostupnosti: ${skipped}.` : ""}`
      : "Položky nelze přidat v původním množství kvůli dostupnosti.");
  },
  "add-detail"(value) {
    const d = details(value);
    addToCart(value, d.qty, d.depth, d.color);
  },
  "detail-qty"(value) {
    const [id, delta] = value.split("|").map(Number);
    const d = details(id);
    d.qty = Math.min(product(id).stock, Math.max(1, d.qty + delta));
  },
  "cart-qty"(value) {
    const [key, delta] = value.split("|");
    if (Number(delta) > 0) {
      const [id, depth, color = 0] = key.split(":").map(Number);
      addToCart(id, 1, depth, color);
    } else {
      data.cart[key] = Math.max(1, data.cart[key] - 1);
    }
  },
  "cart-remove"(value) { delete data.cart[value]; },
  "empty-cart"() {
    modal("Vyprázdnit košík?", `<p>Všechny položky budou odebrány.</p><div class="summary-actions">${button("Zrušit", "close", "", "secondary")}${button("Vyprázdnit košík", "empty-confirm")}</div>`);
    return false;
  },
  "empty-confirm"() { data.cart = {}; dialog.close(); notify("Košík byl vyprázdněn."); },
  "remove-compare"(value) { data.compare = data.compare.filter(id => id !== Number(value)); },
  color(value) {
    const [, id, current] = route();
    details(id).color = Number(value);
    if (current !== undefined) {
      history.replaceState(history.state, "", `#detail/${id}/${value}`);
      previousRoute = route().join("/");
    }
  },
  photo(value) { details(route()[1]).photo = Number(value); },
  variant(value) { details(route()[1]).depth = Number(value); },
  tab(value) { details(route()[1]).tab = value; },
  "show-reviews"() {
    details(route()[1]).tab = "Recenze";
    render();
    root.querySelector(".tabs-section")?.scrollIntoView();
    return false;
  },
  zoom(value) { modal("Fotografie produktu", `<img class="zoom-image" src="${escape(value)}" alt="Zvětšená fotografie produktu">`); return false; },
  info(value) { modal("Vysvětlení", `<p>${escape(value)}</p>`); return false; },
  review(value) {
    modal("Přidat recenzi", `<form class="local-form" data-form="review"><input type="hidden" name="id" value="${Number(value)}">
      ${field("Jméno", "name", account()?.first, 'required maxlength="70"')}
      <label class="form-field"><span>Hodnocení</span><select name="rating" required>${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${n} z 5</option>`).join("")}</select></label>
      <label class="form-field"><span>Vaše recenze</span><textarea name="comment" required maxlength="500"></textarea></label><button class="btn btn-primary">Odeslat recenzi</button></form>`);
    return false;
  },
  close() { dialog.close(); return false; },
  register() {
    state.auth.email = root.querySelector('[data-form="login"] [name="email"]')?.value || state.auth.email;
    go("register");
  },
  "account-kind"(kind, element) { registerValues(element.form); state.auth.kind = kind; },
  lookup(value, element) {
    const form = element.form;
    const ico = form.elements.ico;
    if (!ico.reportValidity()) return false;
    registerValues(form);
    if (ico.value === sampleAccount.ico) {
      const {email, first, last, phone, ...companyFields} = sampleAccount;
      Object.assign(state.auth, companyFields, {lookup: "Nalezena ukázková firma AJ Solutions s.r.o. Údaje jsme předvyplnili."});
    } else {
      state.auth.lookup = "V ukázkových datech firma nebyla nalezena. Údaje můžete vyplnit ručně.";
    }
  },
  demo() { sampleLogin(); },
  logout() { data.account = ""; state.checkout.address = 0; go("catalog"); notify("Byli jste odhlášeni."); },
  address() {
    if (!requireAccount("addresses")) return;
    modal("Přidat dodací adresu", `<form class="local-form" data-form="address">${addressFields()}<button class="btn btn-primary">Uložit dodací adresu</button></form>`);
    return false;
  },
  "list-add"(value) {
    if (!requireAccount("wishlist")) {
      state.pendingItem = value;
      return;
    }
    addToList(value);
  },
  "list-remove"(value) { delete list()[value]; },
  "list-cart"(id) {
    if (account() && list()[id]) addToCart(id, list()[id]);
  },
  "list-cart-all"() {
    const rows = Object.entries(list());
    if (!account() || !rows.length) return false;
    const added = rows.filter(([id, qty]) => addToCart(id, qty, 0, 0, true)).length;
    const skipped = rows.length - added;
    notify(added
      ? `Do košíku přidáno: ${added} položek.${skipped ? ` Kvůli dostupnosti se nepřidalo: ${skipped}.` : ""}`
      : "Položky nelze přidat v požadovaném množství kvůli dostupnosti.", added > 0);
    if (added) go("checkout");
  },
  "checkout-login"() { requireAccount("checkout"); },
  confirm() { if (requireAccount("checkout") && cartCount()) go("confirm"); },
  "place-order"() { completeOrder(); }
};
document.addEventListener("click", event => {
  if (event.target.closest(".mobile-menu-links a, .mobile-menu-links button")) dialog.close();
  const element = event.target.closest("[data-action]");
  if (!element || !Object.hasOwn(actions, element.dataset.action)) return;
  event.preventDefault();
  const result = actions[element.dataset.action](element.dataset.value || "", element);
  if (result !== false) {
    save();
    if (previousRoute === route().join("/")) render();
  }
});
document.addEventListener("change", event => {
  const input = event.target;
  if (input.dataset.filter) {
    const key = input.dataset.filter;
    const f = filters();
    if (input.type === "checkbox") {
      f[key] = input.checked ? unique([...f[key], input.value]) : f[key].filter(item => item !== input.value);
    } else {
      f[key] = input.value;
    }
  } else {
    switch (input.dataset.change) {
      case "compare": {
        const id = Number(input.value);
        if (input.checked && data.compare.length >= 3) {
          input.checked = false;
          notify("Srovnávat můžete nejvýše tři produkty.");
          return;
        }
        data.compare = input.checked ? unique([...data.compare, id]) : data.compare.filter(item => item !== id);
        break;
      }
      case "delivery":
      case "payment": state.checkout[input.dataset.change] = input.value; break;
      case "delivery-address": state.checkout.address = Number(input.value); break;
      case "checkout-service": state.checkout.services = input.checked
        ? unique([...state.checkout.services, input.value])
        : state.checkout.services.filter(service => service !== input.value); break;
      case "list-qty": {
        const qty = Number(input.value);
        const accepted = Number.isInteger(qty) && qty > 0 ? Math.min(999, qty) : 1;
        list()[input.dataset.id] = accepted;
        input.value = accepted;
        save();
        return;
      }
      default: return;
    }
  }
  save();
  render();
});
document.addEventListener("input", event => {
  const input = event.target;
  if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.setCustomValidity("");
  if (input.form?.dataset.form === "register") {
    validateRegistrationField(input, input.dataset.touched === "true");
    if (input.name === "password" && input.form.elements.confirm.value) {
      validateRegistrationField(input.form.elements.confirm);
    }
  }
  else if (input.matches(formFieldControls)) updateFieldStatus(input);
  if (input.dataset.input === "reference") state.checkout.reference = input.value;
});
document.addEventListener("focusout", ({target}) => {
  if (target instanceof HTMLInputElement && target.form?.dataset.form === "register") {
    target.dataset.touched = "true";
    validateRegistrationField(target, true);
  }
});
const forms = {
  "project-request"(form, values) {
    for (const key of ["name", "requirements"]) {
      if (!values[key].trim()) {
        controlError(form.elements[key], "Vyplňte prosím toto pole.");
        return false;
      }
    }
    const id = "NAV-" + (1001 + data.projectRequests.length);
    const listRows = route()[1] === "wishlist" ? Object.entries(list()) : [];
    const source = listRows.length ? {
      listAccount: data.account, date: new Date().toLocaleDateString("cs-CZ"),
      count: listRows.reduce((sum, [, qty]) => sum + qty, 0)
    } : {};
    data.projectRequests.unshift({ ...values, ...source, id });
    go("request/" + id);
  },
  search(form, values) {
    if (dialog.contains(form)) dialog.close();
    state.search = values.query.trim();
    go("catalog");
  },
  width(form, values) { filters().width = values.width; },
  async login(form, values) {
    const email = values.email.trim().toLowerCase();
    const profile = data.profiles[email];
    if (email === sampleAccount.email && !profile?.passwordDigest && values.password === "demo12345") {
      sampleLogin();
    } else if (profile?.passwordDigest && profile.passwordDigest === await demoPasswordDigest(email, values.password)) {
      signIn(email);
    } else {
      controlError(form.elements.password, "Účet nebo heslo nesouhlasí. Můžete také použít ukázkový účet.");
      return false;
    }
  },
  async register(form) {
    const invalid = Array.from(form.querySelectorAll("input")).filter(input => !validateRegistrationField(input, true));
    if (invalid.length) {
      invalid[0].focus();
      return false;
    }
    const {password, values} = registerValues(form);
    const email = values.email.trim().toLowerCase();
    const passwordDigest = await demoPasswordDigest(email, password);
    const a = {...values, email, passwordDigest};
    data.profiles[email] = a;
    data.addresses[email] = [{label: a.label, street: a.street, zip: a.zip, city: a.city}];
    state.auth = {};
    signIn(email);
    notify("Účet byl vytvořen.");
  },
  address(form, values) {
    if (!cityIsValid(values.city)) {
      controlError(form.elements.city, "Zadejte platný název města, např. Humpolec nebo Praha 10.");
      return false;
    }
    (data.addresses[data.account] ||= []).push(values);
    if (route()[0] === "checkout") state.checkout.address = addresses().length - 1;
    dialog.close();
    notify("Dodací adresa byla uložena.");
  },
  review(form, values) {
    const reviews = (data.reviews[values.id] ||= []);
    reviews.unshift({name: values.name.trim(), rating: Number(values.rating), comment: values.comment.trim()});
    details(values.id).tab = "Recenze";
    dialog.close();
    notify("Recenze byla přidána.");
  }
};
document.addEventListener("submit", async event => {
  const form = event.target;
  const action = form.dataset.form;
  if (!Object.hasOwn(forms, action)) return;
  event.preventDefault();
  if (await forms[action](form, Object.fromEntries(new FormData(form))) !== false) {
    save();
    if (previousRoute === route().join("/")) render();
  }
});
history.replaceState({aj: false}, "");
window.addEventListener("hashchange", () => {
  if (!history.state) history.replaceState({aj: true}, "");
});
render();
