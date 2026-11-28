
package com.example.ProyectoSuarez.model.Dto;

import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TextosDTO {

    private Integer codt;

    private String titulo;

    private String resumen;

    private String isbn;

    private Integer edicion;

    private LocalDate fechapub;

    private Integer estado;

    // Relaciones
    private Integer coda;
    private Integer code;
    private Integer coditipo;

    // Documento digital
    private String docum;

    // Datos para mostrar
    private String nombreArea;
    private String nombreEditorial;
    private String nombreTipo;

    // Autores
    private List<Integer> autoresIds;
}
