-- Migrasi untuk database `shop` yang sudah ada: gambar produk.
-- Jalankan SEKALI sebelum deploy index.js baru:
--   npx wrangler d1 execute shop --remote --file=migrasi-foto-produk.sql -c worker.toml
-- Cek dulu: SELECT name FROM pragma_table_info('produk');  (jika sudah ada "foto", JANGAN jalankan file ini)

ALTER TABLE produk ADD COLUMN "foto" TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS foto_produk (
  produk_id INTEGER PRIMARY KEY,
  kode TEXT NOT NULL UNIQUE,
  tipe TEXT NOT NULL,
  data TEXT NOT NULL,
  ukuran INTEGER NOT NULL,
  ubah INTEGER NOT NULL
);
