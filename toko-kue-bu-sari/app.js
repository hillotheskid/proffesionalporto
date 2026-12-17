// Data produk dan nomor WhatsApp ada di products.js

const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID"); // 25000 -> "Rp 25.000"
const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

const cardTemplate = document.getElementById("card-template");
const isOnSale = (p) => p.originalPrice > p.price;

function showText(card, selector, text) {
  const el = card.querySelector(selector);
  el.textContent = text;
  el.hidden = false;
}

function createCard(product) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  const img = card.querySelector(".card-img");
  img.src = product.image;
  img.alt = product.name;
  card.querySelector(".card-category").textContent = product.category;
  card.querySelector(".card-title").textContent = product.name;
  card.querySelector(".card-desc").textContent = product.description;
  card.querySelector(".card-price").textContent = formatRupiah(product.price);

  if (isOnSale(product)) {
    card.classList.add("is-sale");
    const percent = Math.round((1 - product.price / product.originalPrice) * 100);
    showText(card, ".card-discount", `-${percent}%`);
    showText(card, ".card-old s", formatRupiah(product.originalPrice));
    card.querySelector(".card-old").hidden = false;
    showText(card, ".card-save", `Hemat ${formatRupiah(product.originalPrice - product.price)}`);
  }
  if (product.label) showText(card, ".card-label", product.label);
  if (product.rating) {
    showText(card, ".card-meta-text", product.rating.toFixed(1) + (product.sold ? ` · ${product.sold}+ terjual` : ""));
    card.querySelector(".card-meta").hidden = false;
  }
  const button = card.querySelector(".card-btn");
  button.href = waLink(`Halo Bu Sari, saya mau pesan ${product.name} (${formatRupiah(product.price)}). Apakah bisa?`);
  button.setAttribute("aria-label", `Pesan ${product.name} via WhatsApp`);
  return card;
}

// Katalog: filter kategori + pencarian
const productGrid = document.getElementById("product-grid");
const catalogCount = document.getElementById("catalog-count");
const searchInput = document.getElementById("search");
const tabs = document.querySelectorAll("[data-category]");
let activeCategory = "Semua";

function renderCatalog() {
  const query = searchInput.value.trim().toLowerCase();
  const list = products.filter((p) =>
    (activeCategory === "Semua" || p.category === activeCategory || (activeCategory === "Promo" && isOnSale(p))) &&
    `${p.name} ${p.description}`.toLowerCase().includes(query)
  );
  productGrid.replaceChildren(...list.map(createCard));
  catalogCount.textContent = list.length
    ? `Menampilkan ${list.length} produk`
    : "Belum ada produk yang cocok. Coba kata lain, atau tanya langsung lewat WhatsApp.";
}

tabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    activeCategory = tab.dataset.category;
    tabs.forEach((t) => t.setAttribute("aria-pressed", t === tab));
    renderCatalog();
  })
);
searchInput.addEventListener("input", renderCatalog);

document.getElementById("bestseller-grid").replaceChildren(...products.filter((p) => p.terlaris).map(createCard));
if (PROMO_TEXT) {
  const promoBar = document.getElementById("promo-bar");
  promoBar.textContent = PROMO_TEXT;
  promoBar.hidden = false;
}
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = waLink(a.dataset.wa)));
renderCatalog();
