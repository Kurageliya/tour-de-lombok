package com.dragneel.tour_de_lombok.Model;

/** jenis: awas (rambu kuning), jangan (merah), wajib (biru). rambu = id simbol di rambu.svg. */
public record Catatan(String jenis, String rambu, String teks) {
}
