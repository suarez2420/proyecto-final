package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "ejemplares")
public class EjemplaresModel {

    @Id
    @Column(name = "CODINV")
    private Integer codinv;

    @Column(name = "DISPONIBLE", nullable = false)
    private Integer disponible; // 1 = Libre, 0 = Ocupado

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    // Relación con Textos (Muchos ejemplares de 1 texto)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CODT", nullable = false)
    private TextosModel texto;

    @Column(name = "PER_RESP", nullable = false, length = 15)
    private String perResp; // Login de quien registró el ejemplar

    @Column(name = "PER_ANULA", length = 15)
    private String perAnula; // Login de quien anuló
}