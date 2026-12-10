package com.dragneel.tour_de_lombok.Config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** Isian tour.* di application.properties. */
@ConfigurationProperties(prefix = "tour")
public record TourProperties(
        @DefaultValue("Tour de Lombok") String nama,
        @DefaultValue("") String wa,
        @DefaultValue("") String email,
        @DefaultValue("") String instagram,
        @DefaultValue("") String jamBalas,
        @DefaultValue("") String alamat) {

    public TourProperties {
        // 0812-..., +62 812 ..., dan 62812... disamakan jadi 62812...
        wa = wa.replaceAll("[^0-9]", "");
        if (wa.startsWith("0")) {
            wa = "62" + wa.substring(1);
        }
        instagram = instagram.replaceFirst("^@", "").trim();
    }

    public boolean adaWa() {
        return !wa.isEmpty();
    }

    /** 6281234567890 menjadi 0812-3456-7890, untuk ditampilkan. */
    public String waTampil() {
        if (wa.isEmpty()) {
            return "";
        }
        String lokal = wa.startsWith("62") ? "0" + wa.substring(2) : wa;
        StringBuilder hasil = new StringBuilder();
        for (int i = 0; i < lokal.length(); i++) {
            if (i > 0 && i % 4 == 0 && lokal.length() - i > 1) {
                hasil.append('-');
            }
            hasil.append(lokal.charAt(i));
        }
        return hasil.toString();
    }
}
