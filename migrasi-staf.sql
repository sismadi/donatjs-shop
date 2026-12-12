-- Migrasi untuk database `shop` yang dibuat dari skema.sql LAMA (tanpa tabel staf).
-- Jalankan SEKALI, sebelum demo-akun.sql dan sebelum deploy index.js baru:
--   npx wrangler d1 execute shop --remote --file=migrasi-staf.sql -c worker.toml
-- Cek dulu perlu atau tidak: SELECT name FROM pragma_table_info('pesanan');  (jika sudah ada "kanal", JANGAN jalankan file ini)

ALTER TABLE pesanan ADD COLUMN "kanal" TEXT NOT NULL DEFAULT 'Online';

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

-- definisi kolom baru + peran baru (kasir, kurir)
INSERT OR REPLACE INTO _kolom VALUES ('pesanan', 12, 'kanal', 'option', 'Online,Kasir', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 1, 'toko_id', 'ref', 'toko', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 2, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 3, 'nama', 'text', '', '1', 1);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 4, 'peran', 'option', 'kasir,kurir', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('staf', 5, 'status', 'option', 'Aktif,Nonaktif', '0', 0);
UPDATE _kolom SET arr = 'pembeli,penjual,kasir,kurir,admin' WHERE tb = 'pengguna' AND kolom = 'peran';
