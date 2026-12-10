package com.dragneel.tour_de_lombok.Model;

import java.util.List;

/**
 * Satu tempat wisata, isinya dari data/wisata.json.
 *
 * @param titik titik jalan di peta (kunci di rute.json)
 * @param laut  titik tujuan kapal, null kalau bisa dicapai lewat darat
 * @param kapal lama naik kapal dalam menit, 0 kalau tidak naik kapal
 */
public record Wisata(
        Long id,
        String slug,
        String nama,
        String pendek,
        String wilayah,
        String jenis,
        String titik,
        String laut,
        int kapal,
        String lokasi,
        String ringkas,
        List<String> cerita,
        List<String> kegiatan,
        List<String> fasilitas,
        String waktu,
        String lama,
        List<Catatan> catatan,
        List<Foto> foto) {

    public Foto sampul() {
        return foto.get(0);
    }

    /** Titik yang dipakai di peta: pulau kalau naik kapal, selain itu titik jalan. */
    public String pin() {
        return laut != null ? laut : titik;
    }
}
