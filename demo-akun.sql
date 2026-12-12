-- AKUN DEMO donatjs-shop. Siap tempel. HANYA untuk staging/demo: sandi dipublikasikan, jangan dipakai di produksi.
-- Jalankan SETELAH skema.sql:  npx wrangler d1 execute shop --remote --file=demo-akun.sql -c worker.toml
-- Sandi semua akun: Demo12345
-- Aman dijalankan ulang (INSERT OR REPLACE).

-- 1) Pengguna: admin, owner toko, kasir toko, kurir toko, pembeli
INSERT OR REPLACE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "terima_pesan") VALUES (1, 'Admin Demo', 'admin@demo.donat.id', 'admin', 'admin-demo', 'Pengelola platform Donat Shop (akun demo).', 'Privat', 'Aktif', 'Ya');
INSERT OR REPLACE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "terima_pesan") VALUES (2, 'Rina Wijaya', 'owner@demo.donat.id', 'penjual', 'rina-wijaya', 'Owner Toko Buku dan Kedai Kopi (akun demo).', 'Publik', 'Aktif', 'Ya');
INSERT OR REPLACE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "terima_pesan") VALUES (3, 'Sari Kasir', 'kasir@demo.donat.id', 'kasir', 'sari-kasir', 'Kasir Toko Buku (akun demo).', 'Privat', 'Aktif', 'Ya');
INSERT OR REPLACE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "terima_pesan") VALUES (4, 'Dedi Kurir', 'kurir@demo.donat.id', 'kurir', 'dedi-kurir', 'Kurir Toko Buku (akun demo).', 'Privat', 'Aktif', 'Ya');
INSERT OR REPLACE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "terima_pesan") VALUES (5, 'Budi Santoso', 'buyer@demo.donat.id', 'pembeli', 'budi-santoso', 'Pembeli (akun demo).', 'Privat', 'Aktif', 'Ya');

-- 2) Sandi (PBKDF2-SHA256, 100.000 iterasi, format sama dengan index.js)
INSERT OR REPLACE INTO akun (pengguna_id, salt, hash, gagal, kunci_sampai) VALUES (1, '501251a1f11e038b60f39a17ecd86c7b', 'b3d6406a50263c4efb89d59baf58e3f65fb1bf28ebcab2a8c0f4cf20e40b1ead', 0, 0);
INSERT OR REPLACE INTO akun (pengguna_id, salt, hash, gagal, kunci_sampai) VALUES (2, '8d4847a6a41d5629576330a059bb880c', '3185c5611a47a4dab43948b26b04a4971e7266fe1dbc5df24e185843641a5af5', 0, 0);
INSERT OR REPLACE INTO akun (pengguna_id, salt, hash, gagal, kunci_sampai) VALUES (3, 'a415640b2ce84e0fc9d30788fc34dfc6', 'a9ecca4827508f4522e3bd478ee5cae0ee6bb8cf5873ddf0e84943e04eaf5acb', 0, 0);
INSERT OR REPLACE INTO akun (pengguna_id, salt, hash, gagal, kunci_sampai) VALUES (4, '6f2f93b503b1397b4f3d8257067b85fb', 'a4abf40634b0f16128a9f2f331cebe46b63be7288d50a5f0475595ae98ac9c3f', 0, 0);
INSERT OR REPLACE INTO akun (pengguna_id, salt, hash, gagal, kunci_sampai) VALUES (5, '01bba89c387a3aca2283a493b49d2e19', 'd9327a6e1d5004aaabc505455f5f62483f69a4f503d9e8bf47fefeb2dbbc5886', 0, 0);

-- 3) Dua toko milik satu owner (multi toko)
INSERT OR REPLACE INTO toko ("id", "pengguna_id", "nama", "slug", "deskripsi", "kota", "status") VALUES (1, 2, 'Toko Buku', 'toko-buku', 'Buku pemrograman dan desain.', 'Bandung', 'Aktif');
INSERT OR REPLACE INTO toko ("id", "pengguna_id", "nama", "slug", "deskripsi", "kota", "status") VALUES (2, 2, 'Kedai Kopi', 'kedai-kopi', 'Kopi dan gula aren lokal.', 'Bandung', 'Aktif');

-- 4) Produk (stok sudah dikurangi pesanan contoh)
INSERT OR REPLACE INTO produk ("id", "toko_id", "nama", "harga", "stok", "status", "deskripsi") VALUES (1, 1, 'Belajar HTML', 85000, 18, 'Aktif', 'Buku HTML untuk pemula.');
INSERT OR REPLACE INTO produk ("id", "toko_id", "nama", "harga", "stok", "status", "deskripsi") VALUES (2, 1, 'Belajar CSS', 90000, 13, 'Aktif', 'Buku CSS untuk pemula.');
INSERT OR REPLACE INTO produk ("id", "toko_id", "nama", "harga", "stok", "status", "deskripsi") VALUES (3, 2, 'Kopi Arabika 250 g', 65000, 40, 'Aktif', 'Sangrai medium.');
INSERT OR REPLACE INTO produk ("id", "toko_id", "nama", "harga", "stok", "status", "deskripsi") VALUES (4, 2, 'Gula Aren 500 g', 30000, 25, 'Aktif', 'Gula aren murni.');

-- 5) Staf Toko Buku: kasir dan kurir
INSERT OR REPLACE INTO staf ("id", "toko_id", "pengguna_id", "nama", "peran", "status") VALUES (1, 1, 3, 'Sari Kasir', 'kasir', 'Aktif');
INSERT OR REPLACE INTO staf ("id", "toko_id", "pengguna_id", "nama", "peran", "status") VALUES (2, 1, 4, 'Dedi Kurir', 'kurir', 'Aktif');

-- 6) Pesanan contoh: satu online (Dikirim) dan satu penjualan kasir (Selesai)
INSERT OR REPLACE INTO pesanan ("id", "nomor", "nama", "pengguna_id", "toko_id", "tgl", "jam", "total", "alamat", "status", "resi", "kanal", "keterangan") VALUES (1, 'ORD-261210-DEMO', 'Budi Santoso', 5, 1, '2026-12-10', '10:15', 265000, 'Jl. Merdeka No. 10, Bandung', 'Dikirim', 'JNE0001234', 'Online', '');
INSERT OR REPLACE INTO pesanan ("id", "nomor", "nama", "pengguna_id", "toko_id", "tgl", "jam", "total", "alamat", "status", "resi", "kanal", "keterangan") VALUES (2, 'POS-261211-DEMO', 'Pelanggan umum', 3, 1, '2026-12-11', '14:30', 85000, '', 'Selesai', '', 'Kasir', 'Tunai 100000, kembali 15000');
INSERT OR REPLACE INTO pesanan_item ("id", "pesanan_id", "produk_id", "nama", "harga", "qty", "subtotal") VALUES (1, 1, 1, 'Belajar HTML', 85000, 1, 85000);
INSERT OR REPLACE INTO pesanan_item ("id", "pesanan_id", "produk_id", "nama", "harga", "qty", "subtotal") VALUES (2, 1, 2, 'Belajar CSS', 90000, 2, 180000);
INSERT OR REPLACE INTO pesanan_item ("id", "pesanan_id", "produk_id", "nama", "harga", "qty", "subtotal") VALUES (3, 2, 1, 'Belajar HTML', 85000, 1, 85000);

-- 7) Satu pesan dari owner ke pembeli
INSERT OR REPLACE INTO pesan ("id", "pengirim_id", "penerima_id", "nama", "isi", "tgl", "jam", "status") VALUES (1, 2, 5, 'Pesanan dikirim', 'Halo Budi, pesanan ORD-261210-DEMO sudah dikirim dengan resi JNE0001234.', '2026-12-10', '16:00', 'Belum dibaca');
