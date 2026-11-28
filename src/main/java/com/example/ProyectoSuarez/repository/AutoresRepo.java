package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.AutoresModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AutoresRepo extends JpaRepository<AutoresModel, Integer> {
    Optional<AutoresModel> findByNombreIgnoreCaseAndApIgnoreCaseAndAmIgnoreCase(String nombre, String ap, String am);
}