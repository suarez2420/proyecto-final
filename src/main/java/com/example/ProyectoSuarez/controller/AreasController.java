package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.AreasDTO;
import com.example.ProyectoSuarez.service.AreasService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/areas")
public class AreasController {

    @Autowired private AreasService areasService;

    @GetMapping
    public ResponseEntity<List<AreasDTO>> listar(
            @RequestParam(required = false) String filtro,
            @RequestParam(required = false) Integer estado) {
        return ResponseEntity.ok(areasService.listar(filtro, estado));
    }

    @PostMapping
    public ResponseEntity<AreasDTO> crear(@RequestBody AreasDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(areasService.crear(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AreasDTO> modificar(@PathVariable Integer id, @RequestBody AreasDTO dto) {
        return ResponseEntity.ok(areasService.modificar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> darDeBaja(@PathVariable Integer id) {
        areasService.darDeBaja(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/habilitar")
    public ResponseEntity<Void> habilitar(@PathVariable Integer id) {
        areasService.habilitar(id);
        return ResponseEntity.ok().build();
    }
}