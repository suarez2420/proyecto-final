package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.EditorialesDTO;
import com.example.ProyectoSuarez.service.EditorialesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/editoriales")
public class EditorialesController {
    @Autowired private EditorialesService service;

    @GetMapping
    public ResponseEntity<List<EditorialesDTO>> listar(@RequestParam(required = false) String filtro, @RequestParam(required = false) Integer estado) {
        return ResponseEntity.ok(service.listar(filtro, estado));
    }
    @PostMapping
    public ResponseEntity<EditorialesDTO> crear(@RequestBody EditorialesDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(dto));
    }
    @PutMapping("/{id}")
    public ResponseEntity<EditorialesDTO> modificar(@PathVariable Integer id, @RequestBody EditorialesDTO dto) {
        return ResponseEntity.ok(service.modificar(id, dto));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> darDeBaja(@PathVariable Integer id) {
        service.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }
    @PutMapping("/{id}/habilitar")
    public ResponseEntity<Void> habilitar(@PathVariable Integer id) {
        service.habilitar(id);
        return ResponseEntity.ok().build();
    }
}