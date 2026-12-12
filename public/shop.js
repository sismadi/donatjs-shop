/* shop.js: etalase publik Donat Shop (tanpa mengubah kit DonatJS).
   Rute (terbuka untuk tamu):
     ?toko/katalog/1          daftar toko aktif
     ?toko/lihat/<slug>       katalog produk satu toko + tombol Tambah ke keranjang
     ?keranjang/lihat/1       keranjang; login hanya diminta saat Checkout
   Keranjang disimpan di localStorage (per peramban), harga/stok tetap dihitung ulang di server saat checkout.
   Dimuat setelah api.js (butuh window.shopApi) dan sebelum script.js. */
(function() {
    var K = appInfo.prefix + '.';
    var KUNCI = K + 'keranjang', KEMBALI = K + 'kembali';

    // ---------- util ----------
    var esc = function(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var rp = function(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); };
    var rute = function() { return decodeURIComponent((window.location.search || '').replace(/^\?/, '').split('&')[0]); };
    var url = function(r) { return window.location.pathname + '?' + r; };
    var masuk = function() { return !!(localStorage.getItem(K + 'token') && localStorage.getItem(K + 'auth_session')); };
    var info = function(t) { if (window.d && d.info) { d.info(t); } else { alert(t); } };

    // ---------- keranjang ----------
    var keranjang = {
        baca: function() { try { var a = JSON.parse(localStorage.getItem(KUNCI) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
        simpan: function(a) { try { localStorage.setItem(KUNCI, JSON.stringify(a)); } catch (e) {} badge(); },
        jumlah: function() { return keranjang.baca().reduce(function(n, i) { return n + i.qty; }, 0); },
        tambah: function(p, toko) {
            var a = keranjang.baca(), ada = a.filter(function(i) { return i.produk_id === p.id; })[0];
            if (ada) {
                if (ada.qty >= p.stok) { info('Stok ' + p.nama + ' hanya ' + p.stok); return; }
                ada.qty++; ada.stok = p.stok; ada.harga = p.harga;
            } else {
                a.push({ produk_id: p.id, nama: p.nama, harga: p.harga, stok: p.stok, qty: 1, toko_slug: toko.slug, toko_nama: toko.nama });
            }
            keranjang.simpan(a); info(p.nama + ' masuk keranjang');
        },
        ubah: function(id, qty) {
            var a = keranjang.baca().map(function(i) { if (i.produk_id === id) { i.qty = Math.min(qty, i.stok || qty); } return i; }).filter(function(i) { return i.qty > 0; });
            keranjang.simpan(a);
        },
        kosong: function() { keranjang.simpan([]); }
    };

    // ---------- gaya ----------
    var gaya = '.sh{max-width:960px;margin:0 auto;padding:16px}.sh h1{margin:0 0 4px}.sh .sub{color:#6b7280;margin:0 0 16px}' +
        '.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}' +
        '.sh-kartu{border:1px solid #e3e6ea;border-radius:10px;padding:14px;background:#fff;display:flex;flex-direction:column;gap:6px}' +
        '.sh-kartu h3{margin:0;font-size:1rem}.sh-kartu p{margin:0;color:#6b7280;font-size:.9rem;flex:1}' +
        '.sh-harga{font-weight:700;color:#164391}.sh-stok{font-size:.8rem;color:#6b7280}' +
        '.sh-btn{display:inline-block;border:0;border-radius:8px;padding:9px 14px;background:#164391;color:#fff;cursor:pointer;font:inherit;text-decoration:none;text-align:center}' +
        '.sh-btn:disabled{background:#9aa3af;cursor:not-allowed}.sh-btn.abu{background:#eef0f3;color:#1f2937}' +
        '.sh-bar{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px}' +
        '.sh-baris{display:flex;gap:10px;align-items:center;justify-content:space-between;border-bottom:1px solid #eceef1;padding:10px 0;flex-wrap:wrap}' +
        '.sh-qty{display:inline-flex;gap:8px;align-items:center}.sh-qty button{width:30px;height:30px;border-radius:6px;border:1px solid #cfd4da;background:#fff;cursor:pointer}' +
        '.sh-total{font-size:1.2rem;font-weight:700;text-align:right;margin:14px 0}' +
        '.sh textarea{width:100%;box-sizing:border-box;min-height:80px;padding:8px;border:1px solid #cfd4da;border-radius:8px;font:inherit}' +
        '.sh-note{background:#fff7e6;border:1px solid #f3d9a4;border-radius:8px;padding:10px 12px;margin:12px 0}' +
        '.sh-ok{background:#e9f7ef;border:1px solid #b7e1c7;border-radius:8px;padding:12px;margin:12px 0}' +
        '#sh-fab{position:fixed;right:16px;bottom:16px;z-index:50;box-shadow:0 4px 14px rgba(0,0,0,.25)}';
    var pasangGaya = function() { var s = document.createElement('style'); s.textContent = gaya; document.head.appendChild(s); };

    // ---------- tombol keranjang melayang (semua halaman) ----------
    var badge = function() {
        var b = document.getElementById('sh-fab');
        if (!b) { return; }
        var n = keranjang.jumlah();
        b.textContent = 'Keranjang (' + n + ')';
        b.style.display = (n > 0 && rute().indexOf('keranjang/') !== 0) ? '' : 'none';
    };
    var pasangFab = function() {
        var a = document.createElement('a');
        a.id = 'sh-fab'; a.className = 'sh-btn'; a.href = url('keranjang/lihat/1');
        document.body.appendChild(a); badge();
    };

    // ---------- halaman ----------
    var isi = function(html, judul) {
        var c = document.getElementById('content');
        if (!c) { return; }
        c.innerHTML = '<div class="sh" data-shop="1">' + html + '</div>';
        if (judul) { document.title = judul + ' | ' + appInfo.nama; }
        badge();
    };

    var katalog = function() {
        var toko = ((window.dataset && dataset.toko && dataset.toko.data) || []).filter(function(t) { return t.status === 'Aktif'; });
        var h = '<h1>Toko</h1><p class="sub">Pilih toko untuk melihat produknya.</p>';
        h += toko.length ? '<div class="sh-grid">' + toko.map(function(t) {
            return '<div class="sh-kartu"><h3>' + esc(t.nama) + '</h3><p>' + esc(t.deskripsi) + '</p><span class="sh-stok">' + esc(t.kota) + '</span>' +
                '<a class="sh-btn" href="' + url('toko/lihat/' + encodeURIComponent(t.slug)) + '">Lihat produk</a></div>';
        }).join('') + '</div>' : '<p>Belum ada toko yang ditampilkan.</p>';
        isi(h, 'Toko');
    };

    var lihatToko = function(slug) {
        isi('<p>Memuat toko...</p>');
        window.shopApi.tokoPublik(slug).then(function(j) {
            var t = j.data, ps = j.produk || [];
            var h = '<div class="sh-bar"><div><h1>' + esc(t.nama) + '</h1><p class="sub">' + esc(t.deskripsi) + (t.kota ? ' &middot; ' + esc(t.kota) : '') + '</p></div>' +
                '<a class="sh-btn abu" href="' + url('keranjang/lihat/1') + '">Keranjang (<span id="sh-n">' + keranjang.jumlah() + '</span>)</a></div>';
            h += ps.length ? '<div class="sh-grid">' + ps.map(function(p) {
                return '<div class="sh-kartu"><h3>' + esc(p.nama) + '</h3><p>' + esc(p.deskripsi) + '</p>' +
                    '<span class="sh-harga">' + rp(p.harga) + '</span><span class="sh-stok">' + (p.stok > 0 ? 'Stok ' + p.stok : 'Stok habis') + '</span>' +
                    '<button class="sh-btn" data-tambah="' + p.id + '"' + (p.stok > 0 ? '' : ' disabled') + '>' + (p.stok > 0 ? 'Tambah ke keranjang' : 'Habis') + '</button></div>';
            }).join('') + '</div>' : '<p>Toko ini belum punya produk aktif.</p>';
            isi(h, t.nama);
            document.querySelectorAll('[data-tambah]').forEach(function(b) {
                b.onclick = function() {
                    var p = ps.filter(function(x) { return String(x.id) === b.getAttribute('data-tambah'); })[0];
                    keranjang.tambah(p, t);
                    var n = document.getElementById('sh-n'); if (n) { n.textContent = keranjang.jumlah(); }
                };
            });
        }).catch(function(e) {
            isi('<h1>Toko tidak tersedia</h1><p class="sub">' + esc(e.message) + '</p><a class="sh-btn" href="' + url('toko/katalog/1') + '">Lihat semua toko</a>', 'Toko tidak tersedia');
        });
    };

    var lihatKeranjang = function(selesai) {
        var a = keranjang.baca();
        if (!a.length) {
            isi((selesai || '') + '<h1>Keranjang</h1><p class="sub">Keranjang masih kosong.</p><a class="sh-btn" href="' + url('toko/katalog/1') + '">Belanja dulu</a>', 'Keranjang');
            return;
        }
        var per = {}, total = 0;
        a.forEach(function(i) { (per[i.toko_nama] = per[i.toko_nama] || []).push(i); total += i.harga * i.qty; });
        var h = (selesai || '') + '<h1>Keranjang</h1><p class="sub">Harga dan stok dicek ulang oleh server saat checkout.</p>';
        Object.keys(per).forEach(function(nm) {
            h += '<h3>' + esc(nm) + '</h3>' + per[nm].map(function(i) {
                return '<div class="sh-baris"><div><strong>' + esc(i.nama) + '</strong><br><span class="sh-stok">' + rp(i.harga) + '</span></div>' +
                    '<div class="sh-qty"><button data-k="' + i.produk_id + '" data-q="' + (i.qty - 1) + '">&minus;</button><span>' + i.qty + '</span><button data-k="' + i.produk_id + '" data-q="' + (i.qty + 1) + '">+</button></div>' +
                    '<div>' + rp(i.harga * i.qty) + '</div><button class="sh-btn abu" data-k="' + i.produk_id + '" data-q="0">Hapus</button></div>';
            }).join('');
        });
        h += '<div class="sh-total">Total ' + rp(total) + '</div>';
        if (masuk()) {
            h += '<label for="sh-alamat"><strong>Alamat pengiriman</strong></label><textarea id="sh-alamat" placeholder="Nama penerima, jalan, kota, kode pos (min. 10 karakter)"></textarea>' +
                '<p><button class="sh-btn" id="sh-co">Checkout</button></p>';
        } else {
            h += '<div class="sh-note">Anda perlu masuk (login) untuk membayar. Isi keranjang tetap tersimpan.</div>' +
                '<p><button class="sh-btn" id="sh-login">Masuk untuk checkout</button></p>';
        }
        isi(h, 'Keranjang');
        document.querySelectorAll('[data-k]').forEach(function(b) {
            b.onclick = function() { keranjang.ubah(Number(b.getAttribute('data-k')), Number(b.getAttribute('data-q'))); lihatKeranjang(); };
        });
        var l = document.getElementById('sh-login');
        if (l) { l.onclick = function() { sessionStorage.setItem(KEMBALI, 'keranjang/lihat/1'); window.location.href = url('auth/login/1'); }; }
        var c = document.getElementById('sh-co');
        if (c) {
            c.onclick = function() {
                var alamat = document.getElementById('sh-alamat').value.trim();
                if (alamat.length < 10) { info('Alamat pengiriman minimal 10 karakter'); return; }
                c.disabled = true; c.textContent = 'Memproses...';
                window.shopApi.checkout(keranjang.baca().map(function(i) { return { produk_id: i.produk_id, qty: i.qty }; }), alamat).then(function(j) {
                    keranjang.kosong();
                    lihatKeranjang('<div class="sh-ok"><strong>Pesanan dibuat.</strong> Nomor: ' + esc((j.nomor || []).join(', ')) + '. Penjual akan memproses pesanan Anda. ' +
                        '<a href="' + url('m_pesanan/m_pesanan/1') + '">Lihat pesanan</a></div>');
                }).catch(function(e) {
                    info(e.message); c.disabled = false; c.textContent = 'Checkout';
                    if (e.kode === 401) { sessionStorage.setItem(KEMBALI, 'keranjang/lihat/1'); }
                });
            };
        }
    };

    // ---------- router ----------
    var tampil = function() {
        var p = rute().split('/');
        if (p[0] === 'toko' && p[1] === 'lihat' && p[2]) { lihatToko(decodeURIComponent(p[2]).toLowerCase()); return true; }
        if (p[0] === 'toko' && p[1] === 'katalog') { katalog(); return true; }
        if (p[0] === 'keranjang') { lihatKeranjang(); return true; }
        return false;
    };

    document.addEventListener('DOMContentLoaded', function() {
        pasangGaya();
        // kembali ke keranjang setelah login
        var kembali = sessionStorage.getItem(KEMBALI);
        if (kembali && masuk() && rute().indexOf('auth/') !== 0) { sessionStorage.removeItem(KEMBALI); window.location.href = url(kembali); return; }
        pasangFab();
        if (!tampil()) { return; }
        // router kit berjalan sesudah ini dan bisa menimpa #content dengan 404: pulihkan sekali bila terjadi
        var c = document.getElementById('content'), pulih = 0;
        if (c && window.MutationObserver) {
            new MutationObserver(function() {
                if (!c.querySelector('[data-shop]') && pulih < 5) { pulih++; tampil(); }
            }).observe(c, { childList: true });
        }
    });
})();
