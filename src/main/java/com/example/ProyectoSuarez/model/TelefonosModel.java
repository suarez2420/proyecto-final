package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

import java.io.Serializable;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "telefonos")
@IdClass(TelefonosId.class)
public class TelefonosModel {

    @Id
    @Column(name = "CODPER")
    private Integer codper;

    @Id
    @Column(name = "NUMERO", length = 20)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CODPER", insertable = false, updatable = false)
    private PersonasModel persona;
}