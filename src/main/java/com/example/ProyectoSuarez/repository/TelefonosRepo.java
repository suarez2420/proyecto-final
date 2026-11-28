package com.example.ProyectoSuarez.repository;

import com.example.ProyectoSuarez.model.TelefonosId;
import com.example.ProyectoSuarez.model.TelefonosModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TelefonosRepo extends JpaRepository<TelefonosModel, TelefonosId> {
    List<TelefonosModel> findByCodper(Integer codper);
    void deleteByCodper(Integer codper);
}