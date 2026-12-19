package com.akesha.realestate.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI akeshaOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Akesha Real Estate API")
                .version("v1")
                .description("Property listings and administration API for Akesha Real Estate.")
                .contact(new Contact().name("Akesha Real Estate")));
    }
}
