package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "tipotex")
@IdClass(TipotexId.class)
public class TipotexModel {

    @Id
    @Column(name = "CODT")
    private Integer codt;

    @Id
    @Column(name = "CODITIPO")
    private Integer coditipo;

    @Column(name = "DOCUM", length = 200)
    private String docum;
}