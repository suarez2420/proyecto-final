package com.example.ProyectoSuarez.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Para las fotos de los usuarios
        registry.addResourceHandler("/fotos/**")
                .addResourceLocations("file:uploads/fotos/");

        // Para los documentos digitales de los textos
        registry.addResourceHandler("/documentos/**")
                .addResourceLocations("file:uploads/documentos/");
    }
}