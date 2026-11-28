package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate; // 👈 IMPORTANTE: Cambiamos Date por LocalDate

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "textos")
public class TextosModel {

    @Id
    @Column(name = "CODT")
    private Integer codt;

    @Column(name = "TITULO", nullable = false, length = 150)
    private String titulo;
    @Column(name = "ESTADO")
    private Integer estado;

    @Column(name = "RESUMEN", length = 1000)
    private String resumen;

    @Column(name = "ISBN", length = 20)
    private String isbn;

    @Column(name = "EDICION")
    private Integer edicion;

    @Column(name = "FECHAPUB")
    // ❌ ELIMINAMOS: @Temporal(TemporalType.DATE)
    private LocalDate fechapub; // 👈 Ahora es LocalDate

    // Relación con Areas (Muchos textos pertenecen a 1 área)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CODA", nullable = false)
    private AreasModel area;

    // Relación con Editoriales (Muchos textos de 1 editorial)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CODE", nullable = false)
    private EditorialesModel editorial;
}