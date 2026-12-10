package com.dragneel.tour_de_lombok.Model;

import java.util.ArrayList;
import java.util.List;

/** Satu paket trip, isinya dari data/paket.json. harga boleh null: yang tampil "Tanya harga". */
public record Paket(
        String slug,
        String nama,
        String lama,
        String cocok,
        String ringkas,
        String harga,
        Foto foto,
        List<Hari> hari,
        List<String> termasuk,
        List<String> belum) {

    public record Hari(String judul, List<Singgah> singgah) {
    }

    /** wisata = slug tempat; null untuk penjemputan, makan siang, dan sejenisnya. */
    public record Singgah(String jam, String nama, String titik, String wisata, String teks) {
    }

    /** Nama tempat yang disinggahi, dipakai untuk strip rute. */
    public List<String> tempat() {
        return hari.stream().flatMap(h -> h.singgah().stream())
                .filter(s -> s.wisata() != null)
                .map(Singgah::nama)
                .distinct()
                .toList();
    }

    /** Titik peta berurutan; titik sama yang berturut-turut digabung. */
    public List<String> titikRute() {
        List<String> hasil = new ArrayList<>();
        for (Hari h : hari) {
            for (Singgah s : h.singgah()) {
                if (s.titik() != null && (hasil.isEmpty() || !hasil.get(hasil.size() - 1).equals(s.titik()))) {
                    hasil.add(s.titik());
                }
            }
        }
        return hasil;
    }
}
