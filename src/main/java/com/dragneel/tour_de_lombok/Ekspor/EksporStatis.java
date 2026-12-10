package com.dragneel.tour_de_lombok.Ekspor;

import com.dragneel.tour_de_lombok.Service.DataService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.servlet.context.ServletWebServerApplicationContext;
import org.springframework.context.ApplicationListener;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Menyimpan semua halaman Thymeleaf jadi HTML biasa di target/situs supaya bisa ditaruh di GitHub Pages,
 * yang tidak bisa menjalankan Java. Jalan hanya dengan profil "ekspor":
 * java -jar target/tour-de-lombok-0.0.1-SNAPSHOT.jar --spring.profiles.active=ekspor
 */
@Component
@Profile("ekspor")
public class EksporStatis implements ApplicationListener<ApplicationReadyEvent> {

    private static final Logger logger = LoggerFactory.getLogger(EksporStatis.class);

    /** Alamat lama dan tujuannya. */
    private static final Map<String, String> PINDAH = Map.of(
            "home", "", "contact", "kontak", "destination/tour", "wisata");

    private final DataService data;
    private final Path keluaran;
    private final String dasar;

    public EksporStatis(DataService data,
                        @Value("${tour.ekspor-ke:target/situs}") Path keluaran,
                        @Value("${server.servlet.context-path:}") String dasar) {
        this.data = data;
        this.keluaran = keluaran;
        this.dasar = dasar;
    }

    @Override
    public void onApplicationEvent(ApplicationReadyEvent event) {
        int kode = 0;
        try {
            int port = ((ServletWebServerApplicationContext) event.getApplicationContext()).getWebServer().getPort();
            tulisSemua("http://127.0.0.1:" + port + dasar);
        } catch (Exception e) {
            logger.error("Ekspor gagal", e);
            kode = 1;
        }
        int keluar = kode;
        // Dari thread lain supaya server sempat selesai memproses event ini.
        new Thread(() -> System.exit(SpringApplication.exit(event.getApplicationContext(), () -> keluar))).start();
    }

    private void tulisSemua(String alamat) throws IOException, InterruptedException {
        HttpClient http = HttpClient.newHttpClient();

        List<String> halaman = new ArrayList<>(List.of("", "wisata", "paket", "oleh-oleh", "kontak", "kredit-foto"));
        data.semuaWisata().forEach(w -> halaman.add("wisata/" + w.slug()));
        data.semuaPaket().forEach(p -> halaman.add("paket/" + p.slug()));
        for (String h : halaman) {
            tulis(h.isEmpty() ? "index.html" : h + "/index.html", ambil(http, alamat + "/" + h, 200));
        }
        tulis("404.html", ambil(http, alamat + "/halaman-yang-tidak-ada", 404));

        Map<String, String> pindah = new LinkedHashMap<>(PINDAH);
        // Alamat lama /destination/detail/{id}, sama dengan WisataController.detailLama.
        data.semuaWisata().forEach(w -> pindah.put("destination/detail/" + w.id(), "wisata/" + w.slug()));
        data.semuaOlehOleh().forEach(o -> pindah.putIfAbsent("destination/detail/" + o.id(), "oleh-oleh"));
        for (Map.Entry<String, String> p : pindah.entrySet()) {
            String ke = dasar + "/" + p.getValue();
            tulis(p.getKey() + "/index.html", "<!DOCTYPE html><meta charset=\"UTF-8\"><meta http-equiv=\"refresh\" content=\"0;url="
                    + ke + "\"><link rel=\"canonical\" href=\"" + ke + "\"><a href=\"" + ke + "\">Pindah ke sini</a>");
        }

        int berkas = salinStatis();
        tulis(".nojekyll", "");
        logger.info("Ekspor selesai: {} halaman dan {} berkas di {}", halaman.size(), berkas, keluaran.toAbsolutePath());
    }

    private String ambil(HttpClient http, String url, int harap) throws IOException, InterruptedException {
        HttpResponse<String> r = http.send(HttpRequest.newBuilder(URI.create(url)).header("Accept", "text/html").build(),
                HttpResponse.BodyHandlers.ofString());
        if (r.statusCode() != harap) {
            throw new IOException(url + " menjawab " + r.statusCode());
        }
        return r.body();
    }

    private void tulis(String nama, String isi) throws IOException {
        Path p = keluaran.resolve(nama);
        Files.createDirectories(p.getParent());
        Files.writeString(p, isi);
    }

    private int salinStatis() throws IOException {
        int n = 0;
        for (Resource r : new PathMatchingResourcePatternResolver().getResources("classpath:/static/**/*.*")) {
            if (!r.isReadable()) {
                continue;
            }
            String url = r.getURL().toString();
            Path p = keluaran.resolve(url.substring(url.lastIndexOf("/static/") + 8));
            Files.createDirectories(p.getParent());
            try (InputStream in = r.getInputStream()) {
                Files.copy(in, p, StandardCopyOption.REPLACE_EXISTING);
            }
            n++;
        }
        return n;
    }
}
