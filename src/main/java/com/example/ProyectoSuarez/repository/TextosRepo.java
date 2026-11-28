package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.TextosModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TextosRepo extends JpaRepository<TextosModel, Integer> {
}