/*
  DATA PRODUK — Tanah Liat Studio
  Cukup edit file ini untuk mengubah produk, harga, warna glasir, atau nomor WhatsApp.

  Aturan singkat:
  - id: nama unik tanpa spasi (dipakai di link), misal "cangkir-merapi"
  - category: salah satu dari "Cangkir", "Mangkuk", "Vas", "Piring"
  - price: angka saja tanpa titik atau "Rp" (contoh: 85000)
  - size: tulisan bebas, misal "Ø 8 × 7 cm · 180 ml"
  - shape: bentuk 3D, pilih salah satu:
      "cangkir-pendek", "cangkir-tinggi", "mug",
      "mangkuk-kecil", "mangkuk-dalam", "mangkuk-lebar",
      "vas-botol", "vas-bulat", "piring-datar", "piring-kecil"
  - glazes: daftar warna glasir dari GLAZES di bawah; yang pertama jadi pilihan awal

  Semua keramik digambar langsung oleh kode (tanpa foto atau file 3D).
*/

export const WA_NUMBER = "6281390012345"; // nomor fiktif; tulis diawali 62, tanpa + dan tanpa 0 di depan

// Warna glasir. color = warna; roughness = 0 (mengilap) sampai 1 (doff).
export const GLAZES = {
  "Putih Susu": { color: "#ece6da", roughness: 0.28 },
  "Abu Merapi": { color: "#8c8882", roughness: 0.6 },
  "Hitam Basalt": { color: "#2d2b29", roughness: 0.35 },
  "Biru Samudra": { color: "#3e6a8a", roughness: 0.25 },
  "Hijau Seladon": { color: "#9fb8a0", roughness: 0.22 },
  "Terakota": { color: "#b0603b", roughness: 0.75 },
  "Kuning Jerami": { color: "#d6ae58", roughness: 0.4 },
};

export const products = [
  {
    id: "cangkir-merapi",
    name: "Cangkir Kopi Merapi",
    category: "Cangkir",
    price: 85000,
    size: "Ø 8 × 7 cm · 180 ml",
    shape: "cangkir-pendek",
    glazes: ["Abu Merapi", "Hitam Basalt", "Putih Susu"],
    description: "Cangkir kecil bergagang untuk kopi tubruk atau espresso. Dindingnya tebal, kopi tetap hangat lebih lama.",
  },
  {
    id: "cangkir-parangtritis",
    name: "Cangkir Teh Parangtritis",
    category: "Cangkir",
    price: 75000,
    size: "Ø 7 × 9 cm · 220 ml",
    shape: "cangkir-tinggi",
    glazes: ["Biru Samudra", "Hijau Seladon", "Putih Susu"],
    description: "Cangkir teh tanpa gagang, enak digenggam dua tangan. Glasirnya mengalir seperti ombak di bibir cangkir.",
  },
  {
    id: "mug-pagi",
    name: "Mug Pagi",
    category: "Cangkir",
    price: 110000,
    size: "Ø 9 × 10 cm · 300 ml",
    shape: "mug",
    glazes: ["Terakota", "Kuning Jerami", "Abu Merapi"],
    description: "Mug besar untuk teh susu atau kopi pagi. Gagangnya muat tiga jari.",
  },
  {
    id: "mangkuk-sawah",
    name: "Mangkuk Nasi Sawah",
    category: "Mangkuk",
    price: 95000,
    size: "Ø 12 × 6 cm",
    shape: "mangkuk-kecil",
    glazes: ["Hijau Seladon", "Putih Susu", "Biru Samudra"],
    description: "Mangkuk nasi sehari-hari dengan kaki kecil, pas di telapak tangan.",
  },
  {
    id: "mangkuk-malioboro",
    name: "Mangkuk Mi Malioboro",
    category: "Mangkuk",
    price: 145000,
    size: "Ø 17 × 8 cm",
    shape: "mangkuk-dalam",
    glazes: ["Hitam Basalt", "Terakota", "Abu Merapi"],
    description: "Mangkuk dalam untuk mi rebus, soto, atau bakso. Cukup untuk satu porsi besar beserta kuahnya.",
  },
  {
    id: "mangkuk-saji",
    name: "Mangkuk Saji Lebar",
    category: "Mangkuk",
    price: 210000,
    size: "Ø 24 × 7 cm",
    shape: "mangkuk-lebar",
    glazes: ["Putih Susu", "Hijau Seladon"],
    description: "Mangkuk saji lebar untuk sayur, salad, atau buah di tengah meja makan.",
  },
  {
    id: "vas-kasongan",
    name: "Vas Botol Kasongan",
    category: "Vas",
    price: 260000,
    size: "Ø 10 × 26 cm",
    shape: "vas-botol",
    glazes: ["Biru Samudra", "Terakota", "Hitam Basalt"],
    description: "Vas leher ramping untuk satu atau dua tangkai bunga kering.",
  },
  {
    id: "vas-prambanan",
    name: "Vas Bulat Prambanan",
    category: "Vas",
    price: 320000,
    size: "Ø 20 × 22 cm",
    shape: "vas-bulat",
    glazes: ["Hijau Seladon", "Kuning Jerami", "Putih Susu"],
    description: "Vas bulat besar, cantik kosong maupun penuh bunga. Diputar di meja putar selama hampir satu jam.",
  },
  {
    id: "piring-kaliurang",
    name: "Piring Makan Kaliurang",
    category: "Piring",
    price: 135000,
    size: "Ø 26 cm",
    shape: "piring-datar",
    glazes: ["Putih Susu", "Abu Merapi", "Biru Samudra"],
    description: "Piring makan dengan pinggiran sedikit naik, jadi kuah tidak mudah tumpah.",
  },
  {
    id: "piring-kopi",
    name: "Piring Kecil Kopi",
    category: "Piring",
    price: 65000,
    size: "Ø 15 cm",
    shape: "piring-kecil",
    glazes: ["Terakota", "Hitam Basalt", "Hijau Seladon"],
    description: "Piring kecil untuk alas cangkir, kue, atau camilan sore.",
  },
];
