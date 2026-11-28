package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.MPrestamoModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface MPrestamoRepo extends JpaRepository<MPrestamoModel, Integer> {

    @Query("SELECT DISTINCT m FROM MPrestamoModel m " +
            "JOIN m.datos d JOIN d.persona p " +
            "WHERE (:estado IS NULL OR m.estado = :estado) " +
            "AND (CAST(:fechaInicio AS date) IS NULL OR m.fecha >= :fechaInicio) " +
            "AND (CAST(:fechaFin AS date) IS NULL OR m.fecha <= :fechaFin) " +
            "AND (:estudiante IS NULL OR :estudiante = '' OR " +
            "     LOWER(p.nombre) LIKE LOWER(CONCAT('%', CAST(:estudiante AS string), '%')) OR " +
            "     LOWER(p.ap) LIKE LOWER(CONCAT('%', CAST(:estudiante AS string), '%'))) " +
            "ORDER BY m.codip DESC")
    List<MPrestamoModel> buscarConFiltros(
            @Param("estado") Integer estado,
            @Param("fechaInicio") LocalDate fechaInicio,
            @Param("fechaFin") LocalDate fechaFin,
            @Param("estudiante") String estudiante
    );

    List<MPrestamoModel> findByDatos_Persona_CodperOrderByFechaDesc(Integer codper);
}