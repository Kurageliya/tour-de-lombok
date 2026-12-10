package com.dragneel.tour_de_lombok.Controller;

import com.dragneel.tour_de_lombok.Model.Destination;
import com.dragneel.tour_de_lombok.Service.DataService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Stream;

/**
 * REST API baca, bentuk JSON-nya sama dengan versi pertama.
 * Endpoint add/update/delete yang dulu dilepas karena bisa dipanggil siapa saja tanpa login.
 */
@RestController
@RequestMapping("/destination")
public class DestinationController {

    private final DataService data;

    public DestinationController(DataService data) {
        this.data = data;
    }

    @GetMapping("/all")
    public List<Destination> semua() {
        return Stream.concat(
                data.semuaWisata().stream().map(w -> new Destination(w.id(), w.nama(), w.lokasi(), w.ringkas())),
                data.semuaOlehOleh().stream().map(o -> new Destination(o.id(), o.nama(), o.lokasi(), o.isi()))
        ).toList();
    }
}
