// Peta: rute jalan sungguhan, mobil yang menyetir, kapal untuk Gili.
// Tidak pakai pustaka. Garis jalan dipotong per bingkai, jadi ringan di HP.
const situs = window.situs;
const dasar = document.body.dataset.dasar;
const SVG = 'http://www.w3.org/2000/svg';
const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PELABUHAN = { gilit: 'bangsal', meno: 'bangsal', giliair: 'bangsal', nanggu: 'tawun' };
const LABEL = {
    bandara: 'Bandara', lembar: 'Lembar', bangsal: 'Bangsal', kuta: 'Kuta', aan: 'Tanjung Aan', selong: 'Selong Belanak', mawun: 'Mawun',
    rinjani: 'Rinjani', sembalun: 'Sembalun', pink: 'Pantai Pink', senaru: 'Senaru', benang: 'Benang Kelambu', sade: 'Sade', sukarara: 'Sukarara',
    tawun: 'Tawun', mataram: 'Mataram', narmada: 'Narmada', senggigi: 'Senggigi', gilit: 'Trawangan', meno: 'Meno', giliair: 'Gili Air', nanggu: 'Gili Nanggu',
};
// Sisi tulisan tiap titik, supaya tidak bertumpuk di peta.
const SISI = {
    gilit: 'kiri', meno: 'atas', giliair: 'bawah', nanggu: 'atas', senggigi: 'kiri', mataram: 'kiri', selong: 'kiri', mawun: 'kiri',
    kuta: 'bawah', rinjani: 'kiri', lembar: 'kiri', tawun: 'bawah', bangsal: 'kanan', sukarara: 'kanan',
};

const bikin = (nama, atr = {}, induk) => {
    const n = document.createElementNS(SVG, nama);
    for (const k in atr) n.setAttribute(k, atr[k]);
    if (induk) induk.append(n);
    return n;
};

let dataRute;
const muat = () => dataRute ??= fetch(dasar + 'peta/rute.json').then(r => r.json()).then(d => {
    for (const k in d.rute) d.rute[k].p = d.rute[k].p.split(' ').map(s => s.split(',').map(Number));
    return d;
});

function ruas(d, a, b) {
    const darat = t => PELABUHAN[t] || t;
    const hasil = [];
    const laut = (x, y) => {
        const [p, q] = [d.titik[x], d.titik[y]];
        // sedikit melengkung biar seperti jalur kapal, bukan garis penggaris
        const mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) * .16, my = (p[1] + q[1]) / 2 - (q[0] - p[0]) * .16;
        const pts = [];
        for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * mx + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * my + t * t * q[1]]); }
        hasil.push({ jenis: 'laut', pts });
    };
    if (a === b) return hasil;
    if (PELABUHAN[a] && PELABUHAN[a] === PELABUHAN[b]) { laut(a, b); return hasil; }
    if (PELABUHAN[a]) laut(a, darat(a));
    const x = darat(a), y = darat(b);
    if (x !== y) {
        const maju = d.rute[x + '|' + y], balik = d.rute[y + '|' + x];
        if (maju) hasil.push({ jenis: 'darat', pts: maju.p });
        else if (balik) hasil.push({ jenis: 'darat', pts: [...balik.p].reverse() });
    }
    if (PELABUHAN[b]) laut(darat(b), b);
    return hasil;
}

const panjangkan = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return l; };
const teksD = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');

class Peta {
    constructor(el, d) {
        this.el = el; this.d = d; this.dalam = el.querySelector('.peta-dalam'); this.svg = el.querySelector('.peta-rute');
        this.gJalan = bikin('g', {}, this.svg); this.gHenti = bikin('g', {}, this.svg);
        this.atas = bikin('svg', { class: 'peta-kendaraan', viewBox: '0 0 1600 1393', 'aria-hidden': 'true' }); this.dalam.append(this.atas);
        this.mobil = this.gambarMobil(); this.kapal = this.gambarKapal();
        this.segmen = []; this.posisi = 0; this.skala = 1; this.nomor = 0;
        el.querySelectorAll('.pin').forEach(p => this.taruhPin(p));
    }

    taruhPin(p) {
        const [x, y] = this.d.titik[p.dataset.pin] || [0, 0];
        p.style.setProperty('--x', x / 16 + '%'); p.style.setProperty('--y', y / 13.93 + '%');
        p.dataset.sisi = SISI[p.dataset.pin] || 'kanan';
        if (p.dataset.pin === 'kuta' && p.textContent.startsWith('Kuta')) p.textContent = 'Kuta';
        if (!p.querySelector('.pin-teks')) { const s = document.createElement('span'); s.className = 'pin-teks'; s.textContent = p.textContent; p.textContent = ''; p.append(s); }
    }

    pinBaru(titik, teks, kelas) {
        const p = document.createElement('span');
        p.className = 'pin ' + (kelas || ''); p.dataset.pin = titik; p.textContent = teks;
        this.dalam.append(p); this.taruhPin(p);
        return p;
    }

    gambarMobil() {
        const g = bikin('g', { class: 'mobil', visibility: 'hidden' }, this.atas);
        bikin('rect', { x: -25, y: -13, width: 50, height: 26, rx: 8, fill: '#fff', stroke: '#2b2d2f', 'stroke-width': 3 }, g);
        bikin('path', { d: 'M6-9.500 13-8v16L6 9.500zM-19-8.500l5 1v15l-5 1zM-10-11H3l1 2h-14zM-10 11H3l1-2h-14z', fill: '#2b2d2f' }, g);
        bikin('path', { d: 'M22-10v5M22 5v5', stroke: '#ffc20e', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
        bikin('path', { d: 'M9-13l2-4M9 13l2 4', stroke: '#2b2d2f', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
        return g;
    }

    gambarKapal() {
        const g = bikin('g', { class: 'kapal', visibility: 'hidden' }, this.atas);
        bikin('path', { d: 'M-12-17v34M8-17v34', stroke: '#2b2d2f', 'stroke-width': 2.4 }, g);
        bikin('path', { d: 'M-22-18H16M-22 18H16', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, g);
        bikin('path', { d: 'M-26-6C-10-10 12-9 30 0 12 9-10 10-26 6z', fill: '#c5202c', stroke: '#fff', 'stroke-width': 2.5 }, g);
        bikin('rect', { x: -15, y: -5, width: 22, height: 10, rx: 2, fill: '#fff' }, g);
        return g;
    }

    /** titik = urutan titik; gerak = animasikan ruas yang baru saja berubah. */
    rute(titik, gerak) {
        const lama = this.segmen, baru = [], henti = [];
        let total = 0;
        titik.forEach((t, i) => {
            if (i) for (const r of ruas(this.d, titik[i - 1], t)) {
                const l = panjangkan(r.pts), kunci = r.jenis + teksD(r.pts);
                baru.push({ ...r, l, kunci, mulai: total, akhir: total += l[l.length - 1] });
            }
            henti.push(total);
        });
        let sama = 0;
        while (sama < baru.length && sama < lama.length && baru[sama].kunci === lama[sama].kunci) sama++;
        lama.slice(sama).forEach(s => s.g.remove());
        baru.forEach((s, i) => { if (i < sama) { s.g = lama[i].g; s.jalur = lama[i].jalur; } else this.buatJalur(s); });
        // tepi putih semua ruas harus di bawah aspal ruas lain
        this.segmen = baru; this.total = total; this.henti = henti;
        this.gHenti.replaceChildren();
        titik.forEach(t => { const [x, y] = this.d.titik[t]; bikin('circle', { cx: x, cy: y, r: 9 / Math.sqrt(this.skala), class: 'titik-henti' }, this.gHenti); });
        const dari = Math.min(baru[sama - 1]?.akhir ?? 0, total);
        this.nomor++;
        if (!baru.length) { this.taruh(0); this.mobil.setAttribute('visibility', 'hidden'); this.kapal.setAttribute('visibility', 'hidden'); return; }
        if (gerak && !diam && sama < baru.length) this.jalan(dari, total, true);
        else { baru.forEach(s => this.potong(s, Infinity)); this.taruh(gerak === null ? 0 : total); }
    }

    buatJalur(s) {
        s.g = bikin('g', {}, this.gJalan);
        s.jalur = s.jenis === 'darat'
            ? [bikin('path', { class: 'tepi' }, s.g), bikin('path', { class: 'aspal' }, s.g), bikin('path', { class: 'marka-jalan' }, s.g)]
            : [bikin('path', { class: 'layar' }, s.g)];
    }

    /** Gambar ruas hanya sampai jarak tertentu dari awalnya. */
    potong(s, sampai) {
        let pts = s.pts;
        if (sampai <= 0) pts = null;
        else if (sampai < s.akhir - s.mulai) {
            let i = 1; while (s.l[i] < sampai) i++;
            const k = (sampai - s.l[i - 1]) / (s.l[i] - s.l[i - 1] || 1), a = s.pts[i - 1], b = s.pts[i];
            pts = [...s.pts.slice(0, i), [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]];
        }
        const d = pts ? teksD(pts) : '';
        s.jalur.forEach(j => j.setAttribute('d', d));
    }

    /** Taruh mobil atau kapal di jarak tertentu sepanjang rute. */
    taruh(jarak) {
        this.posisi = jarak;
        const s = this.segmen.find(x => jarak <= x.akhir + .01) || this.segmen.at(-1);
        if (!s) return;
        const r = Math.max(0, Math.min(jarak - s.mulai, s.akhir - s.mulai));
        let i = 1; while (i < s.l.length - 1 && s.l[i] < r) i++;
        const a = s.pts[i - 1], b = s.pts[i], k = (r - s.l[i - 1]) / (s.l[i] - s.l[i - 1] || 1);
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        const tuju = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI * 1;
        // putar halus, jangan patah di tiap belokan
        let beda = ((tuju + (this.mundur ? 180 : 0)) - (this.sudut ?? tuju) + 540) % 360 - 180;
        this.sudut = (this.sudut ?? tuju) + beda * (this.bergerak ? .28 : 1);
        const u = (innerWidth < 900 ? 1.7 : 1.3) / this.skala;
        const pakai = s.jenis === 'darat' ? this.mobil : this.kapal, lain = pakai === this.mobil ? this.kapal : this.mobil;
        pakai.setAttribute('visibility', 'visible'); lain.setAttribute('visibility', 'hidden');
        pakai.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${this.sudut.toFixed(1)}) scale(${u.toFixed(3)})`);
    }

    /** Menyetir dari satu jarak ke jarak lain. gambar = aspalnya ikut muncul di belakang mobil. */
    jalan(dari, ke, gambar, lamaMaks = 6500) {
        const n = ++this.nomor, jarak = Math.abs(ke - dari);
        this.mundur = ke < dari;
        if (gambar) this.segmen.forEach(s => this.potong(s, dari - s.mulai >= s.akhir - s.mulai ? Infinity : dari - s.mulai));
        if (diam || jarak < 1) { if (gambar) this.segmen.forEach(s => this.potong(s, Infinity)); this.taruh(ke); return; }
        const lama = Math.min(lamaMaks, Math.max(700, jarak * 3.4)), t0 = performance.now();
        const halus = k => k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
        this.bergerak = true;
        const maju = t => {
            if (n !== this.nomor) return;
            const k = Math.min(1, Math.max(0, (t - t0) / lama)), j = dari + (ke - dari) * halus(k);
            if (gambar) for (const s of this.segmen) if (s.akhir > this.posisi - 1 && s.mulai <= j + 1) this.potong(s, j >= s.akhir ? Infinity : j - s.mulai);
            this.taruh(j);
            if (k < 1) requestAnimationFrame(maju); else { this.bergerak = false; this.mundur = false; }
        };
        requestAnimationFrame(maju);
    }

    /** Perbesar peta supaya rutenya pas di bingkai. */
    pas(maks = 2.6, pinggir = 90) {
        const semua = this.segmen.flatMap(s => s.pts);
        if (!semua.length) return;
        const lebar = this.el.clientWidth, tinggi = this.el.clientHeight, dw = this.dalam.offsetWidth, k = dw / 1600;
        const xs = semua.map(p => p[0] * k), ys = semua.map(p => p[1] * k);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const s = Math.max(1, Math.min(maks, (lebar - pinggir * 2) / (x1 - x0 || 1), (tinggi - pinggir * 2) / (y1 - y0 || 1)));
        const ox = this.dalam.offsetLeft, oy = this.dalam.offsetTop;
        let tx = lebar / 2 - ox - s * (x0 + x1) / 2, ty = tinggi / 2 - oy - s * (y0 + y1) / 2;
        this.skala = s;
        this.dalam.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
        this.dalam.style.setProperty('--balik', 1 / s);
        this.svg.style.setProperty('--tebal', 1 / Math.sqrt(s));
        this.el.querySelectorAll('.titik-henti').forEach(c => c.setAttribute('r', 9 / Math.sqrt(s)));
        this.taruh(this.posisi);
    }
}

const saatTampak = (el, fn, ambang = .25) => new IntersectionObserver((m, o) => { if (m[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: ambang }).observe(el);

/* ---------- Halaman tempat: satu rute dari titik berangkat ---------- */
async function petaSatu(el) {
    const p = new Peta(el, await muat()), tujuan = el.dataset.tujuan;
    const pinAsal = p.pinBaru(situs.asal, '', 'asal-pin');
    const gambar = gerak => {
        pinAsal.dataset.pin = situs.asal; pinAsal.querySelector('.pin-teks').textContent = LABEL[situs.asal]; p.taruhPin(pinAsal);
        const sama = situs.asal === tujuan;
        pinAsal.hidden = sama;
        p.rute(sama ? [tujuan] : [situs.asal, tujuan], false);
        p.pas(2.2, el.clientWidth < 700 ? 60 : 110);
        if (gerak && p.total) p.jalan(0, p.total, true, 4200);
    };
    gambar(false);
    p.segmen.forEach(s => p.potong(s, 0)); p.taruh(0);
    saatTampak(el, () => p.total && p.jalan(0, p.total, true, 4200), .35);
    document.addEventListener('asal', () => gambar(true));
    addEventListener('resize', () => p.pas(2.2, el.clientWidth < 700 ? 60 : 110));
}

/* ---------- Halaman paket: mobil mengikuti jam yang sedang dibaca ---------- */
async function petaPaket(el) {
    const p = new Peta(el, await muat()), titik = el.dataset.titikRute.split(',');
    [...new Set(titik)].forEach(t => p.pinBaru(t, LABEL[t], 'pilih'));
    p.rute(titik, null);
    const muatPas = () => p.pas(2.4, el.clientWidth < 700 ? 44 : 100);
    muatPas();
    addEventListener('resize', muatPas);
    let i = 0;
    const baris = [...document.querySelectorAll('[data-singgah]')].map(li => {
        const t = li.dataset.singgah;
        while (i < titik.length - 1 && titik[i] !== t) i++;
        return { li, jarak: p.henti[i] };
    });
    let kini = -1;
    const pindah = n => {
        if (n === kini || !baris[n]) return;
        kini = n;
        baris.forEach((b, x) => b.li.classList.toggle('kini', x === n));
        p.jalan(p.posisi, baris[n].jarak, false, 2200);
    };
    const lihat = new IntersectionObserver(m => m.forEach(x => { if (x.isIntersecting) pindah(baris.findIndex(b => b.li === x.target)); }), { rootMargin: innerWidth > 900 ? '-42% 0px -50% 0px' : '-58% 0px -34% 0px' });
    baris.forEach(b => lihat.observe(b.li));
    baris.forEach((b, n) => b.li.addEventListener('click', e => { if (!e.target.closest('a')) pindah(n); }));
    pindah(0);
}

/* ---------- Susun rute sendiri ---------- */
async function petaSusun(el) {
    const p = new Peta(el, await muat()), $ = s => document.querySelector(s);
    const pin = new Map([...el.querySelectorAll('.pin')].map(x => [x.dataset.slug, x]));
    const pinAsal = p.pinBaru(situs.asal, '', 'asal-pin');
    const daftar = $('[data-daftar]'), total = $('[data-total]'), saran = $('[data-saran]'), kata = $('[data-kata]'), rapikan = $('[data-rapikan]'), kosong = $('[data-kosongkan]');
    const CONTOH = ['desa-sukarara', 'desa-sade', 'selong-belanak', 'tanjung-aan'];
    const kataAwal = kata.textContent;
    let tampak = false;

    const darat = s => pin.get(s).dataset.titik;
    const hitung = urut => {
        let km = 0, mnt = 0, lalu = situs.asal, kapal = 0;
        const kaki = urut.map(s => {
            const [k, m] = situs.jarak(lalu, darat(s)), naik = +pin.get(s).dataset.kapal;
            km += k; mnt += m; kapal += naik; lalu = darat(s);
            return { km: k, mnt: m, kapal: naik };
        });
        const [pk, pm] = situs.jarak(lalu, situs.asal);
        return { km, mnt, kaki, pulangKm: pk, pulangMnt: pm, kapal };
    };

    function gambar(gerak) {
        const milik = situs.rencana.filter(s => pin.has(s)), contoh = !milik.length, urut = contoh ? CONTOH : milik;
        const h = hitung(urut);
        pinAsal.dataset.pin = situs.asal; pinAsal.querySelector('.pin-teks').textContent = LABEL[situs.asal]; p.taruhPin(pinAsal);
        pin.forEach((x, s) => { x.classList.toggle('pilih', !contoh && milik.includes(s)); x.setAttribute('aria-pressed', !contoh && milik.includes(s)); });
        daftar.classList.toggle('contoh', contoh);
        kata.textContent = contoh ? kataAwal + ' Yang tergambar sekarang cuma contoh.' : 'Pilih lagi untuk menambah, atau pilih tempat yang sama untuk menghapus.';
        daftar.replaceChildren();
        const awal = document.createElement('li');
        awal.className = 'asal-baris'; awal.append('Berangkat dari ' + situs.NAMA[situs.asal]);
        daftar.append(awal);
        urut.forEach((s, i) => {
            const li = document.createElement('li'), nama = document.createElement('span'), k = document.createElement('small'), kk = h.kaki[i];
            nama.textContent = pin.get(s).dataset.nama;
            k.textContent = (kk.km ? kk.km + ' km, ' + situs.lama(kk.mnt) : 'masih di area yang sama') + (kk.kapal ? ', lalu kapal ' + kk.kapal + ' menit' : '');
            nama.append(k); li.append(nama);
            if (!contoh) {
                li.append(tombol('naikkan ' + nama.firstChild.textContent, 'panah', 0, i === 0, () => tukar(i, i - 1)),
                    tombol('turunkan ' + nama.firstChild.textContent, 'panah', 180, i === urut.length - 1, () => tukar(i, i + 1)),
                    tombol('hapus ' + nama.firstChild.textContent, null, 0, false, () => { situs.rencana = milik.filter(x => x !== s); }));
            }
            daftar.append(li);
        });
        total.hidden = saran.hidden = contoh;
        rapikan.hidden = milik.length < 3; kosong.hidden = contoh;
        if (!contoh) {
            total.innerHTML = '';
            const b = document.createElement('b'); b.textContent = h.km + ' km';
            total.append(b, ', ' + situs.lama(h.mnt) + ' di mobil.' + (h.pulangKm ? ' Pulangnya ' + h.pulangKm + ' km lagi.' : ''));
            const s = nasihat(milik, h);
            saran.hidden = !s; saran.textContent = s || '';
        }
        if (tampak) p.rute([situs.asal, ...urut.map(s => pin.get(s).dataset.pin)], gerak);
    }

    function nasihat(urut, h) {
        const semua = h.mnt + h.pulangMnt;
        if (urut.includes('gunung-rinjani') && urut.length > 1) return 'Rinjani butuh minimal dua hari sendiri. Sisanya sebaiknya di hari lain.';
        if (semua > 330) return 'Pulang pergi ' + situs.lama(semua) + ' di mobil. Lebih enak dibagi ' + Math.ceil(semua / 300) + ' hari.';
        if (urut.length > 5) return 'Lebih dari lima tempat sehari biasanya cuma dapat foto, tidak dapat santainya.';
        return '';
    }

    function tombol(label, ikon, putar, mati, fn) {
        const b = document.createElement('button');
        b.type = 'button'; b.ariaLabel = label; b.disabled = mati; b.addEventListener('click', fn);
        if (ikon) b.innerHTML = `<svg style="transform:rotate(${putar}deg)" aria-hidden="true"><use href="${dasar}rambu.svg#${ikon}"/></svg>`;
        else b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19" stroke="currentColor" stroke-width="4"/></svg>';
        return b;
    }

    const tukar = (a, b) => { const r = situs.rencana.filter(s => pin.has(s)); [r[a], r[b]] = [r[b], r[a]]; situs.rencana = r; };

    pin.forEach((x, s) => x.addEventListener('click', () => { const r = situs.rencana; situs.rencana = r.includes(s) ? r.filter(y => y !== s) : [...r, s]; }));
    kosong.addEventListener('click', () => { situs.rencana = []; });
    rapikan.addEventListener('click', () => { situs.rencana = urutTerbaik(situs.rencana.filter(s => pin.has(s))); });

    // Urutan dengan waktu tempuh pulang pergi paling pendek. Sampai 8 tempat dicoba semua, lebih dari itu pakai tetangga terdekat.
    function urutTerbaik(isi) {
        const w = (a, b) => situs.jarak(a, b)[1];
        if (isi.length > 8) {
            const sisa = [...isi], hasil = []; let lalu = situs.asal;
            while (sisa.length) { sisa.sort((a, b) => w(lalu, darat(a)) - w(lalu, darat(b))); const s = sisa.shift(); hasil.push(s); lalu = darat(s); }
            return hasil;
        }
        let terbaik = isi, biaya = Infinity;
        const coba = (pakai, sisa, jml, lalu) => {
            if (jml >= biaya) return;
            if (!sisa.length) { const n = jml + w(lalu, situs.asal); if (n < biaya) { biaya = n; terbaik = pakai; } return; }
            sisa.forEach((s, i) => coba([...pakai, s], [...sisa.slice(0, i), ...sisa.slice(i + 1)], jml + w(lalu, darat(s)), darat(s)));
        };
        coba([], isi, 0, situs.asal);
        return terbaik;
    }

    $('[data-kirim]').addEventListener('submit', e => {
        e.preventDefault();
        const f = new FormData(e.target), milik = situs.rencana.filter(s => pin.has(s)), h = hitung(milik);
        const b = ['Halo ' + document.body.dataset.nama + ', saya mau tanya trip di Lombok.', ''];
        if (milik.length) { b.push('Rutenya:'); milik.forEach((s, i) => b.push((i + 1) + '. ' + pin.get(s).dataset.nama)); b.push('(kira-kira ' + h.km + ' km)', ''); }
        b.push('Dijemput di: ' + situs.NAMA[situs.asal]);
        if (f.get('tanggal')) b.push('Tanggal: ' + situs.tanggalIndo(f.get('tanggal')));
        if (f.get('orang')) b.push('Jumlah orang: ' + f.get('orang'));
        situs.wa(b.join('\n'));
    });

    document.addEventListener('rencana', () => gambar(true));
    document.addEventListener('asal', () => gambar(true));
    addEventListener('storage', e => { if (e.key === 'tdl-rencana') gambar(false); });
    gambar(false);
    saatTampak(el, () => { tampak = true; gambar(true); });
}

const JENIS = { satu: petaSatu, paket: petaPaket, susun: petaSusun };
document.querySelectorAll('[data-peta]').forEach(el => JENIS[el.dataset.peta](el));
