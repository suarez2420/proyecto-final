package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
@AllArgsConstructor @NoArgsConstructor @Builder
@Table(name = "personas")
public class PersonasModel {

    @Id
    @Column(name = "CODPER")
    private Integer codper;

    @Column(name = "NOMBRE", nullable = false, length = 60)
    private String nombre;

    @Column(name = "AP", length = 40)
    private String ap;

    @Column(name = "AM", length = 40)
    private String am;

    @Column(name = "GENERO", nullable = false, length = 1)
    private Character genero;

    @Column(name = "ESTADO", nullable = false)
    private Integer estado;

    @Column(name = "TIPOPER", nullable = false, length = 1)
    private Character tipoper;

    @Column(name = "FOTO", length = 40)
    private String foto;

    // 🆕 Relación con DATOS (cédula) 1:1
    @OneToOne(mappedBy = "persona", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private DatosModel datos;

    // 🆕 Relación con TELEFONOS 1:N
    @OneToMany(mappedBy = "persona", cascade = CascadeType.ALL,
            orphanRemoval = true, fetch = FetchType.LAZY)
    private java.util.List<TelefonosModel> telefonos;
}
