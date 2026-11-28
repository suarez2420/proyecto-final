package com.example.ProyectoSuarez.model.Dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class AuthResponseDTO {
    private String fecha;
    private String cedula;
    private String user;
    private String token;
    private String username;
    private String message;
    private boolean status;
    private String foto;

}