package com.example.ProyectoSuarez.repository;
import com.example.ProyectoSuarez.model.ProcesosModel;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ProcesosRepo extends JpaRepository<ProcesosModel, Integer> {
}