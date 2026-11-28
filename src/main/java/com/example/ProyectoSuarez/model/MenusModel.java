package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "menus")
public class MenusModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // 👈 AGREGA ESTA LÍNEA
    @Column(name = "CODM")
    private Integer codm;

    @Column(name = "NOMBRE", nullable = false, length = 40)
    private String nombre;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    @ManyToMany(mappedBy = "menus", fetch = FetchType.LAZY)
    private List<RolesModel> roles;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "mepro",
            joinColumns = @JoinColumn(name = "CODM"),
            inverseJoinColumns = @JoinColumn(name = "CODP")
    )
    private List<ProcesosModel> procesos;
}