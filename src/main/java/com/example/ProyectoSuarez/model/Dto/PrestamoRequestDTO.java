package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class PrestamoRequestDTO {
    private LocalDate fecha;
    private LocalDate fini;
    private LocalDate ffin;
    private Integer tipopres;

    // 👇 La variable debe ser Integer para que Lombok cree un getCodper() que devuelva Integer
    private Integer codper;

    private List<Integer> ejemplaresIds;
}