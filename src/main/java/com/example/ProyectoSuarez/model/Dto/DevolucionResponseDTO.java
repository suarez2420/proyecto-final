package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class DevolucionResponseDTO {
    private Integer codip;
    private LocalDate fecha;
    private Integer estado; // 1=Activo, 0=Anulado
    private String nombreEstudiante;
    private List<DetalleDTO> detalle;

    @Getter @Setter
    @AllArgsConstructor @NoArgsConstructor @Builder
    public static class DetalleDTO {
        private Integer codinv;
        private String tituloEjemplar;
    }
}