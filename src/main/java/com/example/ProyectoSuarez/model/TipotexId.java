package com.example.ProyectoSuarez.model;

import java.io.Serializable;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@EqualsAndHashCode
public class TipotexId implements Serializable {
    private Integer codt;
    private Integer coditipo;
}