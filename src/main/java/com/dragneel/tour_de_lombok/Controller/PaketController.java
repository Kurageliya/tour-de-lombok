package com.dragneel.tour_de_lombok.Controller;

import com.dragneel.tour_de_lombok.Model.Paket;
import com.dragneel.tour_de_lombok.Model.Wisata;
import com.dragneel.tour_de_lombok.Service.DataService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

@Controller
public class PaketController {

    private final DataService data;

    public PaketController(DataService data) {
        this.data = data;
    }

    @GetMapping("/paket")
    public String daftar(Model model) {
        model.addAttribute("paket", data.semuaPaket());
        return "paket";
    }

    @GetMapping("/paket/{slug}")
    public String detail(@PathVariable String slug, Model model) {
        Paket p = data.paket(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Paket tidak ditemukan"));
        model.addAttribute("p", p);
        model.addAttribute("wisata", data.semuaWisata());
        model.addAttribute("fotoTempat", data.semuaWisata().stream()
                .filter(w -> !w.foto().isEmpty())
                .collect(java.util.stream.Collectors.toMap(Wisata::slug, w -> w.foto().get(0))));
        model.addAttribute("lain", data.semuaPaket().stream().filter(x -> !x.slug().equals(slug)).limit(2).toList());
        return "paket-detail";
    }
}
