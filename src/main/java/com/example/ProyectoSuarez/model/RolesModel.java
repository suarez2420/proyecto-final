package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "roles")
public class RolesModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CODR")
    private Integer codr;

    @Column(name = "NOMBRE", nullable = false, length = 40)
    private String nombre;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "rolme",
            joinColumns = @JoinColumn(name = "CODR"),
            inverseJoinColumns = @JoinColumn(name = "CODM")
    )
    private List<MenusModel> menus;

    @ManyToMany(mappedBy = "roles", fetch = FetchType.LAZY)
    private List<UsuarioE> usuarios;
}