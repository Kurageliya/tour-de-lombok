# Mockup v3: desain sekarang, dua bagian dirapikan

Dasarnya halaman asli situs (rambu, papan hijau dan coklat, Overpass, warna sekarang). `gaya.css` situs dipakai apa adanya; hanya aturan baru ada di `mockup.css`. Hanya dua hal yang diubah:

1. Beranda, bagian "Wisata di Lombok": satu foto lebar Gunung Rinjani di atas, lalu 9 foto sama besar (4:3) dalam 3 kolom di desktop. Di HP 2 kolom dan 8 foto (Kuta Mandalika disembunyikan supaya baris terakhir tidak ganjil). Tiap foto punya titik fokus sendiri.
2. `wisata-detail.html` (Gunung Rinjani): kotak "Ringkasnya", daftar "Yang biasa dilakukan" dengan durasi di kanan, kotak peringatan "Izin" dan "Bisa tutup", tiga foto sama ukuran dengan kredit, "Jalannya begini" dengan angka jarak besar, dan "Searah dengan ini".

## Cara membuka

1. Salin folder ini ke `src/main/resources/static/mockup-v3/` (cukup file `.html` dan `mockup.css`).
2. Jalankan aplikasi (`./mvnw spring-boot:run`).
3. Buka `http://localhost:8080/mockup-v3/index.html`.

File HTML adalah hasil render halaman asli, jadi skrip situs (`/js/situs.js`, `/js/peta.js`) ikut jalan: peta, pilihan titik berangkat, dan jarak berfungsi. Tautan wisata mengarah ke `wisata-detail.html`; tautan lain (Paket, Kontak, dst.) menuju halaman asli aplikasi.

Screenshot: `screenshots/after/` (1366 dan 390 piksel).

## Hero beranda (v1) dengan papan beranimasi

Hero memakai gaya v1 (foto penuh, judul serif putih, papan hijau "Jarak lewat jalan"). Papan digantung (turun sedikit sambil miring lalu mengendap, 650 ms, mulai 450 ms), baris masuk satu per satu (360 ms, selang 70 ms, mulai 800 ms), angka jarak naik dari 0 sekali (700 ms). Ganti "dari" membuat angka bergulir ke nilai baru (450 ms, oleh `situs.js` situs asli). Hanya `transform` dan `opacity`. Dengan `prefers-reduced-motion: reduce` atau tanpa JS papan langsung tampil lengkap. Berkas: `hero.js` (hitung naik) dan bagian "Hero gaya v1" di `mockup.css`. Huruf Young Serif dari Google Fonts.

Salin juga `hero.js` ke folder static saat membuka mockup. Frame animasi: `screenshots/hero-anim/`.
