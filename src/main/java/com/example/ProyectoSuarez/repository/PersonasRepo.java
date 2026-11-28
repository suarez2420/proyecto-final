package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.PersonasModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PersonasRepo extends JpaRepository<PersonasModel, Integer> {

    // 👇 TRAE SOLO PERSONAS CON REGISTRO EN DATOS (CON CI) Y ESTADO ACTIVO
    @Query("SELECT p FROM PersonasModel p WHERE p.datos IS NOT NULL AND p.estado = 1")
    List<PersonasModel> findPersonasConCi();
}