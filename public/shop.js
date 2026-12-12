/* shop.js: penyesuaian kecil katalog bersama kit (katalog.js) untuk Donat Shop. Kit tidak diubah.
   Katalog, pencarian, chip per toko, kartu, keranjang, dan drawer = komponen kit (appKatalog di config.js).
   Di sini hanya yang khas toko online:
     - keranjang disimpan di localStorage (bertahan saat login);
     - checkout lewat server (shopApi.checkout): wajib login dan alamat pengiriman;
     - kartu memakai gambar produk (/api/foto/<kode>); pemilik toko bisa mengunggahnya;
     - rute lama: ?toko/lihat/<slug> (katalog terfilter toko), ?toko/katalog/1, ?keranjang/lihat/1 (katalog + drawer).
   Dimuat setelah api.js (butuh window.shopApi), sebelum script.js. Penyesuaian dipasang saat DOMContentLoaded,
   sesudah semua berkas kit dimuat dan sebelum router kit membuka halaman. */
(function() {
    var K = appInfo.prefix + '.', KUNCI = K + 'keranjang', KEMBALI = K + 'kembali';
    var masuk = function() { return !!(localStorage.getItem(K + 'token') && localStorage.getItem(K + 'auth_session')); };
    var gaya = '.card .sh-foto{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;display:block}' +
        '.sh-note{background:#fff7e6;border:1px solid #f3d9a4;border-radius:8px;padding:8px 10px;margin:10px 0;font-size:.9rem}';

    // rute lama di atas katalog kit
    window.toko = { controller: {
        lihat: function(slug) {
            var s = String(slug || '').toLowerCase(), t = ui.baris('toko').filter(function(x) { return String(x.slug).toLowerCase() === s && x.status === 'Aktif'; })[0];
            if (!t) { d.gebi('content').innerHTML = ui.panel(ui.head('Toko tidak tersedia', ''), '<p>Toko tidak ditemukan atau sudah tidak aktif.</p>' + ui.btn('Lihat semua produk', 'cart', "navigate('katalog/katalog/1')", true, 'Info'), menu.subnav()); return; }
            katalog.st.kat = t.id; katalog.controller.katalog();
        },
        katalog: function() { katalog.st.kat = 0; katalog.controller.katalog(); }
    } };
    window.keranjang = { controller: { lihat: function() { katalog.controller.katalog(); katalog.controller.keranjang(); } } };

    document.addEventListener('DOMContentLoaded', function() {
        var M = window.katalog, e = ui.esc;
        if (!M) { return; }
        var s = document.createElement('style'); s.textContent = gaya; document.head.appendChild(s);
        M.st.alamat = '';

        // ---- keranjang bertahan di localStorage ----
        try {
            M.st.cart = (JSON.parse(localStorage.getItem(KUNCI) || '[]') || []).filter(function(c) { return c && ui.rec('produk', c.id) && c.n > 0; });
        } catch (x) { M.st.cart = []; }
        var simpan = function() { try { localStorage.setItem(KUNCI, JSON.stringify(M.st.cart)); } catch (x) {} };
        var segar = M.controller.segar;
        M.controller.segar = function() { simpan(); segar.apply(this, arguments); };

        // ---- kartu: gambar produk, dan unggah gambar untuk pemilik toko ----
        var pemilik = function(r) {
            var a = window.auth && auth.akun && auth.akun(), t = a && ui.rec('toko', r.toko_id);
            return !!(a && (a.peran === 'admin' || (t && t.pengguna_id == a.id)));
        };
        var kartu = M.view.kartu;
        M.view.kartu = function(r) {
            var h = kartu.apply(this, arguments);
            if (r.foto) { h = h.replace(/<img data-src="[^"]*" alt="">/, '<img class="sh-foto" src="/api/foto/' + e(r.foto) + '" alt="" loading="lazy">'); }
            if (pemilik(r)) {
                h = h.slice(0, -18) + '<div><button type="button" class="button" onclick="event.stopPropagation();katalog.controller.foto(' + r.id + ')">' + (r.foto ? 'Ganti gambar' : 'Unggah gambar') + '</button></div>' + h.slice(-18);
            }
            return h;
        };
        M.controller.foto = function(id) {
            if (!ui.pilihFoto) { d.info('Pemilih gambar belum tersedia'); return; }
            ui.pilihFoto(function(img) {
                window.shopApi.fotoProduk(Number(id), img).then(function() { d.info('Gambar produk disimpan'); M.controller.draw(); }).catch(function(er) { d.info(er.message); });
            }, 400);
        };

        // ---- isi drawer: tanpa metode bayar kasir; alamat dan checkout (atau masuk) ----
        M.view.keranjang = function() {
            var rows = M.model.baris(), v = M.view, tok = function(x) { var t = ui.rec('toko', x.r.toko_id); return t ? t.nama : ''; };
            if (!rows.length) { return '<div id="kt-keranjang"><p>Keranjang kosong. Klik produk di katalog untuk menambahkannya.</p></div>'; }
            var tabel = ui.table([
                { t: 'Produk', v: function(x) { return e(x.r.nama) + '<br><small>' + e(tok(x)) + ' | ' + ui.uang(x.r.harga) + '</small>'; } },
                { t: 'Jumlah', v: function(x) { return '<div class="gButton">' + v.qbtn(x.id, -1, 'minus', 'Kurang') + '<b>' + x.n + '</b>' + v.qbtn(x.id, 1, 'plus', 'Tambah') + v.qbtn(x.id, 0, 'trush', 'Hapus') + '</div>'; } },
                { t: 'Subtotal', s: 'text-align:right', v: function(x) { return ui.uang(x.sub); } }
            ], rows);
            var bayar = masuk()
                ? '<label for="sh-alamat"><small>Alamat pengiriman (nama penerima, jalan, kota, kode pos)</small></label><textarea id="sh-alamat" class="input" rows="3" oninput="katalog.controller.alamat(this.value)">' + e(M.st.alamat) + '</textarea>' +
                  '<div class="aksi-bar">' + ui.btn('Checkout', 'check', 'katalog.controller.bayar()', true, 'Add') + ui.btn('Kosongkan', 'trush', 'katalog.controller.kosong()', true, 'Delete') + '</div>'
                : '<div class="sh-note">Masuk dulu untuk checkout agar pembeli dan alamat pengiriman terverifikasi. Isi keranjang tetap tersimpan.</div>' +
                  '<div class="aksi-bar">' + ui.btn('Masuk untuk checkout', 'person', 'katalog.controller.masuk()', true, 'Add') + ui.btn('Kosongkan', 'trush', 'katalog.controller.kosong()', true, 'Delete') + '</div>';
            return '<div id="kt-keranjang">' + tabel + '<h3>Total: ' + ui.uang(M.model.total()) + '</h3>' + bayar + '</div>';
        };
        M.controller.alamat = function(v) { M.st.alamat = v; };
        M.controller.masuk = function() { simpan(); sessionStorage.setItem(KEMBALI, 'keranjang/lihat/1'); d.closePanel(); navigate('auth/login/1'); };

        // ---- checkout: server menghitung harga dan stok, wajib login dan alamat ----
        M.controller.bayar = function() {
            var rows = M.model.baris(), alamat = String(M.st.alamat || '').trim();
            if (M.st.simpan) { return; }
            if (!rows.length) { d.info('Keranjang kosong'); return; }
            if (alamat.length < 10) { d.info('Alamat pengiriman minimal 10 karakter'); return; }
            M.st.simpan = true;
            window.shopApi.checkout(rows.map(function(x) { return { produk_id: x.id, qty: x.n }; }), alamat).then(function(j) {
                M.st.cart = []; M.st.alamat = ''; M.st.simpan = false; simpan(); M.controller.draw();
                d.sidePanel('Pesanan dibuat', '<div id="kt-sukses">' + ui.detail([['Nomor', e((j.nomor || []).join(', '))]]) + '<p>Penjual akan memprosesnya.</p>' +
                    '<div class="aksi-bar">' + ui.btn('Lihat pesanan', 'cart', "d.closePanel();navigate('m_pesanan/m_pesanan/1')", true, 'Info') + '</div></div>');
                ui.gambar();
            }).catch(function(er) {
                M.st.simpan = false; d.info(er.message);
                if (er.kode === 401) { simpan(); sessionStorage.setItem(KEMBALI, 'keranjang/lihat/1'); }
            });
        };

        // kembali ke keranjang setelah login
        var kembali = sessionStorage.getItem(KEMBALI);
        if (kembali && masuk() && (window.location.search || '').indexOf('?auth/') !== 0) { sessionStorage.removeItem(KEMBALI); history.replaceState(null, '', window.location.pathname + '?' + kembali); }
    });
})();
