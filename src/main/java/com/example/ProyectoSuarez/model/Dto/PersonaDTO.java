package com.example.ProyectoSuarez.model.Dto;

import lombok.*;
import java.util.List;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class PersonaDTO {
    private Integer codper;
    private String  nombre;
    private String  ap;
    private String  am;
    private Character genero;
    private Integer estado;
    private Character tipoper;
    private String  foto;
    private Integer ci;
    private List<String> telefonos;
    private Boolean tieneAcceso;
    private String username;

}