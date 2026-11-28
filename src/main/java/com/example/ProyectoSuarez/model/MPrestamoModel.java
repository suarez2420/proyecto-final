package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "mprestamo")
public class MPrestamoModel {

    @Id
    @Column(name = "CODIP")
    private Integer codip;

    @Column(name = "FECHA", nullable = false)
    private LocalDate fecha;

    @Column(name = "FINI", nullable = false)
    private LocalDate fini;

    @Column(name = "FFIN", nullable = false)
    private LocalDate ffin;

    @Column(name = "TIPOPRES", nullable = false)
    private Integer tipopres;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    // 👇 ESTO ERA LO QUE FALTABA
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "CI", nullable = false)
    private DatosModel datos;

    @Column(name = "LOGIN", nullable = false, length = 15)
    private String login;
}