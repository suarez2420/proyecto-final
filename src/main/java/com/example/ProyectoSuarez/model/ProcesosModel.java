package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "procesos")
public class ProcesosModel {

    @Id
    @Column(name = "CODP")
    private Integer cod;

    @Column(name = "NOMBRE", nullable = false, length = 40)
    private String nombre;

    @Column(name = "ENLACE", nullable = false, length = 60)
    private String enlace;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    // Lado inverso de MEPRO
    @ManyToMany(mappedBy = "procesos", fetch = FetchType.LAZY)
    private List<MenusModel> menus;
}