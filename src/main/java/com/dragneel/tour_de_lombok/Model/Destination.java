package com.dragneel.tour_de_lombok.Model;

/** Bentuk JSON REST API /destination/all, sama seperti versi pertama. */
public record Destination(Long id, String name, String location, String description) {
}
