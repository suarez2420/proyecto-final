package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "tipos")
public class TiposModel {

    @Id
    @Column(name = "CODITIPO")
    private Integer coditipo;

    @Column(name = "NOMBRE", nullable = false, length = 40)
    private String nombre;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    @Column(name = "SW", nullable = false)
    private Integer sw;
}