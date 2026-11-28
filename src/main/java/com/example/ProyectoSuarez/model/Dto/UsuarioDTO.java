package com.example.ProyectoSuarez.model.Dto;

import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class UsuarioDTO {
    private String  username;
    private Integer estado;
    private String login;
    private Integer codper;
    private String  nombreCompleto;
}