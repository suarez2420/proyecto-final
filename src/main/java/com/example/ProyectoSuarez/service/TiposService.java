package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.TiposModel;
import com.example.ProyectoSuarez.model.Dto.TiposDTO;
import com.example.ProyectoSuarez.repository.TiposRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TiposService {

    @Autowired private TiposRepo tiposRepo;

    @Transactional(readOnly = true)
    public List<TiposDTO> listar(String filtro, Integer estado) {
        return tiposRepo.findAll().stream()
                .filter(t -> filtro == null || t.getNombre().toLowerCase().contains(filtro.toLowerCase()))
                .filter(t -> estado == null || t.getEstado().equals(estado))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TiposDTO crear(TiposDTO dto) {
        // 👇 VALIDACIÓN
        if (tiposRepo.existsByNombreIgnoreCase(dto.getNombre().trim())) {
            throw new RuntimeException("Ya existe un tipo con ese nombre");
        }

        Integer nuevoCod = tiposRepo.findAll().stream().mapToInt(TiposModel::getCoditipo).max().orElse(0) + 1;
        TiposModel tipo = TiposModel.builder()
                .coditipo(nuevoCod)
                .nombre(dto.getNombre().trim())
                .estado(1)
                .sw(dto.getSw() != null ? dto.getSw() : 0)
                .build();
        tiposRepo.save(tipo);
        return toDTO(tipo);
    }

    @Transactional
    public TiposDTO modificar(Integer coditipo, TiposDTO dto) {
        TiposModel tipo = tiposRepo.findById(coditipo).orElseThrow(() -> new RuntimeException("Tipo no encontrado"));

        // 👇 VALIDACIÓN
        TiposModel existente = tiposRepo.findByNombreIgnoreCase(dto.getNombre().trim());
        if (existente != null && !existente.getCoditipo().equals(coditipo)) {
            throw new RuntimeException("Ya existe otro tipo con ese nombre");
        }

        tipo.setNombre(dto.getNombre().trim());
        if (dto.getSw() != null) tipo.setSw(dto.getSw());
        tiposRepo.save(tipo);
        return toDTO(tipo);
    }

    @Transactional
    public void darDeBaja(Integer coditipo) {
        TiposModel tipo = tiposRepo.findById(coditipo).orElseThrow(() -> new RuntimeException("Tipo no encontrado"));
        tipo.setEstado(0);
        tiposRepo.save(tipo);
    }

    @Transactional
    public void habilitar(Integer coditipo) {
        TiposModel tipo = tiposRepo.findById(coditipo).orElseThrow(() -> new RuntimeException("Tipo no encontrado"));
        tipo.setEstado(1);
        tiposRepo.save(tipo);
    }

    private TiposDTO toDTO(TiposModel t) {
        return TiposDTO.builder().coditipo(t.getCoditipo()).nombre(t.getNombre()).estado(t.getEstado()).sw(t.getSw()).build();
    }
}