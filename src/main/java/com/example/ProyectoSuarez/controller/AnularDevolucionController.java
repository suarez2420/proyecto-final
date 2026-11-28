package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.DevolucionResponseDTO;
import com.example.ProyectoSuarez.service.AnularDevolucionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/anular-devoluciones")
public class AnularDevolucionController {

    @Autowired
    private AnularDevolucionService anularDevolucionService;

    @GetMapping
    public ResponseEntity<List<DevolucionResponseDTO>> listar(@RequestParam(required = false) Integer estado) {
        return ResponseEntity.ok(anularDevolucionService.listar(estado));
    }

    @PutMapping("/{codip}")
    public ResponseEntity<?> anular(@PathVariable Integer codip) {
        try {
            anularDevolucionService.anularDevolucion(codip);
            return ResponseEntity.ok(Map.of("message", "Devolución anulada correctamente"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}