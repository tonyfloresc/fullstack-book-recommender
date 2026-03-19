package com.capstone.book.configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger / OpenAPI configuration for the application.
 * Defines the basic metadata for the API documentation.
 */
@Configuration
public class SwaggerConfig {

    /**
     * Configures the OpenAPI specification shown in Swagger UI.
     */
    @Bean
    public OpenAPI api() {
        return new OpenAPI()
                .info(new Info()
                        .title("Book Finder API") // API title displayed in Swagger UI
                        .description("CRUD APIs for BookRecommender") // Short API description
                        .version("1.0.0")); // API version
    }
}