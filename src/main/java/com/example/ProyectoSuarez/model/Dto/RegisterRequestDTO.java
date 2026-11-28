package com.example.ProyectoSuarez.model.Dto;

import com.example.ProyectoSuarez.enumeration.RolE;

import jakarta.validation.constraints.NotBlank;
//import com.tuempresa.tuproyecto.entity.RolE;
//import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequestDTO {

    @NotBlank(message = "El nombre de usuario es obligatorio.")
    private String username;

    @NotBlank(message = "La contraseña es obligatoria.")
    private String password;

    @NotNull(message = "El codigo de persona es obligatorio.")
    private Integer codper;


}
