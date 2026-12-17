/*
  DATA PRODUK — Toko Kue Bu Sari
  Cukup edit file ini untuk mengubah produk, harga, foto, promo, atau nomor WhatsApp.

  Aturan singkat:
  - category: harus salah satu dari "Kue Basah", "Kue Kering", "Hampers"
  - price: harga jual, angka saja tanpa titik atau "Rp" (contoh: 25000)
  - originalPrice (opsional): harga normal sebelum diskon. Kalau diisi dan lebih mahal dari price,
    otomatis muncul label diskon (-20%), harga coret, dan "Hemat Rp ...".
    Isi hanya dengan harga normal yang memang pernah berlaku, jangan dikarang.
  - rating (opsional): nilai bintang, misal 4.9
  - sold (opsional): jumlah terjual, misal 320 -> tampil "320+ terjual"
  - label (opsional): tulisan kecil di foto, misal "Terlaris", "Baru", "Stok terbatas"
  - terlaris: true  -> ikut tampil di bagian "Paling Laris" di beranda
  - image: link foto, atau file sendiri yang diunggah ke folder img/ (contoh: "img/nastar.jpg")

  Angka diskon, rating, dan terjual di bawah ini contoh untuk demo.

  Foto: Unsplash (https://unsplash.com), gratis dipakai di bawah Unsplash License
  (https://unsplash.com/license). Sumber tiap foto adalah link di field image.
*/

const WA_NUMBER = "6281234567890"; // nomor fiktif; tulis diawali 62, tanpa + dan tanpa 0 di depan

// Tulisan di pita promo paling atas. Kosongkan ("") untuk menyembunyikan.
const PROMO_TEXT = "Promo Desember: hampers hemat s.d 24% · Gratis ongkir se-Bekasi min. belanja Rp 150.000";

const products = [
  {
    name: "Brownies Kukus Cokelat",
    category: "Kue Basah",
    price: 65000,
    originalPrice: 80000,
    rating: 4.9,
    sold: 320,
    label: "Terlaris",
    description: "Lembut, lembap, cokelatnya pekat. Satu loyang ukuran 20 cm.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=450&fit=crop&auto=format&q=70",
    terlaris: true,
  },
  {
    name: "Lapis Legit Premium",
    category: "Kue Basah",
    price: 185000,
    originalPrice: 220000,
    rating: 5.0,
    sold: 85,
    description: "Puluhan lapis dipanggang satu per satu, wangi rempah dan butter asli.",
    image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=600&h=450&fit=crop&auto=format&q=70",
    terlaris: true,
  },
  {
    name: "Bolu Cokelat Lumer",
    category: "Kue Basah",
    price: 120000,
    rating: 4.8,
    sold: 140,
    label: "Baru",
    description: "Bolu cokelat bertabur siraman ganache yang lumer. Pas buat arisan.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Puding Susu Stroberi",
    category: "Kue Basah",
    price: 12000,
    originalPrice: 15000,
    rating: 4.9,
    sold: 510,
    description: "Puding susu lembut dengan potongan stroberi segar. Harga per cup.",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Cupcake Pandan",
    category: "Kue Basah",
    price: 8000,
    rating: 4.8,
    sold: 260,
    description: "Cupcake pandan harum dengan krim lembut. Harga per buah, minimal 6.",
    image: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Cookies Choco Chip",
    category: "Kue Kering",
    price: 75000,
    originalPrice: 95000,
    rating: 4.9,
    sold: 430,
    label: "Terlaris",
    description: "Renyah di pinggir, chewy di tengah. Isi toples 500 gr.",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&h=450&fit=crop&auto=format&q=70",
    terlaris: true,
  },
  {
    name: "Cookies Cokelat Oat",
    category: "Kue Kering",
    price: 70000,
    rating: 4.7,
    sold: 96,
    description: "Cookies cokelat dengan oat, tidak terlalu manis. Isi toples 500 gr.",
    image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Bola-Bola Cokelat",
    category: "Kue Kering",
    price: 80000,
    originalPrice: 90000,
    rating: 4.8,
    sold: 150,
    description: "Bulat mungil, cokelat dan kacang mede. Isi toples 500 gr.",
    image: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Brownies Kering Almond",
    category: "Kue Kering",
    price: 60000,
    rating: 4.9,
    sold: 210,
    label: "Stok terbatas",
    description: "Tipis, renyah, bertabur almond. Camilan teman ngopi sore.",
    image: "https://images.unsplash.com/photo-1607920591413-4ec007e70023?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Hampers Cupcake Isi 6",
    category: "Hampers",
    price: 95000,
    originalPrice: 125000,
    rating: 5.0,
    sold: 75,
    label: "Promo",
    description: "Enam cupcake aneka rasa dalam kotak hadiah, bonus kartu ucapan.",
    image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600&h=450&fit=crop&auto=format&q=70",
    terlaris: true,
  },
  {
    name: "Rainbow Cake Ulang Tahun",
    category: "Hampers",
    price: 250000,
    rating: 4.9,
    sold: 60,
    description: "Kue ulang tahun warna-warni diameter 20 cm, lengkap dengan lilin dan kartu ucapan.",
    image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=600&h=450&fit=crop&auto=format&q=70",
  },
  {
    name: "Paket Donat Isi 12",
    category: "Hampers",
    price: 85000,
    originalPrice: 100000,
    rating: 4.8,
    sold: 180,
    description: "Donat empuk aneka topping dalam satu kotak. Cocok untuk acara kantor.",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&h=450&fit=crop&auto=format&q=70",
  },
];
