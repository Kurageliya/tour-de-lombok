package com.dragneel.tour_de_lombok.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/**
 * Jarak dan waktu tempuh lewat jalan antar titik. Angkanya dihitung sekali dari data jalan
 * OpenStreetMap (OSRM) lalu disimpan di static/peta/rute.json, jadi website tidak butuh API peta.
 */
@Service
public class JarakService {

    /** Pulau dan pelabuhan darat terdekatnya. */
    public static final Map<String, String> PULAU = Map.of(
            "gilit", "bangsal", "meno", "bangsal", "giliair", "bangsal", "nanggu", "tawun");

    /** Waktu hasil hitungan tanpa macet, dilebihkan sedikit biar lebih dekat ke kenyataan. */
    private static final double PELAN = 1.15;

    private final ObjectMapper mapper;
    private final Map<String, int[]> jarak = new TreeMap<>();

    public JarakService(ObjectMapper mapper) throws IOException {
        this.mapper = mapper;
        try (InputStream in = new ClassPathResource("static/peta/rute.json").getInputStream()) {
            JsonNode akar = mapper.readTree(in);
            akar.path("rute").fields().forEachRemaining(e -> jarak.put(e.getKey(),
                    new int[]{e.getValue().path("km").asInt(), bulat(e.getValue().path("mnt").asInt())}));
        }
    }

    private static int bulat(int menit) {
        return Math.max(5, (int) Math.round(menit * PELAN / 5) * 5);
    }

    private int[] cari(String a, String b) {
        if (a.equals(b)) {
            return new int[]{0, 0};
        }
        int[] j = jarak.get(a + "|" + b);
        return j != null ? j : jarak.getOrDefault(b + "|" + a, new int[]{0, 0});
    }

    public int km(String a, String b) {
        return cari(a, b)[0];
    }

    public int menit(String a, String b) {
        return cari(a, b)[1];
    }

    /** 95 menjadi "1 jam 35 menit". */
    public String lama(int menit) {
        if (menit < 60) {
            return menit + " menit";
        }
        return menit / 60 + " jam" + (menit % 60 == 0 ? "" : " " + menit % 60 + " menit");
    }

    /** Matriks ringkas untuk JavaScript: {"bandara|kuta":[24,35], ...}. */
    public String matriksJson() throws IOException {
        return mapper.writeValueAsString(jarak);
    }

    /** Total km lewat darat untuk daftar titik; pulau dihitung sampai pelabuhannya. */
    public int totalKm(List<String> titik) {
        int total = 0;
        String lalu = null;
        for (String t : titik) {
            String darat = PULAU.getOrDefault(t, t);
            if (lalu != null) {
                total += km(lalu, darat);
            }
            lalu = darat;
        }
        return total;
    }
}
