package com.example.ProyectoSuarez.model.Dto;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class TiposDTO {
    private Integer coditipo;
    private String nombre;
    private Integer estado;
    private Integer sw;
}