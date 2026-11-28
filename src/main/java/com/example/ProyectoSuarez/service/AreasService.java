package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.AreasModel;
import com.example.ProyectoSuarez.model.Dto.AreasDTO;
import com.example.ProyectoSuarez.repository.AreasRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AreasService {

    @Autowired private AreasRepo areasRepo;

    @Transactional(readOnly = true)
    public List<AreasDTO> listar(String filtro, Integer estado) {
        List<AreasModel> lista = areasRepo.findAll();
        return lista.stream()
                .filter(a -> filtro == null || a.getNombre().toLowerCase().contains(filtro.toLowerCase()))
                .filter(a -> estado == null || a.getEstado().equals(estado))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    @Transactional
    public AreasDTO crear(AreasDTO dto) {
        if (areasRepo.existsByNombreIgnoreCase(dto.getNombre().trim())) {
            throw new RuntimeException("Ya existe un área con ese nombre");
        }
        Integer nuevoCod = areasRepo.findAll().stream().mapToInt(AreasModel::getCoda).max().orElse(0) + 1;

        AreasModel area = AreasModel.builder()
                .coda(nuevoCod)
                .nombre(dto.getNombre().trim())
                .estado(1)

                .build();
        areasRepo.save(area);
        return toDTO(area);
    }


    @Transactional
    public AreasDTO modificar(Integer coda, AreasDTO dto) {
        AreasModel area = areasRepo.findById(coda)
                .orElseThrow(() -> new RuntimeException("Área no encontrada"));

        AreasModel existente = areasRepo.findByNombreIgnoreCase(dto.getNombre().trim());
        if (existente != null && !existente.getCoda().equals(coda)) {
            throw new RuntimeException("Ya existe otra área con ese nombre");
        }

        area.setNombre(dto.getNombre().trim());


        areasRepo.save(area);
        return toDTO(area);
    }




    @Transactional
    public void darDeBaja(Integer coda) {
        AreasModel area = areasRepo.findById(coda).orElseThrow(() -> new RuntimeException("Área no encontrada"));
        area.setEstado(0);
        areasRepo.save(area);
    }

    @Transactional
    public void habilitar(Integer coda) {
        AreasModel area = areasRepo.findById(coda).orElseThrow(() -> new RuntimeException("Área no encontrada"));
        area.setEstado(1);
        areasRepo.save(area);
    }

    private AreasDTO toDTO(AreasModel a) {
        return AreasDTO.builder()
                .coda(a.getCoda())
                .nombre(a.getNombre())
                .estado(a.getEstado())

                .build();

    }
}