# Mockup v2: catatan perjalanan

Versi kedua tampilan Tour de Lombok. Gaya jurnal/majalah perjalanan: foto besar, huruf serif hangat, keterangan foto seperti catatan lapangan, kertas krem, dan pita tenun songket tipis. Tanpa tema rambu. Jarak hanya teks biasa ("26 km dari bandara"). Mockup v1 (`mockup/`) tidak diubah.

Halaman: `index.html` (beranda), `wisata.html` (daftar), `wisata-detail.html` (Gunung Rinjani), `paket.html` (semua paket, termasuk jetski contoh).

## Cara membuka

Halaman memakai jalur dari akar situs (`/foto`, `/peta`, `/font`, `/rambu.svg`), jadi harus disajikan oleh aplikasinya:

1. Salin folder ini ke `src/main/resources/static/mockup-v2/`.
2. Jalankan aplikasi (`./mvnw spring-boot:run`).
3. Buka `http://localhost:8080/mockup-v2/index.html`.

Huruf Gloock dan Source Serif 4 diambil dari Google Fonts (perlu internet). Tanpa internet jatuh ke Georgia.

Screenshot: `screenshots/after/` (1366 dan 390 piksel).

## Yang masih harus diisi pemilik

- Paket jetski di `paket.html` dan beranda: semuanya contoh (ditandai "Contoh, isi menyusul"). Nama, lokasi, durasi, harga, syarat, jadwal, FAQ, nomor WhatsApp (sekarang placeholder), dan foto aslinya.
- Teks pengantar tiap wilayah di `wisata.html` ditulis sebagai contoh.
