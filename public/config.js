/* Konfigurasi Donat Shop (data saja). Dibaca kit DonatJS.
   Peran: admin, penjual, pembeli. Katalog dan keranjang = komponen kit (appKatalog); penyesuaian toko online di shop.js. */
var appInfo = {
  "nama": "Donat Shop",
  "organisasi": "Donat Shop",
  "deskripsi": "Toko online multi penjual, multi pembeli, dan multi toko.",
  "prefix": "donatshop",
  "login": true,
  "kop": {"logo": "", "kota": "Bandung", "alamat": ["shop.donat.id"]},
  "profil": {"nama": "Tamu", "jabatan": "", "peran": "Tamu", "unit": "Donat Shop", "email": "", "telepon": "", "bio": ""},
  "warna": {"Aktif": "#2e9e5b", "Nonaktif": "#8a8f98", "Baru": "#e08a1e", "Dibayar": "#2b9fc9", "Dikirim": "#5b6ee1", "Selesai": "#2e9e5b", "Batal": "#d64545", "Belum dibaca": "#e08a1e", "Dibaca": "#8a8f98"}
};

var appAkses = {
  "tb": "pengguna", "email": "email", "peran": "peran", "bawaan": "pembeli", "admin": "admin",
  "bebas": ["beranda/beranda", "katalog/katalog", "toko/lihat", "toko/katalog", "keranjang/lihat"],
  "aturan": {
    "admin": {"menu": "*"},
    "penjual": {"menu": ["beranda", "katalog-katalog", "dashboard", "profil", "m_toko-m_toko", "m_produk-m_produk", "m_pesanan-m_pesanan", "m_staf-m_staf", "pesan"],
      "milik": {"toko": "pengguna_id", "produk": "toko_id.pengguna_id"},
      "lihat": {"pesanan": "toko_id.pengguna_id"}},
    "kasir": {"menu": ["beranda", "katalog-katalog", "dashboard", "profil", "m_produk-m_produk", "m_pesanan-m_pesanan", "pesan"]},
    "kurir": {"menu": ["beranda", "katalog-katalog", "dashboard", "profil", "m_pesanan-m_pesanan", "pesan"]},
    "pembeli": {"menu": ["beranda", "katalog-katalog", "dashboard", "profil", "m_pesanan-m_pesanan", "pesan"],
      "lihat": {"pesanan": "pengguna_id"}}
  }
};

var profilPublik = {
  "slug": "slug", "status": "profil", "terbuka": "Publik", "tertutup": "Privat", "bio": "bio", "tampil": ["bio"], "peserta": "id",
  "pesan": "terima_pesan",
  "kontak": [
    {"k": "email_publik", "label": "Email kontak", "jenis": "email", "contoh": "nama@domain.com"},
    {"k": "telepon", "label": "Telepon / WhatsApp", "jenis": "telepon", "contoh": "0812 3456 7890"},
    {"k": "website", "label": "Website", "jenis": "url", "contoh": "https://situsanda.com"},
    {"k": "instagram", "label": "Instagram", "jenis": "sosial", "basis": "https://instagram.com/", "contoh": "username atau tautan"},
    {"k": "tiktok", "label": "TikTok", "jenis": "sosial", "basis": "https://tiktok.com/@", "contoh": "username atau tautan"}
  ],
  "rincian": {
    "penjual": {"judul": "Toko", "tb": "toko", "fk": "pengguna_id", "saring": {"status": "Aktif"}, "kolom": ["nama", "kota"]}
  }
};

var appModul = {
  "m_pengguna": {"tb": "pengguna", "judul": "Pengguna", "sub": "Akun dan peran", "cols": ["nama", "email", "peran", "status"]},
  "m_toko": {"tb": "toko", "judul": "Toko", "sub": "Nama toko = profil publik (?toko/lihat/slug)", "cols": ["nama", "slug", "pengguna_id", "kota", "#n_produk", "status"]},
  "m_produk": {"tb": "produk", "judul": "Produk", "sub": "Harga dan stok", "cols": ["toko_id", "nama", "harga", "stok", "status"]},
  "m_staf": {"tb": "staf", "judul": "Staf Toko", "sub": "Kasir dan kurir (tambah lewat aksi tambah_staf)", "cols": ["toko_id", "pengguna_id", "peran", "status"]},
  "m_pesanan": {"tb": "pesanan", "judul": "Pesanan", "sub": "Status diubah lewat aksi (Dibayar, Dikirim, Selesai, Batal)", "cols": ["nomor", "tgl", "pengguna_id", "toko_id", "total", "kanal", "status"], "alur": ["Baru", "Dibayar", "Dikirim", "Selesai", "Batal"]}
};

var appHitung = {
  "n_produk": {"tb": "toko", "t": "Produk", "fmt": "angka", "n": "produk"},
  "n_pesanan": {"tb": "toko", "t": "Pesanan", "fmt": "angka", "n": "pesanan"}
};

var appCetak = {
  "pesanan": {"judul": "Bukti Pesanan", "tb": "pesanan", "nomor": "nomor", "tanggal": "tgl", "meta": ["nama", "toko_id", "total", "status"], "catatan": ["Simpan bukti ini sebagai tanda pesanan."], "ttd": []}
};

var appLaporan = {
  "bulanan": {"judul": "Pesanan per Bulan", "sub": "Chip memilih status", "tb": "pesanan", "per": "tgl", "pJudul": "Bulan", "kolom": [["Jumlah"]], "chip": "status"},
  "rekap": {"judul": "Pesanan per Toko", "sub": "Jumlah pesanan per toko", "tb": "pesanan", "per": "toko_id", "kolom": [["Jumlah"]], "chip": "status"}
};

var appKatalog = {
  "judul": "Katalog Produk", "sub": "Produk dari semua toko. Masuk hanya diperlukan saat checkout.",
  "tb": "produk", "harga": "harga", "stok": "stok", "chip": "toko_id", "ikon": "cart",
  "keranjang": {"induk": "pesanan", "item": "pesanan_item", "metode": ["Transfer"], "status": "Baru", "awalan": "ORD-", "nama": "", "cetak": "pesanan"}
};

// Warna aksen per palet. laut = aksen asli aksen.js (navy, biru, emas, langit, hijau, indigo), maka kosong.
// Palet lain: biru dan navy ikut tema (--pColor, --pDarkColor) agar benda ilustrasi hero senada; emas (tombol, pill, penanda), langit, hijau, indigo dipilih selaras dengan palet.
var appAksenPalet = {
  laut: {},
  hutan:  { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f2c14e", langit: "#4fb3bf", hijau: "#9bd36a", indigo: "#5b6fc9" },
  senja:  { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#fcd34d", langit: "#38a3c4", hijau: "#5aa469", indigo: "#7c5cbf" },
  anggur: { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f4c95d", langit: "#5bb5d9", hijau: "#58b28a", indigo: "#6366d1" },
  batu:   { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f2b544", langit: "#4fa3d1", hijau: "#4fa57a", indigo: "#6b73c9" },
  mawar:  { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f6c453", langit: "#4fb0c6", hijau: "#58b08a", indigo: "#7c6bd6" },
  emas:   { biru: "var(--pColor)", navy: "var(--pDarkColor)", emas: "#f7d58b", langit: "#5fb3c9", hijau: "#6a9e5b", indigo: "#6b5b95" }
};
var appAksen = {
  // lapisan: false = tanpa lapisan gelap transparan di atas hero; bulat: false = tanpa bulatan transparan besar yang menerangkan latar.
  // warna dasar hero (latar ilustrasi) mengikuti tema (appBeranda.tema.palet), sama dengan sidebar dan .lp-cta: --pColor ke --pDarkColor.
  // warna aksen mengikuti palet aktif (appBeranda.tema.palet): isinya dipilih dari appAksenPalet di bawah dan dipasang setelah appBeranda didefinisikan.
  ilustrasi: { benda: "aksen", latar: ["var(--pColor)", "var(--pDarkColor)"], lapisan: false, bulat: false, kilau: true },
  // latar dari gen.js: pada = "body" atau selector; gen = "b-xxx" (prop) atau "slug/varian/mode" (scene); gen berupa daftar = bergilir per elemen
  // manual lengkap: README-latar.md
  latar: [
    // body: donut chart besar berputar pelan di kanan atas, dan satu kecil di kanan bawah
    { pada: "body", gen: "b-don", ukuran: 380, posisi: { kanan: -120, atas: -120 }, opasitas: 0.14, putar: 160 },
    { pada: "body", gen: "b-don", ukuran: 120, posisi: { kanan: "6%", bawah: "8%" }, opasitas: 0.14 },
    // hero: cincin donut chart di sudut kanan atas dan grafik bar di kanan bawah (depan: tampil di atas slide)
    { pada: ".lp-slider", gen: "b-don", ukuran: 230, posisi: { kanan: -70, atas: -70 }, opasitas: 0.4, depan: true },
    // { pada: ".lp-slider", gen: "b-gra", ukuran: 200, posisi: { kanan: 60, bawah: 0 }, opasitas: 0.5, depan: true },
    // kartu angka: bentuk bergilir per kartu
    { pada: ".card.aksen", gen: ["b-gra", "b-don", "b-pie"], ukuran: 40, posisi: { kanan: 14, bawah: 8 }, opasitas: 0.55 }
  ]
};

var appBeranda = {
  "istilah": "Pesanan", "tunggu": "Baru", "tungguTeks": "menunggu diproses",
  /* Kunci landing (dibaca landing.js lewat beranda.js): tema, hero, gerak, ikon*, logo, detik, nav, footer, slides, bagian.
     hero.gen = ilustrasi gen.js "slug/varian/mode" (slug niche: marketplace, e-commerce, kasir, logistik-pengiriman). Isi per peran: appBeranda.peran. */
  "tema": {"palet": "laut", "font": "sans", "sudut": "bulat", "kartu": "bayangan"},
  "hero": {"layout": "foto", "gen": "marketplace/0/scene", "gelap": 0.6, "tinggi": 460, "tinggiPonsel": 560},
  "gerak": {"hero": "geser", "kartu": "angkat"},
  "ikonOpasitas": 0.12, "logo": "donat", "detik": 7,
  "slides": [],
  "kpi": [{"nama": "Toko", "icon": "buku", "tb": "toko"}],
  "kpi2": [],
  "bar": {"judul": "Pesanan per Toko", "tb": "toko", "per": "nama", "jumlah": "#n_pesanan", "bagi": 1, "satuan": "pesanan"},
  "terbaru": {"tb": "pesanan", "tgl": "tgl", "kolom": ["tgl", "pengguna_id", "toko_id", "status"]},
  "alur": {"judul": "Dari etalase ke pesanan", "teks": "Pilih produk, checkout, penjual memproses, pesanan sampai.",
    "langkah": [["Pilih", "Telusuri toko dan produk."], ["Checkout", "Satu keranjang bisa lintas toko."], ["Proses", "Penjual konfirmasi dan kirim."], ["Terima", "Pesanan selesai."]]},
  "peran": {
    "tamu": {"slides": [{"kelas": "v0", "gen": "marketplace/1/scene", "art": "cart", "judul": "Belanja di banyak toko", "teks": "Temukan produk dari berbagai penjual.", "tombol": [["Lihat Katalog", "katalog-katalog"]]},
      {"kelas": "v1", "gen": "e-commerce/7/scene", "art": "cart", "pill": "Keranjang", "judul": "Satu keranjang, banyak toko", "teks": "Pilih produk dari beberapa toko sekaligus, lalu checkout sekali.", "tombol": [["Lihat Katalog", "katalog-katalog"]]},
      {"kelas": "v2", "gen": "marketplace/8/scene", "art": "check", "pill": "Checkout", "judul": "Masuk hanya saat checkout", "teks": "Telusuri katalog tanpa akun; isi keranjang tetap tersimpan sampai Anda masuk.", "tombol": [["Mulai belanja", "katalog-katalog"]]}],
      "kpi": [{"nama": "Toko Aktif", "icon": "buku", "tb": "toko", "saring": {"status": "Aktif"}}]},
    "pembeli": {"slides": [{"kelas": "v1", "gen": "e-commerce/2/scene", "art": "struk", "judul": "Pesanan Anda", "teks": "Pantau status pesanan dari semua toko.", "tombol": [["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Pesanan", "icon": "struk", "tb": "pesanan"}, {"nama": "Menunggu", "icon": "process", "tb": "pesanan", "saring": {"status": "Baru"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}],
      "bar": {"judul": "Pesanan per Toko", "tb": "pesanan", "per": "toko_id", "jumlah": "total", "bagi": 1, "satuan": "rupiah"}},
    "kasir": {"slides": [{"kelas": "v2", "gen": "kasir/3/scene", "art": "struk", "judul": "Kasir toko", "teks": "Catat penjualan di tempat dan proses pesanan.", "tombol": [["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Pesanan Baru", "icon": "process", "tb": "pesanan", "saring": {"status": "Baru"}}, {"nama": "Dikirim", "icon": "struk", "tb": "pesanan", "saring": {"status": "Dikirim"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}]},
    "kurir": {"slides": [{"kelas": "v1", "gen": "logistik-pengiriman/4/scene", "art": "process", "judul": "Pengiriman", "teks": "Antar pesanan dan tandai selesai.", "tombol": [["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Sedang Dikirim", "icon": "process", "tb": "pesanan", "saring": {"status": "Dikirim"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}]},
    "penjual": {"slides": [{"kelas": "v2", "gen": "marketplace/5/scene", "art": "buku", "judul": "Ruang penjual", "teks": "Kelola toko, produk, dan pesanan masuk.", "tombol": [["Produk", "m_produk-m_produk"], ["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Toko Saya", "icon": "buku", "tb": "toko"}, {"nama": "Produk", "icon": "database", "tb": "produk"}, {"nama": "Pesanan Baru", "icon": "process", "tb": "pesanan", "saring": {"status": "Baru"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}]},
    "admin": {"slides": [{"kelas": "v0", "gen": "e-commerce/6/scene", "art": "laporan", "judul": "Pusat kendali Donat Shop", "teks": "Kelola pengguna, toko, produk, dan pesanan.", "tombol": [["Dashboard", "dashboard"], ["Pengguna", "m_pengguna-m_pengguna"]]}],
      "kpi": [{"nama": "Pengguna", "icon": "person", "tb": "pengguna"}, {"nama": "Toko", "icon": "buku", "tb": "toko"}, {"nama": "Produk", "icon": "database", "tb": "produk"}, {"nama": "Pesanan", "icon": "struk", "tb": "pesanan"}]}
  }
};

// pilih warna aksen sesuai palet aktif; palet tidak dikenal = aksen asli
appAksen.warna = appAksenPalet[appBeranda.tema.palet] || {};

var menuData = {
  "rute": {"beranda": "beranda/beranda/1", "dashboard": "beranda/dashboard/1", "profil": "beranda/profil/1",
    "m_pengguna-m_pengguna": "m_pengguna/m_pengguna/1", "m_toko-m_toko": "m_toko/m_toko/1", "m_produk-m_produk": "m_produk/m_produk/1", "m_pesanan-m_pesanan": "m_pesanan/m_pesanan/1", "katalog-katalog": "katalog/katalog/1", "m_staf-m_staf": "m_staf/m_staf/1",
    "pesan": "pesan/kotak/masuk", "lap-bulanan": "lap/bulanan/semua", "lap-rekap": "lap/rekap/semua"},
  "nav": [
    {"id":1,"parent_id":0,"slot":1,"nama":"Beranda","singkat":"Beranda","deskripsi":"","ikon":"house","url":"beranda"},
    {"id":2,"parent_id":0,"slot":2,"nama":"Dashboard","singkat":"Dashboard","deskripsi":"Ringkasan","ikon":"menu","url":"dashboard"},
    {"id":8,"parent_id":0,"slot":3,"nama":"Katalog","singkat":"Katalog","deskripsi":"Produk semua toko","ikon":"cart","url":"katalog-katalog"},
    {"id":4,"parent_id":0,"slot":3,"nama":"Toko","singkat":"Toko","deskripsi":"","ikon":"buku","url":""},
    {"id":41,"parent_id":4,"nama":"Toko Saya","singkat":"Toko","deskripsi":"","ikon":"","url":"m_toko-m_toko"},
    {"id":42,"parent_id":4,"nama":"Produk","singkat":"Produk","deskripsi":"","ikon":"","url":"m_produk-m_produk"},
    {"id":44,"parent_id":4,"nama":"Staf Toko","singkat":"Staf","deskripsi":"","ikon":"","url":"m_staf-m_staf"},
    {"id":43,"parent_id":4,"nama":"Pesanan","singkat":"Pesanan","deskripsi":"","ikon":"","url":"m_pesanan-m_pesanan"},
    {"id":5,"parent_id":0,"slot":4,"nama":"Kelola","singkat":"Kelola","deskripsi":"","ikon":"database","url":""},
    {"id":51,"parent_id":5,"nama":"Pengguna","singkat":"Pengguna","deskripsi":"","ikon":"","url":"m_pengguna-m_pengguna"},
    {"id":52,"parent_id":5,"nama":"Laporan per Bulan","singkat":"Bulan","deskripsi":"","ikon":"","url":"lap-bulanan"},
    {"id":53,"parent_id":5,"nama":"Laporan per Toko","singkat":"Rekap","deskripsi":"","ikon":"","url":"lap-rekap"},
    {"id":7,"parent_id":0,"slot":4,"nama":"Pesan","singkat":"Pesan","deskripsi":"Pesan internal","ikon":"envelope","url":"pesan"},
    {"id":6,"parent_id":0,"slot":5,"nama":"Profil","singkat":"Profil","deskripsi":"Akun","ikon":"person","url":"profil"}
  ]
};
