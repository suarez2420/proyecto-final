package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Entity
@Table(name = "mdevol")
public class MDevolModel {

    @Id
    @Column(name = "codip")
    private Integer codip;

    @Column(name = "fecha")
    private LocalDate fecha;

    @Column(name = "estado")
    private Integer estado;

    @Column(name = "login", length = 15)
    private String login;

    // 👇 ELIMINAMOS LA RELACIÓN @OneToOne PARA EVITAR EL ERROR DEL IDENTIFICADOR NULL
}