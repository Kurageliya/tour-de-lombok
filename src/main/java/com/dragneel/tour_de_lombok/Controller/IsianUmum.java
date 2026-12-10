package com.dragneel.tour_de_lombok.Controller;

import com.dragneel.tour_de_lombok.Config.TourProperties;
import com.dragneel.tour_de_lombok.Service.JarakService;
import com.dragneel.tour_de_lombok.Service.WaService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

import java.time.Year;

/** Nilai yang dipakai semua halaman: kontak, pembuat tautan WA, jarak. */
@ControllerAdvice(annotations = Controller.class)
public class IsianUmum {

    private final TourProperties tour;
    private final WaService wa;
    private final JarakService jarak;

    public IsianUmum(TourProperties tour, WaService wa, JarakService jarak) {
        this.tour = tour;
        this.wa = wa;
        this.jarak = jarak;
    }

    @ModelAttribute("tour")
    public TourProperties tour() {
        return tour;
    }

    @ModelAttribute("wa")
    public WaService wa() {
        return wa;
    }

    @ModelAttribute("jarak")
    public JarakService jarak() {
        return jarak;
    }

    @ModelAttribute("tahun")
    public int tahun() {
        return Year.now().getValue();
    }

    /** Alamat halaman tanpa context path, untuk menandai menu yang aktif. */
    @ModelAttribute("halaman")
    public String halaman(HttpServletRequest req) {
        String p = req.getRequestURI().substring(req.getContextPath().length());
        return p.isEmpty() ? "/" : p;
    }
}
