package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.MDevolModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MDevolRepo extends JpaRepository<MDevolModel, Integer> {
    // 👇 Para listar las devoluciones por estado (Activos, Bajas, Todos)
    List<MDevolModel> findByEstado(Integer estado);
}