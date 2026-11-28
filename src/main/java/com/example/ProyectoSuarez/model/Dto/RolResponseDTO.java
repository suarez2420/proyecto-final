package com.example.ProyectoSuarez.model.Dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RolResponseDTO {

    private Integer codr;
    private String nombre;
    private Integer estado;
}