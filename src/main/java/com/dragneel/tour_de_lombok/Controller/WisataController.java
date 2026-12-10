package com.dragneel.tour_de_lombok.Controller;

import com.dragneel.tour_de_lombok.Model.Wisata;
import com.dragneel.tour_de_lombok.Service.DataService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

@Controller
public class WisataController {

    private static final Logger logger = LoggerFactory.getLogger(WisataController.class);

    private final DataService data;

    public WisataController(DataService data) {
        this.data = data;
    }

    @GetMapping("/wisata")
    public String daftar(Model model) {
        model.addAttribute("wilayah", data.perWilayah());
        model.addAttribute("jenis", data.jenis());
        model.addAttribute("jumlah", data.semuaWisata().size());
        return "wisata";
    }

    @GetMapping("/wisata/{slug}")
    public String detail(@PathVariable String slug, Model model) {
        Wisata w = data.wisata(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Wisata tidak ditemukan"));
        logger.info("Melihat wisata {}", w.slug());
        model.addAttribute("w", w);
        model.addAttribute("sekitar", data.sekitar(w, 3));
        model.addAttribute("paketLewat", data.paketLewat(w));
        model.addAttribute("kredit", data.kredit());
        return "wisata-detail";
    }

    // Alamat lama
    @GetMapping("/destination/tour")
    public String daftarLama() {
        return "redirect:/wisata";
    }

    @GetMapping("/destination/detail/{id}")
    public String detailLama(@PathVariable Long id) {
        return data.wisata(id).map(w -> "redirect:/wisata/" + w.slug()).orElse("redirect:/oleh-oleh");
    }
}
