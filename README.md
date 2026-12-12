# donatjs-shop: Toko online multi penjual, multi pembeli, multi toko (shop.donat.id)

Dibangun dari template `donatjs-learn` (Worker + D1 + kit DonatJS). Mesin inti sama: login, sesi, CRUD berbasis `_kolom`, hak akses di server, foto, pesan.

**Peran**: `admin`, `penjual` (punya 1 sampai 5 toko), `pembeli`. Pembeli menjadi penjual dengan aksi `buka_toko`.

**Tabel**: `pengguna`, `toko`, `produk`, `pesanan`, `pesanan_item`, `pesan` (+ `akun`, `sesi`, `foto_profil`, `_kolom`).

**Profil publik toko**: `https://shop.donat.id/?toko/lihat/<slug>` (data lewat aksi `toko_publik`). Profil publik pengguna tetap `?auth/publik/<slug>`. Slug toko dan pengguna terpisah tabel dan rute; kata terlarang ada di `RESERVED` (index.js).

## Aksi server
| `mod` | Siapa | Fungsi |
|---|---|---|
| `buka_toko` | pembeli/penjual | Buat toko, peran naik jadi penjual |
| `checkout` | login | Keranjang lintas toko menjadi satu pesanan per toko; harga dan stok dari DB; stok berkurang atomik (`CHECK stok >= 0`) |
| `status` | penjual/admin (pembeli: Batal saat Baru) | Alur Baru, Dibayar, Dikirim (+resi), Selesai; Batal mengembalikan stok |
| `toko_publik` | siapa saja | Toko aktif beserta produknya |

Tulis langsung ke `pesanan` dan `pesanan_item` hanya untuk admin; penjual hanya boleh menulis `toko` dan `produk` miliknya.

## Deploy
```bash
npx wrangler d1 execute shop --remote --file=skema.sql -c worker.toml
npx wrangler secret put SETUP_KEY -c worker.toml
npx wrangler deploy -c worker.toml
curl -X POST https://shop.donat.id/api/setup -H 'Content-Type: application/json' -H 'x-setup-key: <SETUP_KEY>' \
  -d '{"email":"admin@contoh.id","password":"SandiKuat123"}'
```
Lalu hapus data contoh dan ganti email admin.

## Belum ada (butuh `public/shop.js`)
Etalase tamu (katalog, halaman `?toko/lihat/<slug>`), keranjang, checkout, tombol ubah status, form Buka Toko. Fungsi `window.shopApi` di `api.js` sudah siap dipanggil. Halaman *Sandi Akun* milik `lms.js` tidak ikut; admin menyetel sandi lewat `shopApi.sandi` atau `mod: password`.
Pembayaran masih manual (penjual menandai Dibayar); belum ada payment gateway.
