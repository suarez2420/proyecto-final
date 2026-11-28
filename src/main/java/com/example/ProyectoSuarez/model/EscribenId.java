package com.example.ProyectoSuarez.model;

import java.io.Serializable;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@EqualsAndHashCode
public class EscribenId implements Serializable {
    private Integer coda;
    private Integer codt;
}