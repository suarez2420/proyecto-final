package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class PrestamoResponseDTO {
    private Integer codip;
    private LocalDate fecha;
    private LocalDate fini;
    private LocalDate ffin;
    private Integer tipopres;
    private Integer estado;

    private Integer ci;      // Por si el alumno tiene cédula
    private Integer codper;  // 👈 AGREGADO: El código de la persona

    private String nombreEstudiante;
    private List<DetallePrestamoDTO> detalle;

    @Getter @Setter
    @AllArgsConstructor @NoArgsConstructor @Builder
    public static class DetallePrestamoDTO {
        private Integer codinv;
        private String tituloEjemplar;
        private Integer estado;
    }
}