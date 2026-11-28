package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.DDevolId;
import com.example.ProyectoSuarez.model.DDevolModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DDevolRepo extends JpaRepository<DDevolModel, DDevolId> {
    // 👇 Para buscar los libros de una devolución específica
    List<DDevolModel> findByIdCodip(Integer codip);
}