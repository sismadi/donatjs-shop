-- Skema donatjs-shop (toko online multi penjual, multi pembeli, multi toko). Aman dijalankan ulang.

CREATE TABLE IF NOT EXISTS pengguna (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "nama" TEXT NOT NULL DEFAULT '',
  "email" TEXT NOT NULL DEFAULT '',
  "peran" TEXT NOT NULL DEFAULT '',
  "slug" TEXT NOT NULL DEFAULT '',
  "bio" TEXT NOT NULL DEFAULT '',
  "profil" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "email_publik" TEXT NOT NULL DEFAULT '',
  "telepon" TEXT NOT NULL DEFAULT '',
  "website" TEXT NOT NULL DEFAULT '',
  "instagram" TEXT NOT NULL DEFAULT '',
  "facebook" TEXT NOT NULL DEFAULT '',
  "x" TEXT NOT NULL DEFAULT '',
  "linkedin" TEXT NOT NULL DEFAULT '',
  "youtube" TEXT NOT NULL DEFAULT '',
  "tiktok" TEXT NOT NULL DEFAULT '',
  "github" TEXT NOT NULL DEFAULT '',
  "terima_pesan" TEXT NOT NULL DEFAULT 'Ya',
  "keterangan" TEXT NOT NULL DEFAULT '',
  "foto" TEXT NOT NULL DEFAULT ''
);

-- foto profil: isi gambar (base64) dipisah dari pengguna agar data boot tetap ringan

CREATE TABLE IF NOT EXISTS foto_profil (
  pengguna_id INTEGER PRIMARY KEY,
  kode TEXT NOT NULL UNIQUE,
  tipe TEXT NOT NULL,
  data TEXT NOT NULL,
  ukuran INTEGER NOT NULL,
  ubah INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS toko (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "pengguna_id" NUMERIC NOT NULL DEFAULT 0,
  "nama" TEXT NOT NULL DEFAULT '',
  "slug" TEXT NOT NULL DEFAULT '',
  "deskripsi" TEXT NOT NULL DEFAULT '',
  "kota" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS produk (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "toko_id" NUMERIC NOT NULL DEFAULT 0,
  "nama" TEXT NOT NULL DEFAULT '',
  "harga" NUMERIC NOT NULL DEFAULT 0,
  "stok" INTEGER NOT NULL DEFAULT 0 CHECK ("stok" >= 0),
  "status" TEXT NOT NULL DEFAULT '',
  "deskripsi" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT '',
  "foto" TEXT NOT NULL DEFAULT ''
);

-- gambar produk: isi gambar (base64) dipisah dari produk; produk.foto berisi kode untuk /api/foto/<kode>
CREATE TABLE IF NOT EXISTS foto_produk (
  produk_id INTEGER PRIMARY KEY,
  kode TEXT NOT NULL UNIQUE,
  tipe TEXT NOT NULL,
  data TEXT NOT NULL,
  ukuran INTEGER NOT NULL,
  ubah INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pesanan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "nomor" TEXT NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "pengguna_id" NUMERIC NOT NULL DEFAULT 0,
  "toko_id" NUMERIC NOT NULL DEFAULT 0,
  "tgl" TEXT NOT NULL DEFAULT '',
  "jam" TEXT NOT NULL DEFAULT '',
  "total" NUMERIC NOT NULL DEFAULT 0,
  "alamat" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "resi" TEXT NOT NULL DEFAULT '',
  "kanal" TEXT NOT NULL DEFAULT 'Online',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS pesanan_item (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "pesanan_id" NUMERIC NOT NULL DEFAULT 0,
  "produk_id" NUMERIC NOT NULL DEFAULT 0,
  "nama" TEXT NOT NULL DEFAULT '',
  "harga" NUMERIC NOT NULL DEFAULT 0,
  "qty" NUMERIC NOT NULL DEFAULT 0,
  "subtotal" NUMERIC NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pesan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "pengirim_id" NUMERIC NOT NULL DEFAULT '',
  "penerima_id" NUMERIC NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "isi" TEXT NOT NULL DEFAULT '',
  "tgl" TEXT NOT NULL DEFAULT '',
  "jam" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE UNIQUE INDEX IF NOT EXISTS u_pengguna_email ON pengguna(lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS u_pengguna_slug ON pengguna(slug);
CREATE UNIQUE INDEX IF NOT EXISTS u_toko_slug ON toko(slug);
CREATE UNIQUE INDEX IF NOT EXISTS u_pesanan_nomor ON pesanan(nomor);
CREATE INDEX IF NOT EXISTS i_toko_pemilik ON toko(pengguna_id);
CREATE INDEX IF NOT EXISTS i_produk_toko ON produk(toko_id);
CREATE INDEX IF NOT EXISTS i_pesanan_toko ON pesanan(toko_id);
CREATE INDEX IF NOT EXISTS i_pesanan_pembeli ON pesanan(pengguna_id);
CREATE INDEX IF NOT EXISTS i_item_pesanan ON pesanan_item(pesanan_id);

CREATE TABLE IF NOT EXISTS akun (pengguna_id INTEGER PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, gagal INTEGER NOT NULL DEFAULT 0, kunci_sampai INTEGER NOT NULL DEFAULT 0);

CREATE TABLE IF NOT EXISTS sesi (token TEXT PRIMARY KEY, pengguna_id INTEGER NOT NULL, habis INTEGER NOT NULL);

-- definisi kolom (tipe form DonatJS)

CREATE TABLE IF NOT EXISTS _kolom (tb TEXT NOT NULL, urut INTEGER NOT NULL, kolom TEXT NOT NULL, tipe TEXT NOT NULL, arr TEXT NOT NULL, perlu TEXT NOT NULL, auto INTEGER NOT NULL, PRIMARY KEY (tb, kolom));

INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 1, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 2, 'email', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 3, 'peran', 'option', 'pembeli,penjual,kasir,kurir,admin', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 4, 'slug', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 5, 'bio', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 6, 'profil', 'option', 'Privat,Publik', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 7, 'status', 'option', 'Aktif,Nonaktif', '0', 1);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 8, 'email_publik', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 9, 'telepon', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 10, 'website', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 11, 'instagram', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 12, 'facebook', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 13, 'x', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 14, 'linkedin', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 15, 'youtube', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 16, 'tiktok', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 17, 'github', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 18, 'terima_pesan', 'option', 'Ya,Tidak', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 19, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 1, 'pengirim_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 2, 'penerima_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 3, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 4, 'isi', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 5, 'tgl', 'date', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 6, 'jam', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 7, 'status', 'option', 'Belum dibaca,Dibaca', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 8, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 1, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 2, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 3, 'slug', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 4, 'deskripsi', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 5, 'kota', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 6, 'status', 'option', 'Aktif,Nonaktif', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('toko', 7, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 1, 'toko_id', 'ref', 'toko', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 2, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 3, 'harga', 'rp', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 4, 'stok', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 5, 'status', 'option', 'Aktif,Nonaktif', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 6, 'deskripsi', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('produk', 7, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 1, 'nomor', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 2, 'nama', 'text', '', '1', 1);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 3, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 4, 'toko_id', 'ref', 'toko', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 5, 'tgl', 'date', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 6, 'jam', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 7, 'total', 'rp', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 8, 'alamat', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 9, 'status', 'option', 'Baru,Dibayar,Dikirim,Selesai,Batal', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 10, 'resi', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 11, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 1, 'pesanan_id', 'ref', 'pesanan', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 2, 'produk_id', 'ref', 'produk', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 3, 'nama', 'text', '', '1', 1);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 4, 'harga', 'rp', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 5, 'qty', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan_item', 6, 'subtotal', 'rp', '', '0', 0);

-- staf toko: kasir dan kurir yang ditugaskan owner (dikelola lewat aksi tambah_staf / hapus_staf)
CREATE TABLE IF NOT EXISTS staf (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "toko_id" NUMERIC NOT NULL DEFAULT 0,
  "pengguna_id" NUMERIC NOT NULL DEFAULT 0,
  "nama" TEXT NOT NULL DEFAULT '',
  "peran" TEXT NOT NULL DEFAULT 'kasir',
  "status" TEXT NOT NULL DEFAULT 'Aktif'
);
CREATE UNIQUE INDEX IF NOT EXISTS u_staf ON staf(toko_id, pengguna_id);
CREATE INDEX IF NOT EXISTS i_staf_pengguna ON staf(pengguna_id);
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 12, 'kanal', 'option', 'Online,Kasir', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 1, 'toko_id', 'ref', 'toko', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 2, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 3, 'nama', 'text', '', '1', 1);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 4, 'peran', 'option', 'kasir,kurir', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 5, 'status', 'option', 'Aktif,Nonaktif', '0', 0);
