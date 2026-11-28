package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "datos")
public class DatosModel {

    @Id
    @Column(name = "CI")
    private Integer ci;

    @OneToOne
    @JoinColumn(name = "CODPER", nullable = false, unique = true)
    private PersonasModel persona;
}