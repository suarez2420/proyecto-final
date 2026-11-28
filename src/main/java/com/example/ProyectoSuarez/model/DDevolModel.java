package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Entity
@Table(name = "ddevol")
public class DDevolModel {

    @EmbeddedId
    private DDevolId id;

    // 👇 ELIMINAMOS LAS RELACIONES @ManyToOne PARA INSERTAR DIRECTO CON EL ID
}