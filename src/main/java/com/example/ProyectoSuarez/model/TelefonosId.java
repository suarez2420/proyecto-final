package com.example.ProyectoSuarez.model;

import java.io.Serializable;
import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor
@EqualsAndHashCode
public class TelefonosId implements Serializable {
    private Integer codper;
    private String numero;
}