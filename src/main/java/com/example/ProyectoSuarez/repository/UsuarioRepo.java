package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.UsuarioE;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UsuarioRepo extends JpaRepository<UsuarioE, String> {

    boolean existsByUsername(String username);

    Optional<UsuarioE> findByUsername(String username);

    Optional<UsuarioE> findByPersona_Codper(Integer codper);

    // Cargar usuario y roles juntos
    @Query("""
        SELECT DISTINCT u
        FROM UsuarioE u
        LEFT JOIN FETCH u.roles
        WHERE u.username = :username
    """)
    Optional<UsuarioE> buscarUsuarioConRoles(
            @Param("username") String username
    );
}