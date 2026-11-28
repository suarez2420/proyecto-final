package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.EjemplaresModel;
import com.example.ProyectoSuarez.model.Dto.EjemplarBusquedaDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface EjemplaresRepo extends JpaRepository<EjemplaresModel, Integer> {

    List<EjemplaresModel> findByDisponibleAndEstado(Integer disponible, Integer estado);

    @Query(value = "SELECT " +
            "e.codinv AS codinv, " +
            "t.titulo AS titulo, " +
            "STRING_AGG(DISTINCT au.nombre || ' ' || COALESCE(au.ap, ''), ', ') AS autores, " +
            "ed.nombre AS editorial, " +
            "t.fechapub AS fechaPub, " +
            "a.nombre AS area, " +
            "ti.nombre AS tipo, " +
            "MAX(tx.docum) AS documento " +
            "FROM ejemplares e " +
            "JOIN textos t ON e.codt = t.codt " +
            "JOIN tipotex tx ON t.codt = tx.codt " +
            // 👇 CORRECCIÓN AQUÍ: ti.coditipo en vez de ti.codtipo
            "JOIN tipos ti ON tx.coditipo = ti.coditipo " +
            "JOIN areas a ON t.coda = a.coda " +
            "JOIN editoriales ed ON t.code = ed.code " +
            "LEFT JOIN escriben esc ON t.codt = esc.codt " +
            "LEFT JOIN autores au ON esc.coda = au.coda " +
            "WHERE ti.sw = 1 AND e.estado = 1 " +
            "AND (:titulo IS NULL OR t.titulo ILIKE CONCAT('%', :titulo, '%')) " +
            "AND (:autor IS NULL OR au.nombre ILIKE CONCAT('%', :autor, '%') OR au.ap ILIKE CONCAT('%', :autor, '%')) " +
            "AND (:coda IS NULL OR t.coda = :coda) " +
            "AND (:code IS NULL OR t.code = :code) " +
            "AND (:codtipo IS NULL OR tx.coditipo = :codtipo) " +
            "GROUP BY e.codinv, t.titulo, ed.nombre, t.fechapub, a.nombre, ti.nombre " +
            "ORDER BY t.titulo ASC",
            nativeQuery = true)
    List<EjemplarBusquedaDTO> buscarEjemplares(
            @Param("titulo") String titulo,
            @Param("autor") String autor,
            @Param("coda") Integer coda,
            @Param("code") Integer code,
            @Param("codtipo") Integer codtipo
    );
}