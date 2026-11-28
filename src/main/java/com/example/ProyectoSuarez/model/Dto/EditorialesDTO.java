package com.example.ProyectoSuarez.model.Dto;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class EditorialesDTO {
    private Integer code;
    private String nombre;
    private Integer estado;
}