package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.DatosModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DatosRepo extends JpaRepository<DatosModel, Integer> {


    Optional<DatosModel> findByPersona_Codper(Integer codper);

    @Modifying
    @Query(value = "DELETE FROM datos WHERE codper = :codper", nativeQuery = true)
    void deleteByCodperNative(@Param("codper") Integer codper);

    @Modifying
    @Query(value = "INSERT INTO datos (ci, codper) VALUES (:ci, :codper)", nativeQuery = true)
    void insertDatosNative(@Param("ci") Integer ci, @Param("codper") Integer codper);

    @Modifying
    @Query(value = "UPDATE datos SET ci = :newCi WHERE codper = :codper", nativeQuery = true)
    void updateCiNative(@Param("codper") Integer codper, @Param("newCi") Integer newCi);


}