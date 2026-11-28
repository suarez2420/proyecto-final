package com.example.ProyectoSuarez.controller;

import com.example.ProyectoSuarez.model.Dto.DevolucionRequestDTO;
import com.example.ProyectoSuarez.service.DevolucionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/devoluciones")
public class DevolucionController {

    @Autowired
    private DevolucionService devolucionService;

    @PostMapping
    public ResponseEntity<?> registrar(@RequestBody DevolucionRequestDTO dto) {
        try {
            devolucionService.registrarDevolucion(dto);
            return ResponseEntity.ok(Map.of("message", "Devolución registrada correctamente"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}