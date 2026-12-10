package com.dragneel.tour_de_lombok;

import com.dragneel.tour_de_lombok.Config.TourProperties;
import com.dragneel.tour_de_lombok.Model.Foto;
import com.dragneel.tour_de_lombok.Model.Paket;
import com.dragneel.tour_de_lombok.Model.Wisata;
import com.dragneel.tour_de_lombok.Service.DataService;
import com.dragneel.tour_de_lombok.Service.WaService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class WebsiteTourDeLombokApplicationTests {

	@Autowired
	private MockMvc mvc;
	@Autowired
	private DataService data;
	@Autowired
	private ObjectMapper mapper;

	@Test
	void semuaHalamanTerbuka() throws Exception {
		for (String h : new String[]{"/", "/wisata", "/paket", "/oleh-oleh", "/kontak", "/kredit-foto", "/destination/all"}) {
			mvc.perform(get(h)).andExpect(status().isOk());
		}
		for (Wisata w : data.semuaWisata()) {
			mvc.perform(get("/wisata/" + w.slug())).andExpect(status().isOk());
		}
		for (Paket p : data.semuaPaket()) {
			mvc.perform(get("/paket/" + p.slug())).andExpect(status().isOk());
		}
		mvc.perform(get("/wisata/tidak-ada")).andExpect(status().isNotFound());
	}

	@Test
	void alamatLamaDialihkan() throws Exception {
		mvc.perform(get("/home")).andExpect(redirectedUrl("/"));
		mvc.perform(get("/contact")).andExpect(redirectedUrl("/kontak"));
		mvc.perform(get("/destination/tour")).andExpect(redirectedUrl("/wisata"));
		mvc.perform(get("/destination/detail/3")).andExpect(redirectedUrl("/wisata/gunung-rinjani"));
		mvc.perform(get("/destination/detail/101")).andExpect(redirectedUrl("/oleh-oleh"));
	}

	/** Menangkap salah ketik di wisata.json dan paket.json sebelum sampai ke pengunjung. */
	@Test
	void isiJsonSalingCocok() throws Exception {
		JsonNode titik = mapper.readTree(new ClassPathResource("static/peta/rute.json").getInputStream()).path("titik");
		String rambu = new ClassPathResource("static/rambu.svg").getContentAsString(StandardCharsets.UTF_8);

		for (Wisata w : data.semuaWisata()) {
			assertThat(titik.has(w.titik())).as("titik %s di %s", w.titik(), w.slug()).isTrue();
			assertThat(titik.has(w.pin())).as("pin %s di %s", w.pin(), w.slug()).isTrue();
			assertThat(DataService.WILAYAH).contains(w.wilayah());
			w.foto().forEach(f -> adaFoto(f, w.slug()));
			w.fasilitas().forEach(f -> assertThat(rambu).as("fasilitas %s", f).contains("id=\"" + f + "\""));
			w.catatan().forEach(c -> assertThat(rambu).as("rambu %s", c.rambu()).contains("id=\"" + c.rambu() + "\""));
		}
		for (Paket p : data.semuaPaket()) {
			adaFoto(p.foto(), p.slug());
			p.hari().forEach(h -> h.singgah().forEach(s -> {
				assertThat(titik.has(s.titik())).as("titik %s di paket %s", s.titik(), p.slug()).isTrue();
				if (s.wisata() != null) {
					assertThat(data.wisata(s.wisata())).as("wisata %s di paket %s", s.wisata(), p.slug()).isPresent();
				}
			}));
		}
	}

	private void adaFoto(Foto f, String di) {
		for (String ukuran : new String[]{"800", "1600"}) {
			assertThat(new ClassPathResource("static/foto/" + f.file() + "-" + ukuran + ".webp").exists())
					.as("foto %s-%s di %s", f.file(), ukuran, di).isTrue();
		}
	}

	@Test
	void nomorWaDisamakan() {
		TourProperties lokal = new TourProperties("Tour", "0812-3456-7890", "", "@tour", "", "");
		assertThat(lokal.wa()).isEqualTo("6281234567890");
		assertThat(lokal.waTampil()).isEqualTo("0812-3456-7890");
		assertThat(lokal.instagram()).isEqualTo("tour");
		assertThat(new TourProperties("Tour", "+62 812 3456 7890", "", "", "", "").wa()).isEqualTo("6281234567890");
		assertThat(new WaService(lokal).umum()).startsWith("https://wa.me/6281234567890?text=Halo%20Tour");
	}
}
