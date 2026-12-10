package com.dragneel.tour_de_lombok.Controller;

import com.dragneel.tour_de_lombok.Model.Wisata;
import com.dragneel.tour_de_lombok.Service.DataService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.ArrayList;
import java.util.List;

@Controller
public class HomeController {

    private static final Logger logger = LoggerFactory.getLogger(HomeController.class);

    /** Lima tempat di papan jalan halaman depan. */
    private static final List<String> DI_PAPAN = List.of(
            "tanjung-aan", "desa-sade", "senggigi", "gili-trawangan", "sembalun");

    /** Sembilan tempat yang tampil dulu di beranda ("Pilihan kami"), tiga baris tiga kolom, jenisnya diselang-seling. */
    private static final List<String> DI_BERANDA = List.of(
            "tanjung-aan", "gili-meno", "gunung-rinjani",
            "desa-sade", "sendang-gile-tiu-kelep", "selong-belanak",
            "gili-nanggu", "desa-sukarara", "pantai-pink");

    private final DataService data;

    public HomeController(DataService data) {
        this.data = data;
    }

    @GetMapping("/")
    public String beranda(Model model) {
        logger.info("Mengakses halaman utama Tour de Lombok");
        List<Wisata> semua = data.semuaWisata();
        // Semua tempat jadi kartu: pilihan dulu, sisanya di belakang. Yang bukan pilihan baru muncul lewat tombol jenis.
        List<Wisata> kartu = new ArrayList<>(data.pilih(DI_BERANDA));
        semua.stream().filter(w -> !DI_BERANDA.contains(w.slug())).forEach(kartu::add);
        model.addAttribute("wisata", semua);
        model.addAttribute("papan", data.pilih(DI_PAPAN));
        model.addAttribute("kartu", kartu);
        model.addAttribute("unggulan", DI_BERANDA);
        model.addAttribute("jenis", data.jenis());
        model.addAttribute("paket", data.semuaPaket());
        return "index";
    }

    @GetMapping("/oleh-oleh")
    public String olehOleh(Model model) {
        model.addAttribute("makan", data.olehOleh("makan"));
        model.addAttribute("beli", data.olehOleh("beli"));
        return "oleh-oleh";
    }

    @GetMapping("/kontak")
    public String kontak(Model model) {
        model.addAttribute("paket", data.semuaPaket());
        return "kontak";
    }

    @GetMapping("/kredit-foto")
    public String kredit(Model model) {
        model.addAttribute("kredit", data.kredit());
        return "kredit-foto";
    }

    // Alamat lama, supaya tautan yang sudah dibagikan tetap jalan.
    @GetMapping("/home")
    public String homeLama() {
        return "redirect:/";
    }

    @GetMapping("/contact")
    public String kontakLama() {
        return "redirect:/kontak";
    }
}
