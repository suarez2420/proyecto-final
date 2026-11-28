package com.example.ProyectoSuarez.repository;
import com.example.ProyectoSuarez.model.RolesModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RolesRepo extends JpaRepository<RolesModel, Integer> {

    @Query("""
        SELECT r
        FROM RolesModel r
        WHERE (:estado IS NULL OR r.estado = :estado)
          AND (
              :nombre IS NULL
              OR LOWER(r.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))
          )
        ORDER BY r.codr ASC
    """)
    List<RolesModel> buscarRoles(
            @Param("nombre") String nombre,
            @Param("estado") Integer estado
    );

    boolean existsByNombreIgnoreCase(String nombre);

    boolean existsByNombreIgnoreCaseAndCodrNot(
            String nombre,
            Integer codr
    );
}