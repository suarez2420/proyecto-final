package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.EscribenId;
import com.example.ProyectoSuarez.model.EscribenModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EscribenRepo extends JpaRepository<EscribenModel, EscribenId> {
}