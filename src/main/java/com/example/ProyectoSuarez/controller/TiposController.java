package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.TiposDTO;
import com.example.ProyectoSuarez.service.TiposService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tipos")
public class TiposController {
    @Autowired private TiposService service;

    @GetMapping
    public ResponseEntity<List<TiposDTO>> listar(@RequestParam(required = false) String filtro, @RequestParam(required = false) Integer estado) {
        return ResponseEntity.ok(service.listar(filtro, estado));
    }
    @PostMapping
    public ResponseEntity<TiposDTO> crear(@RequestBody TiposDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(dto));
    }
    @PutMapping("/{id}")
    public ResponseEntity<TiposDTO> modificar(@PathVariable Integer id, @RequestBody TiposDTO dto) {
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