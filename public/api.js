/* api.js: menghubungkan kit DonatJS ke Worker + D1 (/api), untuk donatjs-shop. Kit tidak diubah.
   Data dimuat sekali saat halaman dibuka, dimuat ulang setelah setiap perubahan; tidak disimpan di localStorage. */
var dataset = {};
(function() {
    var K = appInfo.prefix + '.';
    var simpan = function(k, v) { if (v === null) { localStorage.removeItem(K + k); } else { localStorage.setItem(K + k, v); } };
    var token = function() { return localStorage.getItem(K + 'token'); };
    var hasil = function(status, teks) {
        var j; try { j = JSON.parse(teks); } catch (x) { j = { status: false, msg: 'Server tidak dapat dihubungi' }; }
        if (status !== 200 || !j.status) { var e = new Error(j.msg || 'Permintaan gagal'); e.kode = status; throw e; }
        return j;
    };
    var post = function(body) {
        var h = { 'Content-Type': 'application/json' };
        if (token()) { h.Authorization = 'Bearer ' + token(); }
        return fetch('/api', { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function(r) { return r.text().then(function(t) { return hasil(r.status, t); }); });
    };
    var pasang = function(j) {
        dataset = j.dataset;
        simpan('auth_session', j.user ? JSON.stringify({ email: String(j.user.email).toLowerCase(), name: j.user.nama, at: Date.now() }) : null);
        if (!j.user) { simpan('token', null); }
    };
    var muat = function() { return post({ mod: 'boot' }).then(pasang); };
    var gagal = function(e) { d.info(e.message); if (e.kode === 401) { keluar(); } };
    var ke = function(rute) { window.location.href = window.location.pathname + '?' + rute; };
    var keluar = function() {
        var selesai = function() { simpan('token', null); simpan('auth_session', null); ke('beranda/beranda/1'); };
        post({ mod: 'logout' }).then(selesai, selesai);
    };

    // muatan awal sinkron: skrip berikutnya (auth.js, menu.js) langsung memakai dataset
    var awal = function() {
        var x = new XMLHttpRequest();
        x.open('POST', '/api', false);
        x.setRequestHeader('Content-Type', 'application/json');
        if (token()) { x.setRequestHeader('Authorization', 'Bearer ' + token()); }
        x.send(JSON.stringify({ mod: 'boot' }));
        pasang(hasil(x.status, x.responseText));
    };
    try {
        try { awal(); } catch (e) { if (e.kode !== 401) { throw e; } simpan('token', null); simpan('auth_session', null); awal(); }
    } catch (e) {
        document.getElementById('content').textContent = 'Data gagal dimuat: ' + e.message;
        throw e;
    }

    // satu pintu data DonatJS: baca dari dataset, tulis ke server
    d.service.loaded = true;
    d.service.req = function(p, cb) {
        var tb = p.mod === 'table' ? p.nama : p.t;
        var balas = function() { var t = dataset[tb] || { data: [] }; cb(JSON.stringify({ status: true, tb: tb, tipe: t.tipe, data: t.data })); };
        if (!/^(create|update|delete)$/.test(p.mod)) { setTimeout(balas, 0); return; }
        var ids = p.mod === 'delete' ? String(p.id).split(',') : [p.id];
        ids.reduce(function(antre, id) { return antre.then(function() { return post({ t: tb, mod: p.mod, id: id, data: p.data }); }); }, Promise.resolve())
            .then(muat).then(balas).catch(function(e) { gagal(e); muat(); });
    };

    // ganti bagian yang semula hanya jalan di peramban (terpasang sebelum script.js membuka halaman)
    document.addEventListener('DOMContentLoaded', function() {
        var nilai = function(id) { return d.gebi(id).value; };

        auth.login = function(ev) {
            ev.preventDefault();
            if (!auth.checkCap()) { return false; }
            post({ mod: 'login', data: { email: nilai('au-email').trim(), password: nilai('au-pw') } })
                .then(function(j) { simpan('token', j.token); ke(auth.rute.setelah); })
                .catch(function(e) { auth.msg(e.message); auth.refreshCap(); });
            return false;
        };
        auth.logout = keluar;
        auth.register = function(ev) {
            ev.preventDefault();
            var o = { nama: nilai('au-name').trim(), email: nilai('au-email').trim(), password: nilai('au-pw') };
            if (!auth.cekPw(o.password, nilai('au-pw2')) || !auth.checkCap()) { return false; }
            post({ mod: 'register', data: o })
                .then(function() { auth.flash = 'Akun berhasil dibuat. Silakan masuk.'; navigate('auth/login/1'); })
                .catch(function(e) { auth.msg(e.message); auth.refreshCap(); });
            return false;
        };
        auth.forgot = function(ev) { ev.preventDefault(); auth.msg('Untuk mengganti kata sandi, hubungi admin.', 'ok'); return false; };

        // aksi toko untuk halaman etalase (shop.js): semua dihitung dan diperiksa di server
        var lalu = function(body) { return post(body).then(function(j) { return muat().then(function() { return j; }); }); };
        window.shopApi = {
            checkout: function(items, alamat) { return lalu({ mod: 'checkout', data: { items: items, alamat: alamat } }); },
            status: function(id, status, resi) { return lalu({ mod: 'status', data: { id: id, status: status, resi: resi || '' } }); },
            bukaToko: function(data) { return lalu({ mod: 'buka_toko', data: data }); },
            kasirJual: function(tokoId, items, bayar, nama) { return lalu({ mod: 'kasir_jual', data: { toko_id: tokoId, items: items, bayar: bayar, nama: nama || '' } }); },
            tambahStaf: function(tokoId, email, peran) { return lalu({ mod: 'tambah_staf', data: { toko_id: tokoId, email: email, peran: peran } }); },
            hapusStaf: function(id) { return lalu({ mod: 'hapus_staf', data: { id: id } }); },
            fotoProduk: function(id, gambar) { return lalu({ mod: 'foto_produk', data: { id: id, gambar: gambar } }); },
            tokoPublik: function(slug) { return post({ mod: 'toko_publik', data: { slug: slug } }); },
            sandi: function(id, password, lama) { return post({ mod: 'password', id: id, data: { password: password, lama: lama || '' } }); }
        };
        // foto profil: pemilihan dan pengecilan memakai ui.pilihFoto milik kit; hanya tempat simpannya yang diganti, dari localStorage ke D1.
        // pengguna.foto berisi kode, gambarnya di /api/foto/<kode>; server menolak berkas di atas 100 KB.
        var alamatFoto = function(r) { return r && r.foto ? '/api/foto/' + r.foto : ''; };
        if (window.beranda) {
            var ubahFoto = function(gambar, pesan) {
                post({ mod: 'foto_simpan', data: { gambar: gambar } }).then(muat).then(function() { d.info(pesan); beranda.view.profil(); }).catch(gagal);
            };
            beranda.model.foto = function() { return alamatFoto(window.auth && auth.akun()); };      // dibaca chip kepala halaman, kartu profil, dan kelengkapan profil
            beranda.controller.foto = function() { ui.pilihFoto(function(img) { ubahFoto(img, 'Foto profil diganti'); }, 256); };
            beranda.controller.hapusFoto = function() { ubahFoto('', 'Foto profil dihapus, memakai inisial'); };
        }
        // profil publik (?auth/publik/<slug>): foto pemilik menggantikan logo pada kartu auth.shell bila ada
        if (window.auth && window.profilPublik) {
            var fotoPublik = '', publik = auth.controller.publik, shell = auth.shell;
            auth.controller.publik = function(slug) {
                var P = profilPublik, A = appAkses, s = String(slug || '').toLowerCase();
                fotoPublik = alamatFoto(ui.baris(A.tb).filter(function(r) { return String(r[P.slug]).toLowerCase() === s && r[P.status] === P.terbuka; })[0]);
                try { publik(slug); } finally { fotoPublik = ''; }
            };
            auth.shell = function() {
                shell.apply(auth, arguments);
                var im = fotoPublik && document.querySelector('.au-logo img');
                if (im) { im.removeAttribute('data-src'); im.width = im.height = 72; im.style.cssText = 'border-radius:50%;object-fit:cover'; im.src = fotoPublik; }
            };
        }
    });
})();
