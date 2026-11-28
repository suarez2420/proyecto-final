package com.example.ProyectoSuarez.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
import java.io.Serializable;

@Embeddable
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@EqualsAndHashCode
public class DPrestamoId implements Serializable {

    @Column(name = "CODIP")
    private Integer codip;

    @Column(name = "CODINV")
    private Integer codinv;
}