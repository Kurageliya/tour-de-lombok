package com.dragneel.tour_de_lombok.Service;

import com.dragneel.tour_de_lombok.Model.Jenis;
import com.dragneel.tour_de_lombok.Model.KreditFoto;
import com.dragneel.tour_de_lombok.Model.OlehOleh;
import com.dragneel.tour_de_lombok.Model.Paket;
import com.dragneel.tour_de_lombok.Model.Wisata;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Membaca isi website dari folder resources/data sekali saat aplikasi menyala. */
@Service
public class DataService {

    /** Urutan wilayah di halaman wisata. */
    public static final List<String> WILAYAH = List.of("Selatan", "Gili", "Utara", "Barat", "Timur", "Tengah");

    private final ObjectMapper mapper;
    private final List<Wisata> wisata;
    private final List<Paket> paket;
    private final List<OlehOleh> olehOleh;
    private final Map<String, KreditFoto> kredit;

    public DataService(ObjectMapper mapper) throws IOException {
        this.mapper = mapper;
        this.wisata = baca("wisata.json", new TypeReference<List<Wisata>>() { });
        this.paket = baca("paket.json", new TypeReference<List<Paket>>() { });
        this.olehOleh = baca("oleh-oleh.json", new TypeReference<List<OlehOleh>>() { });
        this.kredit = baca("kredit-foto.json", new TypeReference<LinkedHashMap<String, KreditFoto>>() { });
    }

    private <T> T baca(String file, TypeReference<T> tipe) throws IOException {
        try (InputStream in = new ClassPathResource("data/" + file).getInputStream()) {
            return mapper.readValue(in, tipe);
        }
    }

    public List<Wisata> semuaWisata() {
        return wisata;
    }

    public Optional<Wisata> wisata(String slug) {
        return wisata.stream().filter(w -> w.slug().equals(slug)).findFirst();
    }

    public Optional<Wisata> wisata(Long id) {
        return wisata.stream().filter(w -> w.id().equals(id)).findFirst();
    }

    /** Beberapa wisata sesuai urutan slug yang diminta; slug yang tidak ada dilewati. */
    public List<Wisata> pilih(List<String> slug) {
        return slug.stream().map(this::wisata).flatMap(Optional::stream).toList();
    }

    /** Urutan tombol jenis dan ikonnya di rambu.svg. */
    private static final Map<String, String> IKON_JENIS = new LinkedHashMap<>();
    static {
        IKON_JENIS.put("Pantai", "ombak");
        IKON_JENIS.put("Pulau", "kapal");
        IKON_JENIS.put("Gunung", "gunung");
        IKON_JENIS.put("Air terjun", "terjun");
        IKON_JENIS.put("Budaya", "lumbung");
    }

    /** Tombol jenis beserta jumlah tempatnya; jenis tanpa tempat tidak ikut. */
    public List<Jenis> jenis() {
        return IKON_JENIS.entrySet().stream()
                .map(e -> new Jenis(e.getKey(), e.getValue(), wisata.stream().filter(w -> e.getKey().equals(w.jenis())).count()))
                .filter(j -> j.jumlah() > 0)
                .toList();
    }

    /** Wisata dikelompokkan per wilayah, urutannya mengikuti WILAYAH. */
    public Map<String, List<Wisata>> perWilayah() {
        Map<String, List<Wisata>> hasil = new LinkedHashMap<>();
        for (String w : WILAYAH) {
            List<Wisata> isi = wisata.stream().filter(x -> x.wilayah().equals(w)).toList();
            if (!isi.isEmpty()) {
                hasil.put(w, isi);
            }
        }
        return hasil;
    }

    /** Tempat lain di wilayah yang sama, untuk tautan di bawah halaman detail. */
    public List<Wisata> sekitar(Wisata pusat, int maks) {
        return wisata.stream()
                .filter(w -> !w.slug().equals(pusat.slug()) && w.wilayah().equals(pusat.wilayah()))
                .limit(maks)
                .toList();
    }

    public List<Paket> semuaPaket() {
        return paket;
    }

    public Optional<Paket> paket(String slug) {
        return paket.stream().filter(p -> p.slug().equals(slug)).findFirst();
    }

    /** Paket yang mampir ke tempat ini. */
    public List<Paket> paketLewat(Wisata w) {
        return paket.stream()
                .filter(p -> p.hari().stream().flatMap(h -> h.singgah().stream())
                        .anyMatch(s -> w.slug().equals(s.wisata())))
                .toList();
    }

    public List<OlehOleh> olehOleh(String jenis) {
        return olehOleh.stream().filter(o -> o.jenis().equals(jenis)).toList();
    }

    public List<OlehOleh> semuaOlehOleh() {
        return olehOleh;
    }

    public Map<String, KreditFoto> kredit() {
        return kredit;
    }
}
