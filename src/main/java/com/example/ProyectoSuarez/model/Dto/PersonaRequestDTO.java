package com.example.ProyectoSuarez.model.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class PersonaRequestDTO {

    private Integer ci;              // opcional

    @NotBlank(message = "El nombre es obligatorio")
    private String nombre;

    private String ap;
    private String am;

    @NotNull(message = "El género es obligatorio")
    private Character genero;

    @NotNull(message = "El tipo de persona es obligatorio")
    private Character tipoper;

    private String foto;

    private List<String> telefonos;
}