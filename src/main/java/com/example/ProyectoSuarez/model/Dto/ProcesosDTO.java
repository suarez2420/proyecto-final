package com.example.ProyectoSuarez.model.Dto;

import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class ProcesosDTO {
    private Integer cod;
    private String nombre;
    private String enlace;
    private Integer estado;
}