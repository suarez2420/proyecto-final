package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class MenuDTO {
    private Integer codM;
    private String nombre;
    private Integer estado;
    private List<ProcesosDTO> procesos;
}