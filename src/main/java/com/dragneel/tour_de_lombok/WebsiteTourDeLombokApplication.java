package com.dragneel.tour_de_lombok;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class WebsiteTourDeLombokApplication {
	public static void main(String[] args) {
		SpringApplication.run(WebsiteTourDeLombokApplication.class, args);
	}
}
