package com.example.ProyectoSuarez.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@EqualsAndHashCode(exclude = {"roles", "persona"})
@ToString(exclude = {"roles", "persona"})
@Table(name = "usuarios")
public class UsuarioE implements UserDetails {

    @Id
    @Column(name = "LOGIN")
    private String username;

    @Column(name = "PASSWORD")
    private String password;

    @Column(name = "ESTADO")
    private int estado;

    @OneToOne
    @JoinColumn(name = "CODPER")
    private PersonasModel persona;

    // =========================================================
    // Relación Usuarios ↔ Roles (tabla ROLUSU)
    // =========================================================
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "rolusu",
            joinColumns = @JoinColumn(name = "LOGIN"),
            inverseJoinColumns = @JoinColumn(name = "CODR")
    )
    private List<RolesModel> roles;

    // =========================================================
    // getAuthorities() — ahora lee los roles reales de la BD
    // =========================================================
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (roles == null || roles.isEmpty()) {
            return List.of(new SimpleGrantedAuthority("ROLE_USER"));
        }
        return roles.stream()
                // Sin .toUpperCase()
                .map(r -> new SimpleGrantedAuthority("ROLE_" + r.getNombre()))
                .collect(Collectors.toList());
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return estado == 1;
    }
}