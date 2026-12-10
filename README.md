# Tour de Lombok

Website tour guide Lombok. Spring Boot + Thymeleaf, tanpa database, tanpa pustaka JavaScript.

## Menjalankan

Buka di IntelliJ lalu jalankan `WebsiteTourDeLombokApplication`, atau:

```
./mvnw spring-boot:run
```

Buka http://localhost:8080

## Yang sering diubah

| Mau ubah | File |
| --- | --- |
| Nomor WhatsApp, email, Instagram, jam balas | `src/main/resources/application.properties` |
| Tempat wisata | `src/main/resources/data/wisata.json` |
| Paket, jam, harga | `src/main/resources/data/paket.json` (isi `"harga"`, contoh `"Rp650.000 per mobil"`) |
| Makan dan oleh-oleh | `src/main/resources/data/oleh-oleh.json` |
| Foto | `src/main/resources/static/foto/nama-800.webp` dan `nama-1600.webp` |
| Kredit foto | `src/main/resources/data/kredit-foto.json` |

Setelah mengubah JSON, jalankan `./mvnw test`. Tesnya memberi tahu kalau ada nama foto, titik peta, atau slug yang salah ketik.

## GitHub Pages

Pages tidak bisa menjalankan Java, jadi websitenya disimpan dulu jadi HTML:

```
./mvnw package
java -jar target/tour-de-lombok-0.0.1-SNAPSHOT.jar --spring.profiles.active=ekspor
```

Hasilnya di `target/situs`. Di GitHub langkah ini dikerjakan otomatis oleh `.github/workflows/pages.yml` tiap push ke `main`
(Settings > Pages > Source: GitHub Actions).

## Sumber

Garis pantai, jalan, dan rute dari OpenStreetMap (ODbL), relief dari Terrain Tiles AWS Open Data. Foto dari Wikimedia Commons
dan Flickr dengan lisensi Creative Commons, daftarnya di halaman `/kredit-foto`. Piktogram Maki dan Temaki (CC0), huruf Overpass dan Young Serif (OFL).
