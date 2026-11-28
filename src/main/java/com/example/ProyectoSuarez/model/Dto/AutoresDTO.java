package com.example.ProyectoSuarez.model.Dto;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class AutoresDTO {
    private Integer coda;
    private String nombre;
    private String ap;
    private String am;
    private Character genero;
    private Integer estado;
}