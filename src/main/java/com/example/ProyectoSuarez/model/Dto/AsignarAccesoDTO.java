package com.example.ProyectoSuarez.model.Dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class AsignarAccesoDTO {

    @NotNull(message = "El código de persona es obligatorio")
    private Integer codper;

    @NotBlank(message = "El nombre de usuario es obligatorio")
    private String username;

    @NotBlank(message = "El password es obligatorio")
    private String password;

    @NotBlank(message = "Debe repetir el password")
    private String repetirPassword;
}