package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.AreasModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AreasRepo extends JpaRepository<AreasModel, Integer> {

    boolean existsByNombreIgnoreCase(String nombre);
    AreasModel findByNombreIgnoreCase(String nombre);
}