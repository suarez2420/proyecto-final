package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "escriben")
@IdClass(EscribenId.class)
public class EscribenModel {

    @Id
    @Column(name = "CODA")
    private Integer coda;

    @Id
    @Column(name = "CODT")
    private Integer codt;


}