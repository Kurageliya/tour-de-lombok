package com.dragneel.tour_de_lombok.Model;

/** jenis: makan atau beli. foto boleh null (yang dipakai hanya ukuran 800). */
public record OlehOleh(Long id, String jenis, String nama, String lokasi, String isi, Foto foto) {
}
