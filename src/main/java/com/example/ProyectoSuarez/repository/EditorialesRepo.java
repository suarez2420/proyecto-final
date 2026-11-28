package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.EditorialesModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EditorialesRepo extends JpaRepository<EditorialesModel, Integer> {

    // 👇 NUEVO: Busca si el nombre ya existe (ignorando mayúsculas/minúsculas)
    boolean existsByNombreIgnoreCase(String nombre);

    // 👇 NUEVO: Lo busca para cuando queramos modificar
    EditorialesModel findByNombreIgnoreCase(String nombre);
}