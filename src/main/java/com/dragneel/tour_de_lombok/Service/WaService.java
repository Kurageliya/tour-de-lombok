package com.dragneel.tour_de_lombok.Service;

import com.dragneel.tour_de_lombok.Config.TourProperties;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;

/** Membuat tautan wa.me berisi pesan. Di template dipanggil lewat ${wa.paket(...)} dan kawan-kawan. */
@Service
public class WaService {

    private final TourProperties tour;

    public WaService(TourProperties tour) {
        this.tour = tour;
    }

    /** Alamat tanpa pesan, dipakai JavaScript yang menyusun pesannya sendiri. */
    public String dasar() {
        return "https://wa.me/" + tour.wa();
    }

    public String link(String pesan) {
        return dasar() + "?text=" + UriUtils.encode(pesan, StandardCharsets.UTF_8);
    }

    public String umum() {
        return link("Halo " + tour.nama() + ", saya mau tanya soal trip di Lombok.");
    }

    public String wisata(String nama) {
        return link("Halo " + tour.nama() + ", saya mau ke " + nama + ". Bisa dibantu?");
    }

    public String paket(String nama) {
        return link("Halo " + tour.nama() + ", saya tertarik paket \"" + nama + "\".\n"
                + "Tanggal: \nJumlah orang: \nDijemput di: ");
    }
}
