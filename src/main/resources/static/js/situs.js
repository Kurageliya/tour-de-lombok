// Dipakai semua halaman: titik berangkat, jarak di papan, rencana, pesan WhatsApp.
(function () {
    const KUNCI_ASAL = 'tdl-asal', KUNCI_RENCANA = 'tdl-rencana';
    const NAMA = { bandara: 'Bandara Lombok', mataram: 'Mataram', senggigi: 'Senggigi', kuta: 'Kuta Mandalika', bangsal: 'Pelabuhan Bangsal', lembar: 'Pelabuhan Lembar' };
    // Posisi titik di peta 1600 x 1393, untuk arah panah di papan.
    const TITIK = { bandara: [795, 972], lembar: [460, 926], bangsal: [503, 366], kuta: [815, 1202], aan: [865, 1226], selong: [603, 1160], mawun: [721, 1211], rinjani: [1205, 295], sembalun: [1220, 318], pink: [1291, 1143], senaru: [1001, 215], benang: [903, 604], sade: [821, 1109], sukarara: [710, 867], tawun: [365, 936], mataram: [508, 661], narmada: [676, 701], senggigi: [412, 535] };

    const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
    const ambil = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

    const el = document.getElementById('matriks');
    const matriks = el ? JSON.parse(el.textContent) : {};
    const jarak = (a, b) => a === b ? [0, 0] : matriks[a + '|' + b] || matriks[b + '|' + a] || [0, 0];
    const lama = m => m < 60 ? m + ' menit' : Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + m % 60 + ' menit' : '');

    const situs = window.situs = {
        NAMA, TITIK, jarak, lama,
        get asal() { const a = ambil(KUNCI_ASAL, 'bandara'); return NAMA[a] ? a : 'bandara'; },
        set asal(v) { simpan(KUNCI_ASAL, v); tampilAsal(true); document.dispatchEvent(new CustomEvent('asal', { detail: v })); },
        get rencana() { return ambil(KUNCI_RENCANA, []); },
        set rencana(v) { simpan(KUNCI_RENCANA, v); tampilJumlah(true); document.dispatchEvent(new CustomEvent('rencana', { detail: v })); },
        wa(pesan) { window.open(document.body.dataset.wa + '?text=' + encodeURIComponent(pesan), '_blank', 'noopener'); },
    };

    // Panah papan menunjuk ke arah tempatnya dilihat dari titik berangkat.
    function putarPanah(wadah, tujuan) {
        const a = TITIK[situs.asal], b = TITIK[tujuan], p = wadah.querySelector('.plat-panah');
        if (!a || !b || !p) return;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const sudut = dx || dy ? Math.round(Math.atan2(dx, -dy) * 180 / Math.PI / 45) * 45 : 0;
        p.style.setProperty('--putar', sudut + 'deg');
    }

    function hitungKe(node, akhir) {
        const awal = +node.textContent || 0;
        if (awal === akhir || matchMedia('(prefers-reduced-motion: reduce)').matches) { node.textContent = akhir; return; }
        const t0 = performance.now(), lamaMs = 450;
        (function maju(t) {
            const k = Math.min(1, (t - t0) / lamaMs);
            node.textContent = Math.round(awal + (akhir - awal) * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(maju);
        })(t0);
    }

    // Odometer untuk angka di papan beranda ([data-km][data-odo]). Angka asli tetap di <b data-km>
    // (dibaca pembaca layar sekali, dan tampil kalau tanpa JS); digit yang bergulir hanya hiasan.
    // Tiap kolom berisi pita 0-9 tiga kali; posisi diam di putaran tengah (10 + digit), supaya kolom
    // selalu bisa bergulir searah perubahan angka (naik = pita naik), lalu diam-diam kembali ke tengah.
    const ODO_GULIR = 700, ODO_MASUK = 800, ODO_SUSUL = 60;
    const sisa10 = x => (x % 10 + 10) % 10;

    function buatOdo(node, lebar) {
        const odo = document.createElement('span');
        odo.className = 'odo';
        odo.setAttribute('aria-hidden', 'true');
        const kol = [];
        for (let i = 0; i < lebar; i++) {
            const k = document.createElement('span'), pita = document.createElement('span');
            k.className = 'odo-kol';
            pita.className = 'odo-pita';
            pita.innerHTML = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>'.repeat(3);
            k.append(pita);
            odo.append(k);
            kol.push({ el: k, pita, idx: 10, diam: 10 });
        }
        node.classList.add('odo-asli');
        node.after(odo);
        return { kol, nilai: null, jeda: 0 };
    }

    const geserPita = k => { k.pita.style.transform = 'translateY(' + (-k.idx / 30 * 100) + '%)'; };

    // Kolom yang berhenti di putaran atas/bawah dipindah ke putaran tengah tanpa transisi (tampilannya sama).
    function diamkan(o) {
        clearTimeout(o.jeda);
        o.kol.forEach(k => {
            if (k.idx === k.diam) return;
            k.pita.style.transition = 'none';
            k.idx = k.diam;
            geserPita(k);
            void k.pita.offsetWidth;
            k.pita.style.transition = '';
        });
    }

    function gulirKe(node, akhir, gerak) {
        node.textContent = akhir;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const titik = node.closest('[data-titik]')?.dataset.titik;
        // Lebar tetap = digit terpanjang dari semua titik berangkat, supaya kolom tidak bertambah atau hilang.
        const lebar = Math.max(String(akhir).length, ...Object.keys(NAMA).map(a => String(jarak(a, titik)[0]).length));
        let o = node.odo;
        if (!o || o.kol.length < lebar) {
            if (o) { node.nextElementSibling.remove(); }
            o = node.odo = buatOdo(node, lebar);
            gerak = false;
        }
        const sebelum = o.nilai, naik = sebelum === null || akhir >= sebelum;
        const baru = String(akhir).padStart(o.kol.length, ' '), dulu = sebelum === null ? null : String(sebelum).padStart(o.kol.length, ' ');
        diamkan(o);

        // Saat pembuka: mulai bersama baris papannya (animasi CSS hv-baris), dari angka 0.
        let masuk = null;
        if (sebelum === null) {
            const a = node.closest('li')?.getAnimations?.().find(x => x.animationName === 'hv-baris');
            if (a && a.currentTime !== null) {
                const tunda = a.effect.getTiming().delay + ODO_SUSUL - a.currentTime;
                if (tunda + ODO_MASUK > 0) masuk = tunda;
            }
        }

        o.kol.forEach((k, i) => {
            const c = baru[i], ada = c !== ' ', d = ada ? +c : 0;
            k.el.classList.toggle('kosong', !ada);
            k.pita.classList.remove('masuk');
            if (gerak && dulu !== null) {
                const d0 = dulu[i] === ' ' ? 0 : +dulu[i];
                k.idx = 10 + d0 + (naik ? sisa10(d - d0) : -sisa10(d0 - d));
            } else {
                k.idx = 10 + d;
                if (masuk !== null && ada) {
                    // Kolom satuan berputar satu putaran penuh lebih dulu, seperti odometer sungguhan.
                    k.pita.style.setProperty('--odo-dari', (-(i === o.kol.length - 1 ? 0 : 10) / 30 * 100) + '%');
                    k.pita.style.animationDelay = masuk + 'ms';
                    k.pita.classList.add('masuk');
                }
                if (!gerak) k.pita.style.transition = 'none';
            }
            k.diam = 10 + d;
            geserPita(k);
            if (!gerak) { void k.pita.offsetWidth; k.pita.style.transition = ''; }
        });
        o.nilai = akhir;
        if (gerak) o.jeda = setTimeout(() => diamkan(o), ODO_GULIR + 50);
    }

    function tampilAsal(gerak) {
        const a = situs.asal;
        document.querySelectorAll('select[data-asal]').forEach(s => { s.value = a; });
        document.querySelectorAll('[data-nama-asal]').forEach(n => { n.textContent = NAMA[a]; });
        document.querySelectorAll('[data-titik]').forEach(n => {
            const t = n.dataset.titik;
            if (!TITIK[t]) return;
            putarPanah(n, t);
            const [km, mnt] = jarak(a, t);
            const k = n.querySelector('[data-km]'), l = n.querySelector('[data-lama]');
            if (k && (km || a === t)) {
                if (k.hasAttribute('data-odo')) gulirKe(k, km, gerak);
                else if (gerak) hitungKe(k, km);
                else k.textContent = km;
            }
            if (l && (mnt || a === t)) l.textContent = lama(mnt);
        });
    }

    function tampilJumlah(gerak) {
        document.querySelectorAll('[data-jumlah-rencana]').forEach(b => {
            b.textContent = situs.rencana.length;
            if (gerak) { b.classList.remove('lompat'); void b.offsetWidth; b.classList.add('lompat'); }
        });
        document.querySelectorAll('[data-tambah]').forEach(t => {
            const ada = situs.rencana.includes(t.dataset.tambah);
            if (t.classList.contains('kartu-tambah')) {
                // Tombol kecil di kartu beranda: teks pendek, nama tempatnya untuk pembaca layar.
                t.textContent = ada ? 'Ada di rencanaku' : '+ Rencanaku';
                t.classList.toggle('ada', ada);
                t.setAttribute('aria-label', (ada ? 'Sudah di rencanaku, lihat: ' : 'Masukkan ke rencanaku: ') + t.dataset.nama);
            } else {
                t.textContent = ada ? 'Sudah di rencanaku, lihat' : 'Masukkan ke rencanaku';
            }
        });
    }

    document.querySelectorAll('select[data-asal]').forEach(s => s.addEventListener('change', () => { situs.asal = s.value; }));

    document.querySelectorAll('[data-tambah]').forEach(t => t.addEventListener('click', () => {
        const slug = t.dataset.tambah, r = situs.rencana;
        if (r.includes(slug)) location.href = document.body.dataset.dasar + '#rencana';
        else situs.rencana = [...r, slug];
    }));

    // Beranda: baris atas transparan di atas foto. Di layar lebar, begitu foto hampir lewat, baris atas
    // berganti jadi baris pasir yang menempel (seperti di halaman lain). Di HP sudah ada bar bawah, jadi tidak.
    const atas = document.querySelector('.atas-foto'), hero = document.querySelector('.hv');
    if (atas && hero) {
        const lebar = matchMedia('(min-width: 901px)');
        let jalan = false;
        const cek = () => {
            jalan = false;
            const sudah = atas.classList.contains('atas-tetap');
            // Muncul setelah foto hampir lewat; saat menggulir balik tetap menempel sampai dekat puncak halaman.
            const tetap = lebar.matches && scrollY > (sudah ? 80 : hero.offsetHeight - 140);
            if (tetap === sudah) return;
            atas.classList.toggle('atas-tetap', tetap);
            atas.classList.toggle('atas-foto', !tetap);
        };
        addEventListener('scroll', () => { if (!jalan) { jalan = true; requestAnimationFrame(cek); } }, { passive: true });
        lebar.addEventListener('change', cek);
        cek();
    }

    // Foto kartu yang masih tersembunyi dimuat begitu kartunya mendekat, supaya tidak abu-abu saat ganti jenis.
    const kotakKartu = document.querySelector('.kartu-kotak');
    if (kotakKartu && 'IntersectionObserver' in window) new IntersectionObserver((m, o) => {
        if (!m[0].isIntersecting) return;
        o.disconnect();
        document.querySelectorAll('.kartu[hidden] img').forEach(i => { i.loading = 'eager'; });
    }, { rootMargin: '300px' }).observe(kotakKartu);

    // Tombol jenis (beranda dan halaman wisata). Tombol pertama = kartu "unggulan" (di beranda sembilan pilihan,
    // di halaman wisata semuanya); jenis lain = semua tempat jenis itu. Wilayah yang kosong ikut disembunyikan.
    const tombolJenis = document.querySelectorAll('[data-jenis-pilih]');
    tombolJenis.forEach(t => t.addEventListener('click', () => {
        if (t.getAttribute('aria-pressed') === 'true') return;
        const jenis = t.dataset.jenisPilih;
        const kartu = [...document.querySelectorAll('.kartu')];
        const ubah = () => {
            tombolJenis.forEach(x => x.setAttribute('aria-pressed', x === t));
            kartu.forEach(k => { k.hidden = jenis ? k.dataset.jenis !== jenis : !k.classList.contains('unggulan'); });
            document.querySelectorAll('.wilayah').forEach(w => { w.hidden = !w.querySelector('.kartu:not([hidden])'); });
            document.querySelectorAll('.kartu-kotak').forEach(k => { k.scrollLeft = 0; });
        };
        if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { ubah(); return; }
        // Nama transisi hanya selama ganti jenis, supaya tidak ikut transisi antarhalaman.
        kartu.forEach(k => { k.style.viewTransitionName = 'kartu-' + k.dataset.slug; });
        document.startViewTransition(ubah).finished.finally(() => kartu.forEach(k => { k.style.viewTransitionName = ''; }));
    }));

    // Formulir kontak menjadi pesan WhatsApp. Pesannya juga tampil langsung di pratinjau selagi diisi.
    const kontak = document.querySelector('[data-kontak]');
    if (kontak) {
        const pesanKontak = () => {
            const f = new FormData(kontak), n = document.body.dataset.nama, isi = k => (f.get(k) || '').trim();
            const baris = ['Halo ' + n + (isi('nama') ? ', saya ' + isi('nama') : '') + '.'];
            if (isi('soal')) baris.push('Soal: ' + isi('soal'));
            if (isi('tanggal')) baris.push('Tanggal: ' + tanggalIndo(isi('tanggal')));
            if (isi('orang')) baris.push('Jumlah orang: ' + isi('orang'));
            if (isi('jemput')) baris.push('Dijemput di: ' + isi('jemput'));
            if (isi('pesan')) baris.push('', isi('pesan'));
            return baris.join('\n');
        };
        const pratinjau = document.querySelector('[data-pratinjau]');
        const tampilPratinjau = () => { if (pratinjau) pratinjau.textContent = pesanKontak(); };
        kontak.addEventListener('input', tampilPratinjau);
        kontak.addEventListener('change', tampilPratinjau);
        tampilPratinjau();
        kontak.addEventListener('submit', e => { e.preventDefault(); situs.wa(pesanKontak()); });
    }

    function tanggalIndo(iso) {
        return new Date(iso + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    situs.tanggalIndo = tanggalIndo;
    document.querySelectorAll('input[type="date"]').forEach(i => { i.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); });

    // Kalender: mobil parkir di bulan sekarang
    const kal = document.querySelector('[data-kalender]');
    if (kal) {
        const bulan = new Date().getMonth();
        kal.querySelector('.kal-bulan').children[bulan].classList.add('kini');
        new IntersectionObserver((m, o) => {
            if (!m[0].isIntersecting) return;
            o.disconnect();
            const w = kal.querySelector('.kal-jalan').clientWidth;
            kal.querySelector('.kal-mobil').style.setProperty('--mobil-x', (w * (bulan + .5) / 12 - 20) + 'px');
        }, { threshold: .4 }).observe(kal.querySelector('.kal-jalan'));
    }

    // Foto di daftar berubah jadi foto sampul saat pindah halaman (View Transitions, kalau didukung).
    const slugDari = url => { const m = url && new URL(url).pathname.match(/\/wisata\/([^/]+)\/?$/); return m && m[1]; };
    const fotoPetak = slug => { const p = slug && document.querySelector('.petak[data-slug="' + CSS.escape(slug) + '"] .petak-foto img'); return p; };
    const namai = img => { if (img) { img.style.viewTransitionName = 'foto'; setTimeout(() => { img.style.viewTransitionName = ''; }, 900); } };
    addEventListener('pageswap', e => {
        if (!e.viewTransition || !e.activation) return;
        const ke = slugDari(e.activation.entry.url);
        if (ke && fotoPetak(ke)) namai(fotoPetak(ke));
        else if (slugDari(location.href)) namai(document.querySelector('.sampul img'));
    });
    addEventListener('pagereveal', e => {
        if (!e.viewTransition || !window.navigation || !navigation.activation || !navigation.activation.from) return;
        const dari = slugDari(navigation.activation.from.url), sini = slugDari(location.href);
        if (sini) namai(document.querySelector('.sampul img'));
        else if (dari) namai(fotoPetak(dari));
    });

    tampilAsal(false);
    tampilJumlah(false);
})();
