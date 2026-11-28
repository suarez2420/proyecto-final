package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.TiposModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TiposRepo extends JpaRepository<TiposModel, Integer> {
    boolean existsByNombreIgnoreCase(String nombre);
    TiposModel findByNombreIgnoreCase(String nombre);
}