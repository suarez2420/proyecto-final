package com.example.ProyectoSuarez.model.Dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class CambiarPasswordDTO {

    @NotBlank(message = "El login del usuario es obligatorio")
    private String login; // 👈 AGREGAMOS ESTO

    @NotBlank(message = "El password es obligatorio")
    private String password;

    @NotBlank(message = "Debe repetir el password")
    private String repetirPassword;
}