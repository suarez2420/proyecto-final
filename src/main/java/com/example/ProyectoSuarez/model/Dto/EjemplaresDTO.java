package com.example.ProyectoSuarez.model.Dto;

import lombok.*;

@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
public class EjemplaresDTO {
    private Integer codinv;     // Código de inventario
    private Integer disponible; // 1 = Libre, 0 = Ocupado
    private Integer estado;     // 1 = Activo, 0 = Baja
    private Integer codt;       // FK del Texto
    private String tituloTexto; // Para mostrar en la tabla
    private String documento;

}