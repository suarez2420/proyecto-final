package com.example.ProyectoSuarez.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;
import java.io.Serializable;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@EqualsAndHashCode
@Embeddable
public class DDevolId implements Serializable {

    @Column(name = "codip")
    private Integer codip;

    @Column(name = "codinv")
    private Integer codinv;
}