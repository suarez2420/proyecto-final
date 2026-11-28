package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.time.LocalDate;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@Builder
public class EjemplarBusquedaDTO {
    private Integer codinv;
    private String titulo;
    private String autores;
    private String editorial;
    private LocalDate fechaPub;
    private String area;
    private String tipo;
    private String documento; // Nombre del archivo PDF
}