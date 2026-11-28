package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class DevolucionRequestDTO {
    private Integer codip;
    private List<Integer> ejemplaresDevueltos;
    private String loginUsuario;
}