package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "autores")
public class AutoresModel {

    @Id
    @Column(name = "CODA")
    private Integer coda;

    @Column(name = "NOMBRE", nullable = false, length = 60)
    private String nombre;

    @Column(name = "AP", length = 40)
    private String ap;

    @Column(name = "AM", length = 40)
    private String am;

    @Column(name = "GENERO")
    private Character genero;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;
}