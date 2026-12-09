# Mockup tampilan baru Tour de Lombok

Ini cuma mockup statis (HTML + CSS), belum mengubah template Thymeleaf, CSS, atau kode Java websitenya.

| File | Isi |
| --- | --- |
| `index.html` | Beranda |
| `wisata-detail.html` | Detail wisata (contoh: Gunung Rinjani) |
| `wisata.html` | Daftar wisata per arah |
| `mockup.css` | Semua gaya mockup |
| `screenshots/before/` | Tampilan sekarang, 390px dan 1366px |
| `screenshots/after/` | Mockup, 390px dan 1366px |

## Cara membuka

Mockup memakai foto, ikon rambu, peta, dan huruf yang sudah ada di website (`/foto`, `/rambu.svg`, `/peta`, `/font`),
jadi harus dibuka lewat aplikasinya:

1. Salin folder `mockup/` ke `src/main/resources/static/mockup/`.
2. Jalankan `./mvnw spring-boot:run`.
3. Buka http://localhost:8080/mockup/index.html

Huruf judul (Young Serif) diambil dari Google Fonts. Kalau nanti dipakai sungguhan, simpan sendiri di `static/font` seperti Overpass.

## Arah desain

Foto Lombok yang memimpin, judul pakai huruf serif yang hangat (Young Serif) dan teks tetap Overpass.
Warna diambil dari tempatnya sendiri: hijau hutan Rinjani, toska Segara Anak, merah dan emas songket, coklat rambu wisata.
Papan jarak hijau dan rambu lalu lintas tetap dipakai karena itu fitur khas website ini, cuma dirapikan.
Pita tenun Sasak jadi pembatas antarbagian, menggantikan marka jalan.

## Referensi

| Situs | Yang dipinjam |
| --- | --- |
| [Visit Faroe Islands](https://visitfaroeislands.com/en) | Mosaik foto rapat tanpa celah, nama tempat langsung di atas foto |
| [Discover Tasmania](https://www.discovertasmania.com.au/) | Pita warna gelap dari alamnya sendiri, label nama tempat di foto, nada bicara santai |
| [Visit Bhutan](https://www.bhutan.travel/) | Kolase foto budaya dengan ukuran dan posisi tidak seragam, judul tegas rata kiri |
| [Japan National Tourism Organization](https://www.japan.travel/en/) | Peta yang benar-benar dipakai untuk memilih tempat, label tempat di petanya |
| [Yosemite, National Park Service](https://www.nps.gov/yose/index.htm) | Peringatan praktis (jalur tutup, izin) tampil jelas sebagai kotak berwarna, data singkat di samping cerita |
| [Visit Iceland](https://www.visiticeland.com/) | Selang-seling foto besar dan teks, ruang kosong yang lega |

## Yang perlu dicek pemilik

- Teks pengantar tiap wilayah di `wisata.html` (misalnya "4 tempat. Pantai berbukit di sekitar Kuta, paling dekat dari bandara.") ditulis untuk mockup. Ganti kalau kurang pas.
- Isi lain (nama, ringkasan, jarak, paket, kalender, rambu, kredit foto) diambil dari data website.
