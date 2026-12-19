package com.akesha.realestate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AkeshaRealEstateApplication {

    public static void main(String[] args) {
        SpringApplication.run(AkeshaRealEstateApplication.class, args);
    }
}
