
package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.TipotexModel;
import com.example.ProyectoSuarez.model.TipotexId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TipotexRepo extends JpaRepository<TipotexModel, TipotexId> {

    List<TipotexModel> findByCodt(Integer codt);

    Optional<TipotexModel> findByCodtAndCoditipo(
            Integer codt,
            Integer coditipo
    );
}
