package com.dragneel.tour_de_lombok.Model;

/** file = nama di static/foto tanpa ukuran dan ekstensi; fokus = object-position CSS, boleh kosong. */
public record Foto(String file, String alt, String fokus) {

    public String gaya() {
        return fokus == null || fokus.isBlank() ? null : "object-position:" + fokus;
    }
}
