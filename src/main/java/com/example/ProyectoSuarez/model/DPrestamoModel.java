package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "dprestamo")
public class DPrestamoModel {

    @EmbeddedId
    private DPrestamoId id;
    @Column(name = "ESTADO", nullable = false)
    private Integer estado;
}