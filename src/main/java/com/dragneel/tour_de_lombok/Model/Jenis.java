package com.dragneel.tour_de_lombok.Model;

/**
 * Satu tombol jenis wisata (Pantai, Pulau, ...) dan berapa tempat di dalamnya.
 *
 * @param ikon id simbol di rambu.svg
 */
public record Jenis(String nama, String ikon, long jumlah) {
}
