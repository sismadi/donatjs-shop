# donatjs-shop: Toko online multi penjual, multi pembeli, multi toko (shop.donat.id)

Dibangun dari template `donatjs-learn` (Worker + D1 + kit DonatJS). Mesin inti sama: login, sesi, CRUD berbasis `_kolom`, hak akses di server, foto, pesan.

## Peran
| Peran | Siapa | Hak |
|---|---|---|
| `admin` | Pengelola platform | Semua tabel dan aksi |
| `penjual` | **Owner toko** (1 sampai 5 toko) | Toko, produk, staf, pesanan tokonya; penjualan kasir; ubah status |
| `kasir` | Staf toko | Lihat produk dan pesanan tokonya; `kasir_jual` (penjualan di tempat, langsung Selesai); ubah status. Tidak bisa ubah harga/produk |
| `kurir` | Staf toko | Hanya pesanan Dikirim/Selesai tokonya; hanya bisa menandai Selesai |
| `pembeli` | Pelanggan | Katalog, checkout, pesanan sendiri; bisa `buka_toko` (peran naik jadi penjual) |

Kasir dan kurir ditugaskan owner lewat aksi `tambah_staf` (email harus sudah terdaftar). Satu akun staf hanya punya satu peran. `hapus_staf` mengembalikan akun ke `pembeli` bila tidak lagi bertugas di toko mana pun.

**Tabel**: `pengguna`, `toko`, `produk`, `pesanan` (kolom `kanal`: Online/Kasir), `pesanan_item`, `staf`, `pesan` (+ `akun`, `sesi`, `foto_profil`, `_kolom`).

**Profil publik toko**: `https://shop.donat.id/?toko/lihat/<slug>` (aksi `toko_publik`). Profil publik pengguna tetap `?auth/publik/<slug>`.

## Akun demo
`skema.sql` hanya berisi skema. Data demo ada di **`demo-akun.sql`** (sandi semua akun: `Demo12345`):

| Peran | Email |
|---|---|
| Admin | `admin@demo.donat.id` |
| Owner toko | `owner@demo.donat.id` (punya Toko Buku dan Kedai Kopi) |
| Kasir toko | `kasir@demo.donat.id` (staf Toko Buku) |
| Kurir toko | `kurir@demo.donat.id` (staf Toko Buku) |
| Buyer | `buyer@demo.donat.id` |

```bash
npx wrangler d1 execute shop --remote --file=skema.sql -c worker.toml
npx wrangler d1 execute shop --remote --file=demo-akun.sql -c worker.toml
```
Jika database `shop` sudah dibuat dari `skema.sql` versi lama (tanpa tabel `staf`), jalankan dulu `migrasi-staf.sql` (sekali saja) lalu deploy ulang Worker, baru `demo-akun.sql`.

**Hanya untuk staging/demo.** Sandinya publik; untuk produksi jangan jalankan `demo-akun.sql`, pakai `/api/setup` untuk admin sendiri.

## Aksi server
| `mod` | Siapa | Fungsi |
|---|---|---|
| `buka_toko` | pembeli/penjual | Buat toko, peran naik jadi penjual |
| `checkout` | login | Keranjang lintas toko menjadi satu pesanan per toko; harga dan stok dari DB; stok berkurang atomik (`CHECK stok >= 0`) |
| `kasir_jual` | kasir toko, owner, admin | Penjualan di tempat: total dari DB, cek uang bayar, status langsung Selesai, stok berkurang |
| `tambah_staf` / `hapus_staf` | owner, admin | Tugaskan atau cabut kasir/kurir |
| `status` | owner/admin/kasir (kurir: hanya Selesai; pembeli: Batal saat Baru) | Alur Baru, Dibayar, Dikirim (+resi), Selesai; Batal mengembalikan stok |
| `toko_publik` | siapa saja | Toko aktif beserta produknya |

Tulis langsung ke `pesanan`, `pesanan_item`, dan `staf` hanya untuk admin; owner hanya boleh menulis `toko` dan `produk` miliknya.

## Deploy
```bash
npx wrangler d1 execute shop --remote --file=skema.sql -c worker.toml
npx wrangler secret put SETUP_KEY -c worker.toml
npx wrangler deploy -c worker.toml
# produksi (tanpa demo): setel sandi admin sendiri
curl -X POST https://shop.donat.id/api/setup -H 'Content-Type: application/json' -H 'x-setup-key: <SETUP_KEY>' \
  -d '{"email":"admin@contoh.id","password":"SandiKuat123"}'
```
Untuk produksi, ubah dulu email admin di `skema.sql` (atau buat admin lewat SQL) sebelum memanggil `/api/setup`.

## Etalase publik (komponen katalog kit + `public/shop.js`)
Katalog, pencarian, chip filter per toko, kartu produk, dan keranjang di drawer kanan memakai **`katalog.js` bersama kit** (`appKatalog` di `config.js`, contoh: aplikasi kasir). `shop.js` hanya menyesuaikan yang khas toko online; kit tidak diubah.

| Alamat | Akses | Isi |
|---|---|---|
| `?katalog/katalog/1` | Tamu | Katalog produk semua toko; chip per toko; pencarian (menu "Katalog", tombol di beranda tamu) |
| `?toko/lihat/<slug>` | Tamu | Katalog yang sudah disaring ke satu toko |
| `?toko/katalog/1` | Tamu | Katalog semua toko |
| `?keranjang/lihat/1` | Tamu | Katalog dengan drawer keranjang terbuka |

Keranjang disimpan di localStorage (bertahan saat login). Tamu boleh menelusuri dan mengisi keranjang; **checkout wajib login** dan alamat pengiriman minimal 10 karakter (diperiksa di server oleh aksi `checkout`; setelah login pembeli kembali ke `?keranjang/lihat/1`). Data katalog diambil dari dataset tamu (toko dan produk berstatus Aktif), jadi tidak ada panggilan khusus.

**Gambar produk**: kolom `produk.foto` + tabel `foto_produk` (maks. 100 KB, JPEG/PNG/WebP), aksi server `foto_produk` (owner toko/admin), dilayani di `/api/foto/<kode>`. Owner mengunggah lewat tombol "Unggah gambar" pada kartu produk tokonya (`ui.pilihFoto` kit). Database lama: jalankan `migrasi-foto-produk.sql` sekali sebelum deploy.

Belum ada: tombol ubah status, form Buka Toko. Pembayaran masih manual (penjual menandai Dibayar).
