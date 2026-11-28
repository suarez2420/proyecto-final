package com.example.ProyectoSuarez.service;

import com.example.ProyectoSuarez.model.EditorialesModel;
import com.example.ProyectoSuarez.model.Dto.EditorialesDTO;
import com.example.ProyectoSuarez.repository.EditorialesRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EditorialesService {

    @Autowired private EditorialesRepo editorialesRepo;

    @Transactional(readOnly = true)
    public List<EditorialesDTO> listar(String filtro, Integer estado) {
        return editorialesRepo.findAll().stream()
                .filter(e -> filtro == null || e.getNombre().toLowerCase().contains(filtro.toLowerCase()))
                .filter(e -> estado == null || e.getEstado().equals(estado))
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public EditorialesDTO crear(EditorialesDTO dto) {
        // 👇 VALIDACIÓN: No permitir nombres duplicados
        if (editorialesRepo.existsByNombreIgnoreCase(dto.getNombre().trim())) {
            throw new RuntimeException("Ya existe una editorial con ese nombre");
        }

        Integer nuevoCod = editorialesRepo.findAll().stream().mapToInt(EditorialesModel::getCode).max().orElse(0) + 1;
        EditorialesModel edit = EditorialesModel.builder()
                .code(nuevoCod)
                .nombre(dto.getNombre().trim())
                .estado(1)
                .build();
        editorialesRepo.save(edit);
        return toDTO(edit);
    }

    @Transactional
    public EditorialesDTO modificar(Integer code, EditorialesDTO dto) {
        EditorialesModel edit = editorialesRepo.findById(code).orElseThrow(() -> new RuntimeException("Editorial no encontrada"));

        // 👇 VALIDACIÓN: Que el nuevo nombre no pertenezca a OTRA editorial
        EditorialesModel existente = editorialesRepo.findByNombreIgnoreCase(dto.getNombre().trim());
        if (existente != null && !existente.getCode().equals(code)) {
            throw new RuntimeException("Ya existe otra editorial con ese nombre");
        }

        edit.setNombre(dto.getNombre().trim());
        editorialesRepo.save(edit);
        return toDTO(edit);
    }

    @Transactional
    public void darDeBaja(Integer code) {
        EditorialesModel edit = editorialesRepo.findById(code).orElseThrow(() -> new RuntimeException("Editorial no encontrada"));
        edit.setEstado(0);
        editorialesRepo.save(edit);
    }

    @Transactional
    public void habilitar(Integer code) {
        EditorialesModel edit = editorialesRepo.findById(code).orElseThrow(() -> new RuntimeException("Editorial no encontrada"));
        edit.setEstado(1);
        editorialesRepo.save(edit);
    }

    private EditorialesDTO toDTO(EditorialesModel e) {
        return EditorialesDTO.builder().code(e.getCode()).nombre(e.getNombre()).estado(e.getEstado()).build();
    }
}