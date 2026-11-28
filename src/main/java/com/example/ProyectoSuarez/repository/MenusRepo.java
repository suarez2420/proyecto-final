package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.MenusModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MenusRepo extends JpaRepository<MenusModel, Integer> {
    List<MenusModel> findByNombreContainingIgnoreCase(String nombre);
}