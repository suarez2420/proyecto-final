package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.AutoresModel;
import com.example.ProyectoSuarez.model.Dto.AutoresDTO;
import com.example.ProyectoSuarez.repository.AutoresRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AutoresService {

    @Autowired private AutoresRepo autoresRepo;

    @Transactional(readOnly = true)
    public List<AutoresDTO> listar(String filtro, Integer estado) {
        return autoresRepo.findAll().stream()
                .filter(a -> filtro == null ||
                        (a.getNombre() != null && a.getNombre().toLowerCase().contains(filtro.toLowerCase())) ||
                        (a.getAp() != null && a.getAp().toLowerCase().contains(filtro.toLowerCase())) ||
                        (a.getAm() != null && a.getAm().toLowerCase().contains(filtro.toLowerCase())))
                .filter(a -> estado == null || a.getEstado().equals(estado))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public AutoresDTO crear(AutoresDTO dto) {
        // Normalizar campos nulos a vacíos
        String ap = dto.getAp() != null ? dto.getAp().trim() : "";
        String am = dto.getAm() != null ? dto.getAm().trim() : "";

        // 👇 VALIDACIÓN
        if (autoresRepo.findByNombreIgnoreCaseAndApIgnoreCaseAndAmIgnoreCase(dto.getNombre().trim(), ap, am).isPresent()) {
            throw new RuntimeException("Ya existe un autor con ese nombre completo");
        }

        Integer nuevoCod = autoresRepo.findAll().stream().mapToInt(AutoresModel::getCoda).max().orElse(0) + 1;
        AutoresModel autor = AutoresModel.builder()
                .coda(nuevoCod)
                .nombre(dto.getNombre().trim())
                .ap(ap)
                .am(am)
                .genero(dto.getGenero())
                .estado(1)
                .build();
        autoresRepo.save(autor);
        return toDTO(autor);
    }

    @Transactional
    public AutoresDTO modificar(Integer coda, AutoresDTO dto) {
        AutoresModel autor = autoresRepo.findById(coda).orElseThrow(() -> new RuntimeException("Autor no encontrado"));

        String ap = dto.getAp() != null ? dto.getAp().trim() : "";
        String am = dto.getAm() != null ? dto.getAm().trim() : "";

        // 👇 VALIDACIÓN
        AutoresModel existente = autoresRepo.findByNombreIgnoreCaseAndApIgnoreCaseAndAmIgnoreCase(dto.getNombre().trim(), ap, am).orElse(null);
        if (existente != null && !existente.getCoda().equals(coda)) {
            throw new RuntimeException("Ya existe otro autor con ese nombre completo");
        }

        autor.setNombre(dto.getNombre().trim());
        autor.setAp(ap);
        autor.setAm(am);
        autor.setGenero(dto.getGenero());
        autoresRepo.save(autor);
        return toDTO(autor);
    }

    @Transactional
    public void darDeBaja(Integer coda) {
        AutoresModel autor = autoresRepo.findById(coda).orElseThrow(() -> new RuntimeException("Autor no encontrado"));
        autor.setEstado(0);
        autoresRepo.save(autor);
    }

    @Transactional
    public void habilitar(Integer coda) {
        AutoresModel autor = autoresRepo.findById(coda).orElseThrow(() -> new RuntimeException("Autor no encontrado"));
        autor.setEstado(1);
        autoresRepo.save(autor);
    }

    private AutoresDTO toDTO(AutoresModel a) {
        return AutoresDTO.builder()
                .coda(a.getCoda())
                .nombre(a.getNombre())
                .ap(a.getAp())
                .am(a.getAm())
                .genero(a.getGenero())
                .estado(a.getEstado())
                .build();
    }
}