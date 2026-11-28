package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.DPrestamoId;
import com.example.ProyectoSuarez.model.DPrestamoModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DPrestamoRepo extends JpaRepository<DPrestamoModel, DPrestamoId> {
}