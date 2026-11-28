package com.example.ProyectoSuarez.model.Dto;

import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class RolDTO {
    private Integer codr;
    private String nombre;
    private Integer estado;
}
