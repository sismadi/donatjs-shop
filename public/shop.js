/* shop.js: etalase publik Donat Shop (SPA; kit DonatJS tidak diubah).
   Rute terbuka untuk tamu:
     ?toko/katalog/1        katalog produk semua toko (juga di bawah beranda)
     ?toko/lihat/<slug>     katalog produk satu toko (kartu dengan gambar)
     ?keranjang/lihat/1     katalog + drawer keranjang terbuka
   Keranjang = drawer kanan, disimpan di localStorage; login baru diminta saat Checkout.
   Rute didaftarkan sebagai modul kit (window.toko, window.keranjang dengan controller), jadi
   router kit (script.js url()) memanggilnya langsung; perpindahan memakai navigate() milik kit.
   Dimuat setelah api.js (butuh window.shopApi), sebelum script.js. */
(function() {
    var K = appInfo.prefix + '.';
    var KUNCI = K + 'keranjang', KEMBALI = K + 'kembali';

    // ---------- util ----------
    var esc = function(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var rp = function(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); };
    var rute = function() { return decodeURIComponent((window.location.search || '').replace(/^\?/, '').split('&')[0]); };
    var url = function(r) { return window.location.pathname + '?' + r; };
    var masuk = function() { return !!(localStorage.getItem(K + 'token') && localStorage.getItem(K + 'auth_session')); };
    var info = function(t) { if (window.d && d.info) { d.info(t); } };
    var akun = function() { try { return (window.auth && auth.akun && auth.akun()) || null; } catch (e) { return null; } };

    // ---------- keranjang (data) ----------
    var keranjang = {
        baca: function() { try { var a = JSON.parse(localStorage.getItem(KUNCI) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
        simpan: function(a) { try { localStorage.setItem(KUNCI, JSON.stringify(a)); } catch (e) {} drawer.segar(); },
        jumlah: function() { return keranjang.baca().reduce(function(n, i) { return n + i.qty; }, 0); },
        tambah: function(p, toko) {
            var a = keranjang.baca(), ada = a.filter(function(i) { return i.produk_id === p.id; })[0];
            if (ada) {
                if (ada.qty >= p.stok) { info('Stok ' + p.nama + ' hanya ' + p.stok); return; }
                ada.qty++; ada.stok = p.stok; ada.harga = p.harga; ada.foto = p.foto || '';
            } else {
                a.push({ produk_id: p.id, nama: p.nama, harga: p.harga, stok: p.stok, foto: p.foto || '', qty: 1, toko_slug: toko.slug, toko_nama: toko.nama });
            }
            keranjang.simpan(a); info(p.nama + ' masuk keranjang');
        },
        ubah: function(id, qty) {
            keranjang.simpan(keranjang.baca().map(function(i) { if (i.produk_id === id) { i.qty = Math.min(qty, i.stok || qty); } return i; }).filter(function(i) { return i.qty > 0; }));
        },
        kosong: function() { keranjang.simpan([]); }
    };

    // ---------- gaya ----------
    var gaya = '.sh{max-width:960px;margin:0 auto;padding:16px}.sh h1{margin:0 0 4px}.sh .sub{color:#6b7280;margin:0 0 16px}' +
        '.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}' +
        '.sh-kartu{border:1px solid #e3e6ea;border-radius:10px;background:#fff;display:flex;flex-direction:column;overflow:hidden}' +
        '.sh-gbr{aspect-ratio:4/3;width:100%;object-fit:cover;display:block;background:#eef1f5}' +
        '.sh-kosong{aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;background:#eef1f5;color:#9aa6b8;font-size:2.4rem;font-weight:700}' +
        '.sh-isi{padding:12px;display:flex;flex-direction:column;gap:6px;flex:1}' +
        '.sh-kartu h3{margin:0;font-size:1rem}.sh-kartu p{margin:0;color:#6b7280;font-size:.9rem;flex:1}' +
        '.sh-harga{font-weight:700;color:#164391}.sh-stok{font-size:.8rem;color:#6b7280}' +
        '.sh-btn{display:inline-block;border:0;border-radius:8px;padding:9px 14px;background:#164391;color:#fff;cursor:pointer;font:inherit;text-decoration:none;text-align:center}' +
        '.sh-btn:disabled{background:#9aa3af;cursor:not-allowed}.sh-btn.abu{background:#eef0f3;color:#1f2937}.sh-btn.kecil{padding:5px 10px;font-size:.85rem}' +
        '.sh-toko{margin-bottom:22px}.sh-toko h2,.sh h2{margin:0 0 2px}#sh-cari{width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid #cfd4da;border-radius:8px;font:inherit;margin-bottom:14px}' +
        '.sh-bar{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px}' +
        '#sh-fab{position:fixed;right:16px;bottom:16px;z-index:50;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
        '#sh-tirai{position:fixed;inset:0;background:rgba(15,23,42,.45);opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s;z-index:101}' +
        '#sh-tirai.buka{opacity:1;visibility:visible}' +
        '#sh-drawer{position:fixed;top:0;bottom:0;right:0;width:min(400px,92vw);background:#fff;z-index:102;transform:translateX(102%);transition:transform .25s ease;display:flex;flex-direction:column;box-shadow:-4px 0 20px rgba(0,0,0,.2)}' +
        '#sh-drawer.buka{transform:none}' +
        '.shd-kepala{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #eceef1}.shd-kepala h2{margin:0;font-size:1.1rem}' +
        '.shd-isi{flex:1;overflow:auto;padding:8px 16px}.shd-kaki{border-top:1px solid #eceef1;padding:12px 16px}' +
        '.shd-toko{margin:12px 0 4px;font-weight:700;font-size:.9rem}' +
        '.shd-item{display:grid;grid-template-columns:56px 1fr;gap:10px;padding:8px 0;border-bottom:1px solid #f1f2f4}' +
        '.shd-item img,.shd-item .sh-kosong{width:56px;height:56px;aspect-ratio:1;border-radius:8px;object-fit:cover;font-size:1.3rem}' +
        '.shd-qty{display:flex;gap:8px;align-items:center;margin-top:4px}.shd-qty button{width:28px;height:28px;border-radius:6px;border:1px solid #cfd4da;background:#fff;cursor:pointer}' +
        '.shd-total{display:flex;justify-content:space-between;font-weight:700;font-size:1.1rem;margin-bottom:10px}' +
        '#sh-alamat{width:100%;box-sizing:border-box;min-height:70px;padding:8px;border:1px solid #cfd4da;border-radius:8px;font:inherit;margin-bottom:10px}' +
        '.shd-note{background:#fff7e6;border:1px solid #f3d9a4;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:.9rem}' +
        '.shd-ok{background:#e9f7ef;border:1px solid #b7e1c7;border-radius:8px;padding:10px;margin:10px 0;font-size:.9rem}' +
        '@media (max-width:450px){#sh-fab{bottom:76px}}' +
        '@media (prefers-reduced-motion:reduce){#sh-drawer,#sh-tirai{transition:none}}';

    // ---------- gambar produk ----------
    var gbr = function(p, kelas) {
        return p.foto ? '<img class="' + (kelas || 'sh-gbr') + '" src="/api/foto/' + esc(p.foto) + '" alt="' + esc(p.nama) + '" loading="lazy">'
            : '<div class="sh-kosong" aria-hidden="true">' + esc(String(p.nama || '?').charAt(0).toUpperCase()) + '</div>';
    };

    // ---------- drawer keranjang (kanan) ----------
    var drawer = {
        el: null, tirai: null, fab: null, pesan: '',
        pasang: function() {
            var t = document.createElement('div'); t.id = 'sh-tirai';
            var e = document.createElement('aside'); e.id = 'sh-drawer'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Keranjang'); e.setAttribute('aria-hidden', 'true');
            var f = document.createElement('button'); f.id = 'sh-fab'; f.type = 'button'; f.className = 'sh-btn';
            document.body.appendChild(t); document.body.appendChild(e); document.body.appendChild(f);
            drawer.tirai = t; drawer.el = e; drawer.fab = f;
            t.onclick = drawer.tutup; f.onclick = drawer.buka;
            document.addEventListener('keydown', function(ev) { if (ev.key === 'Escape') { drawer.tutup(); } });
            drawer.segar();
        },
        buka: function() { drawer.segar(); drawer.el.classList.add('buka'); drawer.tirai.classList.add('buka'); drawer.el.setAttribute('aria-hidden', 'false'); var x = drawer.el.querySelector('[data-tutup]'); if (x) { x.focus(); } },
        tutup: function() { if (!drawer.el) { return; } drawer.el.classList.remove('buka'); drawer.tirai.classList.remove('buka'); drawer.el.setAttribute('aria-hidden', 'true'); },
        segar: function() {
            if (!drawer.el) { return; }
            var a = keranjang.baca(), n = keranjang.jumlah(), total = 0, per = {};
            drawer.fab.textContent = 'Keranjang (' + n + ')';
            drawer.fab.style.display = n > 0 || drawer.pesan ? '' : 'none';
            a.forEach(function(i) { (per[i.toko_nama] = per[i.toko_nama] || []).push(i); total += i.harga * i.qty; });
            var h = '<div class="shd-kepala"><h2>Keranjang</h2><button type="button" class="sh-btn abu kecil" data-tutup>Tutup</button></div><div class="shd-isi">' + drawer.pesan;
            if (!a.length) { h += '<p>Keranjang masih kosong.</p>'; }
            Object.keys(per).forEach(function(nm) {
                h += '<div class="shd-toko">' + esc(nm) + '</div>' + per[nm].map(function(i) {
                    return '<div class="shd-item">' + gbr(i, '') + '<div><strong>' + esc(i.nama) + '</strong><br><span class="sh-stok">' + rp(i.harga) + ' &times; ' + i.qty + ' = ' + rp(i.harga * i.qty) + '</span>' +
                        '<div class="shd-qty"><button type="button" aria-label="Kurangi" data-k="' + i.produk_id + '" data-q="' + (i.qty - 1) + '">&minus;</button><span>' + i.qty + '</span>' +
                        '<button type="button" aria-label="Tambah" data-k="' + i.produk_id + '" data-q="' + (i.qty + 1) + '">+</button>' +
                        '<button type="button" class="sh-btn abu kecil" data-k="' + i.produk_id + '" data-q="0">Hapus</button></div></div></div>';
                }).join('');
            });
            h += '</div>';
            if (a.length) {
                h += '<div class="shd-kaki"><div class="shd-total"><span>Total</span><span>' + rp(total) + '</span></div>';
                h += masuk()
                    ? '<textarea id="sh-alamat" placeholder="Alamat pengiriman: nama penerima, jalan, kota, kode pos (min. 10 karakter)">' + esc(drawer.alamat || '') + '</textarea><button type="button" class="sh-btn" id="sh-co" style="width:100%">Checkout</button>'
                    : '<div class="shd-note">Masuk dulu untuk membayar. Isi keranjang tetap tersimpan.</div><button type="button" class="sh-btn" id="sh-login" style="width:100%">Masuk untuk checkout</button>';
                h += '</div>';
            }
            var terbuka = drawer.el.classList.contains('buka'), alamatLama = document.getElementById('sh-alamat');
            if (alamatLama) { drawer.alamat = alamatLama.value; }
            drawer.el.innerHTML = h;
            drawer.ikat();
            if (terbuka) { drawer.el.classList.add('buka'); }
        },
        ikat: function() {
            var e = drawer.el;
            e.querySelector('[data-tutup]').onclick = drawer.tutup;
            e.querySelectorAll('[data-k]').forEach(function(b) {
                b.onclick = function() { drawer.pesan = ''; keranjang.ubah(Number(b.getAttribute('data-k')), Number(b.getAttribute('data-q'))); };
            });
            var l = e.querySelector('#sh-login');
            if (l) { l.onclick = function() { sessionStorage.setItem(KEMBALI, 'keranjang/lihat/1'); drawer.tutup(); navigate('auth/login/1'); }; }
            var c = e.querySelector('#sh-co');
            if (c) {
                c.onclick = function() {
                    var alamat = e.querySelector('#sh-alamat').value.trim();
                    drawer.alamat = alamat;
                    if (alamat.length < 10) { info('Alamat pengiriman minimal 10 karakter'); return; }
                    c.disabled = true; c.textContent = 'Memproses...';
                    window.shopApi.checkout(keranjang.baca().map(function(i) { return { produk_id: i.produk_id, qty: i.qty }; }), alamat).then(function(j) {
                        drawer.alamat = '';
                        drawer.pesan = '<div class="shd-ok"><strong>Pesanan dibuat.</strong> Nomor: ' + esc((j.nomor || []).join(', ')) + '. Penjual akan memprosesnya. <a href="' + url('m_pesanan/m_pesanan/1') + '" data-kit="m_pesanan/m_pesanan/1">Lihat pesanan</a></div>';
                        keranjang.kosong();
                        if (/^toko\/lihat\//.test(rute())) { lihatToko(rute().split('/')[2].toLowerCase(), true); } else { segarDaftar(); }   // stok di katalog ikut segar
                    }).catch(function(er) {
                        info(er.message); c.disabled = false; c.textContent = 'Checkout';
                        if (er.kode === 401) { sessionStorage.setItem(KEMBALI, 'keranjang/lihat/1'); }
                    });
                };
            }
        }
    };

    // ---------- halaman ----------
    var isi = function(html, judul) {
        var c = document.getElementById('content');
        if (!c) { return; }
        c.innerHTML = '<div class="sh" data-shop="1">' + html + '</div>';
        if (judul) { document.title = judul + ' | ' + appInfo.nama; }
    };
    var sudahTampil = function() { var c = document.getElementById('content'); return !!(c && c.querySelector('[data-shop]')); };

    // ---------- katalog produk per toko (tanpa login; dibaca dari dataset tamu: toko dan produk Aktif) ----------
    var peta = {};                                      // id produk -> { p: produk, t: toko }, diisi saat render; dipakai tombol Tambah
    var kartuProduk = function(p, t, pemilik) {
        peta[p.id] = { p: p, t: t };
        return '<div class="sh-kartu">' + gbr(p) + '<div class="sh-isi"><h3>' + esc(p.nama) + '</h3><p>' + esc(p.deskripsi) + '</p>' +
            '<span class="sh-harga">' + rp(p.harga) + '</span><span class="sh-stok">' + (p.stok > 0 ? 'Stok ' + p.stok : 'Stok habis') + '</span>' +
            '<button type="button" class="sh-btn" data-tambah="' + p.id + '"' + (p.stok > 0 ? '' : ' disabled') + '>' + (p.stok > 0 ? 'Tambah ke keranjang' : 'Habis') + '</button>' +
            (pemilik ? '<button type="button" class="sh-btn abu kecil" data-foto="' + p.id + '">' + (p.foto ? 'Ganti gambar' : 'Unggah gambar') + '</button>' : '') + '</div></div>';
    };
    var daftarToko = function(cari) {
        var D = window.dataset || {}, q = String(cari || '').trim().toLowerCase();
        var toko = ((D.toko && D.toko.data) || []).filter(function(t) { return t.status === 'Aktif'; });
        var prod = ((D.produk && D.produk.data) || []).filter(function(x) { return x.status === 'Aktif'; });
        var h = '', ada = 0;
        toko.forEach(function(t) {
            var ps = prod.filter(function(x) { return String(x.toko_id) === String(t.id) && (!q || (x.nama + ' ' + (x.deskripsi || '')).toLowerCase().indexOf(q) >= 0); });
            if (!ps.length) { return; }
            ada++;
            h += '<section class="sh-toko"><div class="sh-bar"><div><h2>' + esc(t.nama) + '</h2><p class="sub">' + esc(t.deskripsi) + (t.kota ? ' &middot; ' + esc(t.kota) : '') + '</p></div>' +
                '<a class="sh-btn abu kecil" data-sh href="' + url('toko/lihat/' + encodeURIComponent(t.slug)) + '">Lihat toko</a></div>' +
                '<div class="sh-grid">' + ps.map(function(x) { return kartuProduk(x, t, false); }).join('') + '</div></section>';
        });
        return ada ? h : '<p>' + (q ? 'Tidak ada produk yang cocok.' : 'Belum ada produk yang ditampilkan.') + '</p>';
    };
    var katalogHtml = function(judul) {
        return '<' + judul + '>Katalog Produk</' + judul + '><p class="sub">Produk dari semua toko. Masuk hanya diperlukan saat checkout.</p>' +
            '<input id="sh-cari" type="search" placeholder="Cari produk..." aria-label="Cari produk"><div id="sh-daftar">' + daftarToko('') + '</div>';
    };
    var pasangCari = function() {
        var i = document.getElementById('sh-cari');
        if (i) { i.oninput = function() { document.getElementById('sh-daftar').innerHTML = daftarToko(i.value); }; }
    };
    var segarDaftar = function() {                      // stok ikut segar setelah checkout
        var dl = document.getElementById('sh-daftar'), i = document.getElementById('sh-cari');
        if (dl) { dl.innerHTML = daftarToko(i ? i.value : ''); }
    };

    // ---------- halaman ----------
    var katalog = function() { isi(katalogHtml('h1'), 'Katalog Produk'); pasangCari(); };

    var lihatToko = function(slug, senyap) {
        if (!senyap || !sudahTampil()) { isi('<p>Memuat toko...</p>'); }
        window.shopApi.tokoPublik(slug).then(function(j) {
            var t = j.data, ps = j.produk || [], a = akun();
            var pemilik = !!(a && (a.peran === 'admin' || a.id === t.pengguna_id));
            var h = '<div class="sh-bar"><div><h1>' + esc(t.nama) + '</h1><p class="sub">' + esc(t.deskripsi) + (t.kota ? ' &middot; ' + esc(t.kota) : '') + '</p></div>' +
                '<a class="sh-btn abu" data-sh href="' + url('toko/katalog/1') + '">Semua produk</a></div>';
            h += ps.length ? '<div class="sh-grid">' + ps.map(function(p) { return kartuProduk(p, t, pemilik); }).join('') + '</div>' : '<p>Toko ini belum punya produk aktif.</p>';
            isi(h, t.nama);
            document.querySelectorAll('[data-foto]').forEach(function(b) {
                b.onclick = function() {
                    if (!(window.ui && ui.pilihFoto)) { info('Pemilih gambar belum tersedia'); return; }
                    ui.pilihFoto(function(img) {
                        window.shopApi.fotoProduk(Number(b.getAttribute('data-foto')), img).then(function() { info('Gambar produk disimpan'); lihatToko(slug, true); }).catch(function(e) { info(e.message); });
                    }, 400);
                };
            });
        }).catch(function(e) {
            isi('<h1>Toko tidak tersedia</h1><p class="sub">' + esc(e.message) + '</p><a class="sh-btn" data-sh href="' + url('toko/katalog/1') + '">Lihat semua produk</a>', 'Toko tidak tersedia');
        });
    };

    // ---------- modul kit: router kit memanggil window[modul].controller[fungsi](param) ----------
    // (didaftarkan saat berkas dimuat, sebelum script.js membuka halaman)
    window.toko = { controller: {
        lihat: function(slug) { drawer.tutup(); window.scrollTo(0, 0); lihatToko(String(slug || '').toLowerCase()); },
        katalog: function() { drawer.tutup(); window.scrollTo(0, 0); katalog(); }
    } };
    window.keranjang = { controller: {
        lihat: function() { katalog(); drawer.buka(); }
    } };

    document.addEventListener('DOMContentLoaded', function() {
        var s = document.createElement('style'); s.textContent = gaya; document.head.appendChild(s);
        drawer.pasang();

        // tombol Tambah ke keranjang (katalog, beranda, halaman toko): satu penangan untuk semuanya
        document.addEventListener('click', function(ev) {
            var b = ev.target.closest && ev.target.closest('[data-tambah]');
            var e = b && peta[b.getAttribute('data-tambah')];
            if (e) { keranjang.tambah(e.p, e.t); drawer.buka(); }
        });

        // beranda kit: katalog produk semua toko ditambahkan di bawah landing (terlihat tamu)
        if (window.beranda && beranda.controller && beranda.controller.beranda) {
            var landing = beranda.controller.beranda;
            beranda.controller.beranda = function() {
                landing.apply(this, arguments);
                var c = document.getElementById('content');
                if (!c) { return; }
                var w = document.createElement('div'); w.className = 'sh'; w.id = 'sh-beranda';
                w.innerHTML = katalogHtml('h2'); c.appendChild(w); pasangCari();
            };
        }

        // kembali ke tempat belanja setelah login, tanpa memuat ulang lagi
        var kembali = sessionStorage.getItem(KEMBALI);
        if (kembali && masuk() && rute().indexOf('auth/') !== 0) { sessionStorage.removeItem(KEMBALI); history.replaceState(null, '', url(kembali)); }

        // tautan etalase (data-sh) dan tautan kit (data-kit) memakai navigate() kit: tanpa reload
        document.addEventListener('click', function(ev) {
            if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) { return; }
            var a = ev.target.closest && ev.target.closest('a[data-sh],a[data-kit]');
            if (!a) { return; }
            ev.preventDefault();
            drawer.tutup();
            navigate(a.getAttribute('data-kit') || a.getAttribute('href').replace(/^[^?]*\?/, ''));
        });
    });
})();
