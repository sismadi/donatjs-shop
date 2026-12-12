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

var appBeranda = {
  "istilah": "Pesanan", "tunggu": "Baru", "tungguTeks": "menunggu diproses",
  "slides": [],
  "kpi": [{"nama": "Toko", "icon": "buku", "tb": "toko"}],
  "kpi2": [],
  "bar": {"judul": "Pesanan per Toko", "tb": "toko", "per": "nama", "jumlah": "#n_pesanan", "bagi": 1, "satuan": "pesanan"},
  "terbaru": {"tb": "pesanan", "tgl": "tgl", "kolom": ["tgl", "pengguna_id", "toko_id", "status"]},
  "alur": {"judul": "Dari etalase ke pesanan", "teks": "Pilih produk, checkout, penjual memproses, pesanan sampai.",
    "langkah": [["Pilih", "Telusuri toko dan produk."], ["Checkout", "Satu keranjang bisa lintas toko."], ["Proses", "Penjual konfirmasi dan kirim."], ["Terima", "Pesanan selesai."]]},
  "peran": {
    "tamu": {"slides": [{"kelas": "v0", "art": "edu", "judul": "Belanja di banyak toko", "teks": "Temukan produk dari berbagai penjual.", "tombol": [["Lihat Katalog", "katalog-katalog"]]}],
      "kpi": [{"nama": "Toko Aktif", "icon": "buku", "tb": "toko", "saring": {"status": "Aktif"}}]},
    "pembeli": {"slides": [{"kelas": "v1", "art": "edu", "judul": "Pesanan Anda", "teks": "Pantau status pesanan dari semua toko.", "tombol": [["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Pesanan", "icon": "struk", "tb": "pesanan"}, {"nama": "Menunggu", "icon": "process", "tb": "pesanan", "saring": {"status": "Baru"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}],
      "bar": {"judul": "Pesanan per Toko", "tb": "pesanan", "per": "toko_id", "jumlah": "total", "bagi": 1, "satuan": "rupiah"}},
    "kasir": {"slides": [{"kelas": "v2", "art": "edu", "judul": "Kasir toko", "teks": "Catat penjualan di tempat dan proses pesanan.", "tombol": [["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Pesanan Baru", "icon": "process", "tb": "pesanan", "saring": {"status": "Baru"}}, {"nama": "Dikirim", "icon": "struk", "tb": "pesanan", "saring": {"status": "Dikirim"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}]},
    "kurir": {"slides": [{"kelas": "v1", "art": "edu", "judul": "Pengiriman", "teks": "Antar pesanan dan tandai selesai.", "tombol": [["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Sedang Dikirim", "icon": "process", "tb": "pesanan", "saring": {"status": "Dikirim"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}]},
    "penjual": {"slides": [{"kelas": "v2", "art": "edu", "judul": "Ruang penjual", "teks": "Kelola toko, produk, dan pesanan masuk.", "tombol": [["Produk", "m_produk-m_produk"], ["Pesanan", "m_pesanan-m_pesanan"]]}],
      "kpi": [{"nama": "Toko Saya", "icon": "buku", "tb": "toko"}, {"nama": "Produk", "icon": "database", "tb": "produk"}, {"nama": "Pesanan Baru", "icon": "process", "tb": "pesanan", "saring": {"status": "Baru"}}, {"nama": "Selesai", "icon": "check", "tb": "pesanan", "saring": {"status": "Selesai"}}]},
    "admin": {"slides": [{"kelas": "v0", "art": "laporan", "judul": "Pusat kendali Donat Shop", "teks": "Kelola pengguna, toko, produk, dan pesanan.", "tombol": [["Dashboard", "dashboard"], ["Pengguna", "m_pengguna-m_pengguna"]]}],
      "kpi": [{"nama": "Pengguna", "icon": "person", "tb": "pengguna"}, {"nama": "Toko", "icon": "buku", "tb": "toko"}, {"nama": "Produk", "icon": "database", "tb": "produk"}, {"nama": "Pesanan", "icon": "struk", "tb": "pesanan"}]}
  }
};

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
