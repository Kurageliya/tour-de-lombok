/* Papan jarak di hero: angka naik dari 0 sekali saat papan dipasang.
   Kalau "dari" diganti, angka bergulir ke nilai baru oleh situs.js (hitungKe, 450 ms), bukan di sini.
   Tanpa JS atau dengan prefers-reduced-motion: angka langsung tampil dengan nilai akhirnya. */
(function () {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('DOMContentLoaded', function () {
        var baris = [];
        document.querySelectorAll('.hv-papan li[data-urut]').forEach(function (li) {
            var b = li.querySelector('[data-km]');
            if (!b) return;
            var i = +li.style.getPropertyValue('--i');
            baris.push({ b: b, akhir: +b.textContent, mulai: 800 + i * 70 + 80 });
        });
        if (!baris.length) return;

        var LAMA = 700, t0 = document.timeline.currentTime, selesai = false;
        function atur(ms) {
            baris.forEach(function (f) {
                var k = Math.min(1, Math.max(0, (ms - f.mulai) / LAMA));
                f.b.textContent = Math.round(f.akhir * (1 - Math.pow(1 - k, 3)));
            });
        }
        function putar(t) {
            if (selesai) return;
            var ms = t - t0;
            atur(ms);
            if (ms < 800 + 6 * 70 + 80 + LAMA + 50) requestAnimationFrame(putar); else selesai = true;
        }
        // Kalau pengunjung sudah mengganti titik berangkat, serahkan ke situs.js.
        var sel = document.querySelector('.hv-papan select');
        if (sel) sel.addEventListener('change', function () { selesai = true; });
        atur(-1);
        requestAnimationFrame(putar);
        window.hvAtur = function (ms) { selesai = true; atur(ms); };   // dipakai untuk memotret frame
    });
})();
