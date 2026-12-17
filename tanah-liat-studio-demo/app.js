// Page logic: filters, detail bubble, list view, and switching the 3D studio on and off.
import { products, GLAZES, WA_NUMBER } from "./products.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const supports3D = !!document.createElement("canvas").getContext("webgl2");

const formatRupiah = (n) => "Rp " + n.toLocaleString("id-ID"); // 85000 -> "Rp 85.000"
const glazeOf = Object.fromEntries(products.map((p) => [p.id, p.glazes[0]]));
const byId = (id) => products.find((p) => p.id === id);
const waLink = (p) =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
    `Halo Tanah Liat Studio, saya mau pesan ${p.name} warna ${glazeOf[p.id]} (${formatRupiah(p.price)}). Apakah tersedia?`
  )}`;

const $ = (selector) => document.querySelector(selector);
const stage = $("#stage");
const canvasWrap = $("#canvas-wrap");
const listSection = $("#list");
const listItems = $("#list-items");
const listTemplate = $("#list-item-template");
const bubble = $("#bubble");
const glazeOptions = $("#glaze-options");
const detailButton = $("#detail-btn");
const filterButtons = document.querySelectorAll("[data-filter]");
const viewButtons = document.querySelectorAll("button[data-view]"); // <body> carries data-view too

let showroom = null; // the 3D studio, only while the 3D view is on
let filter = "Semua";
let openId = null;

const inFilter = (p) => filter === "Semua" || p.category === filter;

// Caption under the plinth: the piece currently in front.
function showCaption(product) {
  $("#cap-name").textContent = product ? product.name : "Belum ada produk di kategori ini";
  $("#cap-price").textContent = product ? `${product.category} · ${formatRupiah(product.price)}` : "";
  detailButton.hidden = !product;
  if (product) detailButton.dataset.id = product.id;
}

function openProduct(id) {
  const product = byId(id);
  openId = id;
  showroom?.select(id);

  $("#bubble-name").textContent = product.name;
  $("#bubble-price").textContent = formatRupiah(product.price);
  $("#bubble-size").textContent = product.size;
  $("#bubble-desc").textContent = product.description;
  $("#bubble-wa").href = waLink(product);
  glazeOptions.replaceChildren(
    ...product.glazes.map((name) => {
      const label = document.createElement("label");
      label.className = "glaze";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "glaze";
      input.value = name;
      input.checked = glazeOf[id] === name;
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.setProperty("--swatch", GLAZES[name].color);
      label.append(input, swatch, name);
      return label;
    })
  );

  const wasOpen = bubble.classList.contains("is-open");
  bubble.classList.add("is-open");
  bubble.inert = false;
  if (stage.clientWidth < 720) showroom?.setBottomReserve(bubble.offsetHeight + 24);
  if (!wasOpen) $("#bubble-name").focus({ preventScroll: true }); // scrolling would shift the studio
}

// Called every frame while a piece is selected: keep the bubble beside it, tail pointing at it.
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
function placeBubble({ x, y, r }) {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const w = bubble.offsetWidth;
  const h = bubble.offsetHeight;
  const gap = 18;
  let left, top, tail;
  if (W >= 720) {
    tail = x + r + gap + w <= W - 12 ? "left" : "right";
    left = tail === "left" ? x + r + gap : x - r - gap - w;
    top = y - h / 2;
  } else {
    tail = "top"; // phones: bubble along the bottom, the view shifts the piece up above it
    left = x - w / 2;
    top = H - h - 12;
  }
  left = clamp(left, 12, W - w - 12);
  top = clamp(top, 12, H - h - 12);
  bubble.dataset.tail = tail;
  bubble.style.setProperty("--tail", `${tail === "top" ? clamp(x - left, 24, w - 24) : clamp(y - top, 24, h - 24)}px`);
  bubble.style.translate = `${left}px ${top}px`;
}

function closeProduct() {
  if (!openId) return;
  openId = null;
  const hadFocus = bubble.contains(document.activeElement);
  bubble.classList.remove("is-open");
  bubble.inert = true;
  showroom?.deselect();
  if (hadFocus) detailButton.focus({ preventScroll: true });
}

glazeOptions.addEventListener("change", (event) => {
  glazeOf[openId] = event.target.value;
  showroom?.setGlaze(openId, event.target.value);
  $("#bubble-wa").href = waLink(byId(openId));
});

function renderList() {
  listItems.replaceChildren(
    ...products.filter(inFilter).map((product) => {
      const item = listTemplate.content.firstElementChild.cloneNode(true);
      const swatch = item.querySelector(".swatch");
      const select = item.querySelector("select");
      const wa = item.querySelector(".btn-wa");
      item.querySelector("h2").textContent = product.name;
      item.querySelector(".list-meta").textContent = `${product.category} · ${product.size}`;
      item.querySelector(".list-price").textContent = formatRupiah(product.price);
      item.querySelector(".list-desc").textContent = product.description;
      select.id = `glaze-${product.id}`;
      item.querySelector("label").htmlFor = select.id;
      select.append(...product.glazes.map((name) => new Option(name, name, false, glazeOf[product.id] === name)));
      const sync = () => {
        swatch.style.setProperty("--swatch", GLAZES[glazeOf[product.id]].color);
        wa.href = waLink(product);
        wa.setAttribute("aria-label", `Pesan ${product.name} via WhatsApp`);
      };
      select.addEventListener("change", () => {
        glazeOf[product.id] = select.value;
        sync();
      });
      sync();
      return item;
    })
  );
}

function setFilter(next) {
  filter = next;
  filterButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === next));
  closeProduct();
  showroom?.setFilter(next);
  renderList();
}

async function setView(view) {
  closeProduct();
  viewButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));
  document.body.dataset.view = view;
  stage.hidden = view !== "3d";
  listSection.hidden = view !== "list";

  if (view === "list") {
    renderList(); // picks up colours chosen in the 3D bubble
    showroom?.dispose();
    showroom = null;
    canvasWrap.replaceChildren();
    return;
  }
  if (showroom) return;
  const { createShowroom } = await import("./scene.js"); // Three.js only loads when the 3D view is used
  if (document.body.dataset.view !== "3d") return; // switched away while loading
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvasWrap.replaceChildren(canvas);
  showroom = createShowroom({
    canvas,
    products,
    glazes: GLAZES,
    reduceMotion,
    onFocus: showCaption,
    onPick: (id) => (id ? openProduct(id) : closeProduct()),
    onAnchor: placeBubble,
  });
  for (const [id, glaze] of Object.entries(glazeOf)) {
    if (glaze !== byId(id).glazes[0]) showroom.setGlaze(id, glaze); // keep colours chosen in the list
  }
  showroom.setFilter(filter);
  stage.classList.add("is-ready");
}

filterButtons.forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter)));
viewButtons.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
document.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => showroom?.step(Number(b.dataset.step))));
detailButton.addEventListener("click", () => openProduct(detailButton.dataset.id));
$("#bubble-close").addEventListener("click", closeProduct);

stage.addEventListener("keydown", (event) => {
  if (event.target.closest("input, select")) return;
  if (event.key === "ArrowLeft") showroom?.step(-1);
  if (event.key === "ArrowRight") showroom?.step(1);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeProduct();
});

renderList();
if (supports3D) {
  setView("3d");
} else {
  $("#view-3d").disabled = true;
  $("#no-3d-note").hidden = false;
  setView("list");
}
