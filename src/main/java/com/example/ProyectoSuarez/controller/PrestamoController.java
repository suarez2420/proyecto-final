package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.PrestamoRequestDTO;
import com.example.ProyectoSuarez.model.Dto.PrestamoResponseDTO;
import com.example.ProyectoSuarez.service.PrestamoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/prestamos")
public class PrestamoController {

    @Autowired
    private PrestamoService prestamoService;

    @GetMapping
    public ResponseEntity<List<PrestamoResponseDTO>> listar(
            @RequestParam(required = false) Integer estado,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaFin,
            @RequestParam(required = false) String estudiante) {

        String filtroEstudiante = (estudiante != null) ? estudiante : "";
        return ResponseEntity.ok(prestamoService.listarConFiltros(estado, fechaInicio, fechaFin, filtroEstudiante));
    }

    @PostMapping
    public ResponseEntity<?> crear(@RequestBody PrestamoRequestDTO dto, Authentication authentication) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(prestamoService.crear(dto, authentication.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> darDeBaja(@PathVariable Integer id) {
        try {
            prestamoService.darDeBaja(id);
            return ResponseEntity.ok(Map.of("message", "Préstamo dado de baja correctamente"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/mis-prestamos")
    public ResponseEntity<List<PrestamoResponseDTO>> listarMisPrestamos(Authentication authentication) {
        String loginUsuario = authentication.getName();
        return ResponseEntity.ok(prestamoService.listarMisPrestamos(loginUsuario));
    }
}